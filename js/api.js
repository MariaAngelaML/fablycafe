/**
 * Capa de datos, caché local y sincronización en segundo plano.
 * Garantiza apertura instantánea desde el dispositivo y sincronización silenciosa.
 */
window.CafeAPI = (function () {
  const CACHE_KEY = "origen_cafe_cache_v1";
  const OUTBOX_KEY = "origen_cafe_outbox_v1";
  const SESSION_KEY = "origen_cafe_session_v1";
  const LOCAL_AUTH_KEY = "origen_cafe_local_auth_v1";
  const LOCAL_AVATARS_KEY = "fably_cafe_avatars_v1";

  const EMPTY_DATA = {
    users: [],
    coffees: [],
    grinders: [],
    recipes: [],
    tags: []
  };

  let syncListener = null;
  let dataListener = null;
  let isSyncing = false;
  let syncState = { status: "local", message: "Modo local", pendingCount: 0, lastSync: null };

  function getApiUrl() {
    const raw = (window.APP_CONFIG && window.APP_CONFIG.API_URL) || "";
    return String(raw).trim();
  }

  function isRemoteConfigured() {
    return /^https?:\/\//i.test(getApiUrl());
  }

  function getModeKey() {
    return isRemoteConfigured() ? "remote" : "local";
  }

  function safeParse(str, fallback) {
    try {
      return str ? JSON.parse(str) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function loadCache() {
    const raw = safeParse(localStorage.getItem(CACHE_KEY), null);
    if (!raw || raw.mode !== getModeKey()) {
      return {
        mode: getModeKey(),
        updatedAt: null,
        data: JSON.parse(JSON.stringify(EMPTY_DATA))
      };
    }
    return {
      mode: raw.mode,
      updatedAt: raw.updatedAt || null,
      data: {
        users: Array.isArray(raw.data && raw.data.users) ? raw.data.users : [],
        coffees: Array.isArray(raw.data && raw.data.coffees) ? raw.data.coffees : [],
        grinders: Array.isArray(raw.data && raw.data.grinders) ? raw.data.grinders : [],
        recipes: Array.isArray(raw.data && raw.data.recipes) ? raw.data.recipes : [],
        tags: Array.isArray(raw.data && raw.data.tags) ? raw.data.tags : []
      }
    };
  }

  function saveCache(data) {
    const payload = {
      mode: getModeKey(),
      updatedAt: new Date().toISOString(),
      data
    };
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
    } catch (_) {}
  }

  function loadOutbox() {
    const list = safeParse(localStorage.getItem(OUTBOX_KEY), []);
    return Array.isArray(list) ? list : [];
  }

  function saveOutbox(list) {
    try {
      localStorage.setItem(OUTBOX_KEY, JSON.stringify(list));
    } catch (_) {}
  }

  function loadLocalAvatars() {
    return safeParse(localStorage.getItem(LOCAL_AVATARS_KEY), {});
  }

  function saveLocalAvatar(userId, avatar) {
    if (!userId) return;
    const map = loadLocalAvatars();
    map[userId] = avatar || "";
    try {
      localStorage.setItem(LOCAL_AVATARS_KEY, JSON.stringify(map));
    } catch (_) {}
  }

  function hydrateAvatars(data) {
    const map = loadLocalAvatars();
    if (!data || !Array.isArray(data.users)) return data;
    data.users = data.users.map((u) => {
      const avatar = u.avatar || map[u.id] || "";
      return Object.assign({}, u, { avatar });
    });
    return data;
  }

  function loadSession() {
    const session = safeParse(localStorage.getItem(SESSION_KEY), null);
    if (!session || session.mode !== getModeKey()) return null;
    if (session.user && !session.user.avatar) {
      const map = loadLocalAvatars();
      if (map[session.user.id]) {
        session.user.avatar = map[session.user.id];
      }
    }
    return session;
  }

  function saveSession(session) {
    if (!session) {
      localStorage.removeItem(SESSION_KEY);
      return;
    }
    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({
        mode: getModeKey(),
        user: session.user,
        token: session.token || null
      })
    );
  }

  function setSyncState(patch) {
    syncState = Object.assign({}, syncState, patch, {
      pendingCount: loadOutbox().length
    });
    if (typeof syncListener === "function") {
      syncListener(syncState);
    }
  }

  function onSyncChange(cb) {
    syncListener = cb;
    cb(syncState);
  }

  function onDataUpdate(cb) {
    dataListener = cb;
  }

  async function remoteGet(action) {
    const base = getApiUrl();
    const sep = base.includes("?") ? "&" : "?";
    const url = `${base}${sep}action=${encodeURIComponent(action)}&_t=${Date.now()}`;
    const res = await fetch(url, {
      method: "GET",
      redirect: "follow",
      cache: "no-store"
    });
    if (!res.ok) throw new Error("No se pudo conectar con el servicio.");
    const json = await res.json();
    if (!json || json.ok === false) {
      throw new Error((json && json.error) || "Respuesta no válida del servidor.");
    }
    return json;
  }

  async function remotePost(body) {
    const res = await fetch(getApiUrl(), {
      method: "POST",
      redirect: "follow",
      headers: {
        "Content-Type": "text/plain;charset=utf-8"
      },
      body: JSON.stringify(body)
    });
    if (!res.ok) throw new Error("No se pudo guardar en el servidor.");
    const json = await res.json();
    if (!json || json.ok === false) {
      const err = new Error((json && json.error) || "Error al procesar la solicitud.");
      err.code = json && json.code;
      throw err;
    }
    return json;
  }

  // --- Local mode fallback auth (only when API_URL is empty) ---
  async function hashLocalPin(str) {
    if (window.crypto && window.crypto.subtle && typeof TextEncoder !== "undefined") {
      const data = new TextEncoder().encode(String(str));
      const buf = await window.crypto.subtle.digest("SHA-256", data);
      return (
        "sha256:" +
        Array.from(new Uint8Array(buf))
          .map((b) => b.toString(16).padStart(2, "0"))
          .join("")
      );
    }
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16);
  }

  function loadLocalAuthMap() {
    return safeParse(localStorage.getItem(LOCAL_AUTH_KEY), {});
  }

  function saveLocalAuthMap(map) {
    localStorage.setItem(LOCAL_AUTH_KEY, JSON.stringify(map));
  }

  function generateId(prefix) {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return `${prefix}_${window.crypto.randomUUID()}`;
    }
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  }

  async function registerUser(name, pin) {
    const cleanName = String(name || "").trim();
    const cleanPin = String(pin || "").trim();
    if (cleanName.length < 2) throw new Error("Escribe un nombre de al menos 2 letras.");
    if (!/^\d{4}$/.test(cleanPin)) throw new Error("El PIN debe tener exactamente 4 dígitos.");

    if (!isRemoteConfigured()) {
      const cache = loadCache();
      const lower = cleanName.toLowerCase();
      if (cache.data.users.some((u) => u.name.toLowerCase() === lower)) {
        throw new Error("Ya existe un perfil con ese nombre. Usa la pestaña Ingresar.");
      }
      const user = {
        id: generateId("usr"),
        name: cleanName,
        createdAt: new Date().toISOString()
      };
      cache.data.users.push(user);
      saveCache(cache.data);
      const authMap = loadLocalAuthMap();
      const localSalt = generateId("slt");
      authMap[user.id] = { salt: localSalt, hash: await hashLocalPin(`${localSalt}:${user.id}:${cleanPin}`) };
      saveLocalAuthMap(authMap);
      const session = { user, token: `local_${user.id}` };
      saveSession(session);
      if (dataListener) dataListener(cache.data);
      return session;
    }

    const res = await remotePost({
      action: "register",
      name: cleanName,
      pin: cleanPin
    });
    const session = { user: res.user, token: res.token };
    saveSession(session);
    // Add user to local cache immediately
    const cache = loadCache();
    if (!cache.data.users.some((u) => u.id === res.user.id)) {
      cache.data.users.push(res.user);
      saveCache(cache.data);
      if (dataListener) dataListener(cache.data);
    }
    return session;
  }

  async function loginUser(name, pin) {
    const cleanName = String(name || "").trim();
    const cleanPin = String(pin || "").trim();
    if (cleanName.length < 2) throw new Error("Ingresa tu nombre.");
    if (!/^\d{4}$/.test(cleanPin)) throw new Error("El PIN debe tener 4 dígitos.");

    if (!isRemoteConfigured()) {
      const cache = loadCache();
      const user = cache.data.users.find(
        (u) => u.name.toLowerCase() === cleanName.toLowerCase()
      );
      if (!user) throw new Error("No encontramos ese perfil. Puedes crearlo en «Nuevo perfil».");
      const authMap = loadLocalAuthMap();
      const stored = authMap[user.id];
      const valid =
        stored && typeof stored === "object"
          ? stored.hash === (await hashLocalPin(`${stored.salt}:${user.id}:${cleanPin}`))
          : false;
      if (!valid) {
        throw new Error("Nombre o PIN incorrectos.");
      }
      const session = { user, token: `local_${user.id}` };
      saveSession(session);
      return session;
    }

    const res = await remotePost({
      action: "login",
      name: cleanName,
      pin: cleanPin
    });
    const session = { user: res.user, token: res.token };
    saveSession(session);
    return session;
  }

  function logout() {
    const session = loadSession();
    if (isRemoteConfigured() && session && session.token) {
      remotePost({
        action: "logout",
        token: session.token
      }).catch(() => {});
    }
    saveSession(null);
  }

  /**
   * Aplica una mutación a la caché local inmediatamente (optimistic UI)
   * y la encola para sincronización en segundo plano si hay servidor configurado.
   */
  function applyLocalMutation(data, op) {
    const next = {
      users: data.users.slice(),
      coffees: data.coffees.slice(),
      grinders: data.grinders.slice(),
      recipes: data.recipes.slice(),
      tags: data.tags.slice()
    };

    const upsertById = (arr, item) => {
      const idx = arr.findIndex((x) => x.id === item.id);
      if (idx >= 0) arr[idx] = Object.assign({}, arr[idx], item);
      else arr.unshift(item);
    };

    switch (op.action) {
      case "upsertCoffee":
        upsertById(next.coffees, op.record);
        break;
      case "deleteCoffee":
        next.coffees = next.coffees.filter((x) => x.id !== op.id);
        break;
      case "upsertGrinder":
        upsertById(next.grinders, op.record);
        break;
      case "deleteGrinder":
        next.grinders = next.grinders.filter((x) => x.id !== op.id);
        break;
      case "upsertRecipe":
        upsertById(next.recipes, op.record);
        break;
      case "deleteRecipe":
        next.recipes = next.recipes.filter((x) => x.id !== op.id);
        break;
      case "addTag":
        if (
          !next.tags.some(
            (t) =>
              t.type === op.record.type &&
              t.label.toLowerCase() === op.record.label.toLowerCase()
          )
        ) {
          next.tags.push(op.record);
        }
        break;
      case "updateProfile":
        if (op.userId) {
          saveLocalAvatar(op.userId, op.avatar || "");
          next.users = next.users.map((u) =>
            u.id === op.userId ? Object.assign({}, u, { avatar: op.avatar || "" }) : u
          );
          const sess = loadSession();
          if (sess && sess.user && sess.user.id === op.userId) {
            sess.user.avatar = op.avatar || "";
            saveSession(sess);
          }
        }
        break;
      default:
        break;
    }
    return next;
  }

  function mutate(op) {
    const cache = loadCache();
    const updated = applyLocalMutation(cache.data, op);
    saveCache(updated);
    if (dataListener) dataListener(updated);

    if (!isRemoteConfigured()) {
      setSyncState({ status: "local", message: "Guardado en este dispositivo" });
      return updated;
    }

    const session = loadSession();
    const outbox = loadOutbox();
    outbox.push({
      opId: generateId("op"),
      userId: session && session.user ? session.user.id : null,
      createdAt: new Date().toISOString(),
      op
    });
    saveOutbox(outbox);

    // Disparar sincronización en segundo plano sin bloquear la UI
    setTimeout(() => {
      syncNow();
    }, 60);

    return updated;
  }

  function mergePendingIntoServerData(serverData, outbox) {
    let merged = serverData;
    for (let i = 0; i < outbox.length; i++) {
      merged = applyLocalMutation(merged, outbox[i].op);
    }
    return merged;
  }

  async function syncNow() {
    if (!isRemoteConfigured()) {
      setSyncState({ status: "local", message: "Modo local" });
      return loadCache().data;
    }

    if (!navigator.onLine) {
      const pending = loadOutbox().length;
      setSyncState({
        status: "offline",
        message: pending > 0 ? `Sin conexión · ${pending} pendiente${pending > 1 ? "s" : ""}` : "Sin conexión"
      });
      return loadCache().data;
    }

    if (isSyncing) return loadCache().data;
    isSyncing = true;
    setSyncState({ status: "syncing", message: "Sincronizando…" });

    try {
      const outbox = loadOutbox();
      const session = loadSession();

      // 1. Enviar cambios pendientes primero si el usuario tiene sesión activa
      const myOps =
        session && session.token && session.user
          ? outbox.filter((entry) => !entry.userId || entry.userId === session.user.id)
          : [];
      const otherOps =
        session && session.token && session.user
          ? outbox.filter((entry) => entry.userId && entry.userId !== session.user.id)
          : outbox;

      if (myOps.length > 0 && session && session.token) {
        const MAX_BATCH = 25;
        const batchOps = myOps.slice(0, MAX_BATCH);
        const remainingMine = myOps.slice(MAX_BATCH);
        const nextOutbox = remainingMine.concat(otherOps);
        const res = await remotePost({
          action: "syncBatch",
          token: session.token,
          operations: batchOps.map((entry) => entry.op)
        });
        saveOutbox(nextOutbox);
        if (res.data) {
          const mergedAfter = hydrateAvatars(mergePendingIntoServerData(res.data, nextOutbox));
          saveCache(mergedAfter);
          if (dataListener) dataListener(mergedAfter);
          setSyncState({
            status: nextOutbox.length > 0 ? "pending" : "synced",
            message: nextOutbox.length > 0 ? `${nextOutbox.length} pendiente${nextOutbox.length > 1 ? "s" : ""}` : "Sincronizado",
            lastSync: new Date().toISOString()
          });
          isSyncing = false;
          if (remainingMine.length > 0) {
            setTimeout(() => syncNow(), 150);
          }
          return mergedAfter;
        }
      }

      // 2. Traer estado actualizado
      const fresh = await remoteGet("bootstrap");
      const remainingOutbox = loadOutbox();
      const merged = hydrateAvatars(mergePendingIntoServerData(fresh.data || EMPTY_DATA, remainingOutbox));
      saveCache(merged);
      if (dataListener) dataListener(merged);

      setSyncState({
        status: remainingOutbox.length > 0 ? "pending" : "synced",
        message:
          remainingOutbox.length > 0
            ? `${remainingOutbox.length} cambio${remainingOutbox.length > 1 ? "s" : ""} pendiente${remainingOutbox.length > 1 ? "s" : ""}`
            : "Sincronizado",
        lastSync: new Date().toISOString()
      });
      return merged;
    } catch (err) {
      if (err && err.code === "AUTH_INVALID") {
        // Sesión expirada o revocada
        saveSession(null);
      }
      const pending = loadOutbox().length;
      setSyncState({
        status: "error",
        message:
          pending > 0
            ? `Pendiente de sincronizar (${pending})`
            : "Sin sincronizar · Reintentar"
      });
      return loadCache().data;
    } finally {
      isSyncing = false;
    }
  }

  // Sincronización automática al recuperar red o volver a la pestaña
  window.addEventListener("online", () => {
    syncNow();
  });
  window.addEventListener("offline", () => {
    const pending = loadOutbox().length;
    setSyncState({
      status: "offline",
      message: pending > 0 ? `Sin conexión · ${pending} pendiente${pending > 1 ? "s" : ""}` : "Sin conexión"
    });
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && isRemoteConfigured()) {
      syncNow();
    }
  });

  return {
    isRemoteConfigured,
    loadCache,
    loadSession,
    registerUser,
    loginUser,
    logout,
    mutate,
    syncNow,
    onSyncChange,
    onDataUpdate,
    generateId
  };
})();
