/**
 * FabLy Café · Coffee Lab (PWA)
 */
(function () {
  "use strict";

  const PRIMARY_METHODS = ["Chemex", "AeroPress", "Gota a gota", "Mupeco"];
  const OTHER_METHODS = [
    "Manga de tela",
    "Olla",
    "V60",
    "Kalita Wave",
    "Prensa francesa",
    "Cafetera Moka",
    "Espresso",
    "Pixapresso",
    "Cold Brew",
    "Sifón",
    "Clever",
    "Origami",
    "Turca (Cezve)"
  ];
  const ALL_PRESET_METHODS = [...PRIMARY_METHODS, ...OTHER_METHODS];
  const NON_POUR_REGEX = /moka|italiana|bialetti|greca|espresso|expreso|pixa|wacaco|cold\s*brew|sif[oó]n|syphon|turc|cezve|ibrik|^olla$/i;
  const METHOD_INFO = {
    "chemex": "Jarra de vidrio con filtro de papel grueso que entrega una taza muy limpia, brillante y aromática.",
    "aeropress": "Extracción rápida por presión de aire; muy versátil para ajustar cuerpo e intensidad en pocos minutos.",
    "gota a gota": "Método clásico de goteo lento por gravedad. En Perú se suele preparar en cafetera enlozada para sacar una esencia aromática y servirla al gusto con agua caliente.",
    "mupeco": "Método 100 % peruano, elaborado en arcilla artesanal (Cusco). No usa filtros de papel ni metal, dejando pasar aceites naturales para una taza con más cuerpo y dulzor.",
    "manga de tela": "Colador tradicional de tela de algodón; deja pasar más aceites que el papel, dando una taza sedosa y con buen cuerpo.",
    "olla": "Infusión casera tradicional directamente en olla o tetera; rústica, aromática y con cuerpo completo.",
    "v60": "Cono con estrías en espiral y filtro delgado; resalta acidez limpia, claridad y notas florales o frutales.",
    "kalita wave": "Filtro de fondo plano con ondas que favorece una extracción pareja, dulce y balanceada.",
    "prensa francesa": "Inmersión total con filtro metálico; produce una taza intensa, aceitosa y con mucho cuerpo.",
    "cafetera moka": "Extracción por presión de vapor en cocina; café intenso, aromático y concentrado.",
    "espresso": "Extracción rápida a alta presión; concentrado, con crema densa y gran intensidad.",
    "pixapresso": "Cafetera espresso portátil eléctrica (Wacaco) con calentamiento integrado, pantalla táctil de píxeles y presión de hasta 20 bares; funciona con café molido o cápsulas.",
    "cold brew": "Infusión lenta en agua fría (12–18 h); bebida muy suave, dulce y de baja acidez.",
    "sifón": "Extracción al vacío en vidrio por presión de vapor; taza muy limpia y aromática.",
    "clever": "Combina inmersión y filtrado por válvula; muy fácil de repetir y balanceado.",
    "origami": "Cono plisado de cerámica que permite variar el flujo y usar filtros cónicos o de fondo plano.",
    "turca (cezve)": "Café molido extrafino infusionado lentamente en cazuela; cuerpo denso y aroma especiado."
  };
  const PRESET_COUNTRIES = [
    "Perú",
    "Colombia",
    "Brasil",
    "Etiopía",
    "Kenia",
    "Costa Rica",
    "Guatemala",
    "Panamá",
    "Honduras",
    "Ecuador",
    "México",
    "Ruanda"
  ];
  const QUICK_BAG_GRAMS = [250, 340, 500, 1000];
  const PRESET_FLAVORS = [
    "Chocolate",
    "Caramelo",
    "Frutal",
    "Cítrico",
    "Floral",
    "Nuez",
    "Dulce",
    "Especiado",
    "Balanceado"
  ];
  const PRESET_MOMENTS = [
    "Mañana activa",
    "Pausa de tarde",
    "Con postre",
    "Fin de semana"
  ];
  const PRESET_PROCESSES = ["Lavado", "Natural", "Honey", "Anaeróbico"];
  const PRESET_VARIETIES = [
    "Geisha",
    "Caturra",
    "Bourbon",
    "Typica",
    "Catimor",
    "Catuai",
    "Pacamara",
    "SL28",
    "Blend"
  ];
  const PRESET_ROASTS = ["Claro", "Medio-Claro", "Medio", "Medio-Oscuro", "Oscuro"];
  const PRESET_BURRS = ["Cerámica", "Acero cónico", "Acero plano"];
  const QUICK_RATIOS = [12, 14, 15, 16, 17, 18];
  const QUICK_TEMPS = [88, 90, 92, 94, 96];

  const state = {
    view: "recipes", // recipes | coffees | grinders | profile
    data: { users: [], coffees: [], grinders: [], recipes: [], tags: [] },
    session: null,
    sync: { status: "local", message: "Cargando…" },
    filters: {
      user: "all", // all | mine | <userId>
      coffee: "all",
      method: "all",
      moment: "all",
      onlyFavorites: false
    },
    catalogScope: {
      coffees: "mine", // mine | all
      grinders: "mine"
    },
    pendingAuthCallback: null,
    deferredInstallPrompt: null,
    installDismissed: false,
    keepAwakeEnabled: true,
    wakeLockSentinel: null,
    timer: {
      running: false,
      startedAt: 0,
      accumulatedMs: 0,
      intervalId: null
    }
  };

  // =========================================================================
  // Utilidades
  // =========================================================================

  function isStandaloneApp() {
    return (
      (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
      window.navigator.standalone === true
    );
  }

  function isIOSDevice() {
    return /iphone|ipad|ipod/i.test(navigator.userAgent || "");
  }

  function getUserAvatar(userId) {
    if (!userId) return "";
    const fromDir = state.data.users.find((u) => u.id === userId);
    if (fromDir && fromDir.avatar) return fromDir.avatar;
    const u = currentUser();
    if (u && u.id === userId && u.avatar) return u.avatar;
    return "";
  }

  const SAFE_AVATAR_DATA_RE = /^data:image\/(?:jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/;
  const SAFE_AVATAR_PRESET_RE = /^avatar:[a-z0-9_-]{1,24}$/;

  function isSafeAvatarDataUrl(val) {
    const clean = String(val || "").trim();
    return clean.length > 0 && clean.length <= 28000 && SAFE_AVATAR_DATA_RE.test(clean);
  }

  function renderAvatarInner(avatarVal, fallbackName) {
    const val = String(avatarVal || "").trim();
    if (isSafeAvatarDataUrl(val)) {
      return `<img src="${escapeHtml(val)}" alt="${escapeHtml(fallbackName || "Avatar")}">`;
    }
    if (SAFE_AVATAR_PRESET_RE.test(val)) {
      const preset = window.CafeIcons.getAvatarById(val);
      if (preset) return preset.svg;
    }
    return escapeHtml(String(fallbackName || "?").trim().slice(0, 1).toUpperCase() || "?");
  }

  function compressAvatarFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("No se pudo leer la imagen."));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("Formato de imagen no válido."));
        img.onload = () => {
          const size = 144;
          const canvas = document.createElement("canvas");
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext("2d");
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
          const dataUrl = canvas.toDataURL("image/jpeg", 0.78);
          resolve(dataUrl);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function setCurrentUserAvatar(avatarVal) {
    const u = currentUser();
    if (!u) return;
    u.avatar = avatarVal || "";
    window.CafeAPI.mutate({
      action: "updateProfile",
      userId: u.id,
      avatar: u.avatar
    });
    updateHeaderChrome();
    renderCurrentView();
    showToast(u.avatar ? "Avatar actualizado" : "Avatar restablecido");
  }

  function isInAppBrowser() {
    const ua = navigator.userAgent || "";
    return /WhatsApp|FBAN|FBAV|Instagram|Line\/|MicroMessenger/i.test(ua);
  }

  function isXiaomiBrowser() {
    const ua = navigator.userAgent || "";
    return /MiuiBrowser|XiaoMi|Redmi/i.test(ua);
  }

  function openInstallGuideModal() {
    const ios = isIOSDevice();
    const inApp = isInAppBrowser();
    const xiaomi = isXiaomiBrowser();
    const html = `
      <div class="modal-header">
        <div>
          <h2 class="modal-title">Agregar FabLy Café a tu inicio</h2>
          <p class="modal-subtitle">Tendrás el ícono en tu pantalla para entrar directo.</p>
        </div>
        <button type="button" class="icon-btn" data-close-modal aria-label="Cerrar">${window.CafeIcons.ui.close}</button>
      </div>
      <div class="modal-body">
        ${
          inApp
            ? `
          <div class="context-banner">
            Estás abriendo este enlace dentro de una app (como WhatsApp o Instagram). Primero toca los <strong>3 puntos (⋮)</strong> arriba y elige <strong>Abrir en Chrome</strong> (o Safari).
          </div>
        `
            : ""
        }
        ${
          ios
            ? `
          <div class="clicks-box">
            <strong>En iPhone (Safari):</strong>
            <ol style="margin:0.35rem 0 0; padding-left:1.25rem; font-size:0.88rem; display:flex; flex-direction:column; gap:0.35rem;">
              <li>Toca el botón <strong>Compartir</strong> (cuadrado con flecha hacia arriba en la barra inferior).</li>
              <li>Baja y toca <strong>Agregar a inicio</strong> → <strong>Agregar</strong>.</li>
            </ol>
          </div>
        `
            : `
          <div class="clicks-box">
            <strong>En Android con Google Chrome (recomendado):</strong>
            <ol style="margin:0.35rem 0 0; padding-left:1.25rem; font-size:0.88rem; display:flex; flex-direction:column; gap:0.35rem;">
              <li>Asegúrate de abrir el enlace en <strong>Google Chrome</strong> (no dentro de WhatsApp ni Mi Browser).</li>
              <li>Toca los <strong>3 puntos (⋮)</strong> arriba a la derecha.</li>
              <li>Elige <strong>Agregar a la pantalla principal</strong> (o <strong>Instalar aplicación</strong>) → <strong>Instalar</strong>.</li>
            </ol>
          </div>
          <div class="clicks-box">
            <strong>En celulares Xiaomi / Redmi${xiaomi ? " (tu equipo)" : ""}:</strong>
            <ol style="margin:0.35rem 0 0; padding-left:1.25rem; font-size:0.88rem; display:flex; flex-direction:column; gap:0.35rem;">
              <li>Si usas <strong>Mi Browser</strong>, toca el menú inferior (<strong>≡</strong>) y busca <strong>Añadir a pantalla de inicio</strong>, o mejor abre el enlace en <strong>Google Chrome</strong>.</li>
              <li>Si al instalar no aparece el ícono en tu pantalla: mantén presionado el ícono de <strong>Chrome</strong> → <strong>Información de la app</strong> → <strong>Otros permisos</strong> → activa <strong>Accesos directos en la pantalla de inicio</strong>.</li>
            </ol>
          </div>
        `
        }
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-primary" data-close-modal>Entendido</button>
      </div>
    `;
    openModal(html, { narrow: true });
  }

  async function triggerInstallApp() {
    if (state.deferredInstallPrompt) {
      const promptEvt = state.deferredInstallPrompt;
      state.deferredInstallPrompt = null;
      promptEvt.prompt();
      try {
        const choice = await promptEvt.userChoice;
        if (choice && choice.outcome === "accepted") {
          showToast("Instalando FabLy Café…");
        }
      } catch (_) {}
      renderCurrentView();
      return;
    }
    openInstallGuideModal();
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function todayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function formatDateDisplay(iso) {
    if (!iso) return "";
    const parts = String(iso).split("-");
    if (parts.length !== 3) return iso;
    const months = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
    const mIdx = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    if (isNaN(mIdx) || isNaN(day) || !months[mIdx]) return iso;
    return `${day} ${months[mIdx]} ${parts[0]}`;
  }

  function formatDuration(seconds) {
    if (seconds == null || seconds === "" || isNaN(Number(seconds))) return "";
    const total = Math.max(0, Math.round(Number(seconds)));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function parseDurationInput(str) {
    const clean = String(str || "").trim();
    if (!clean) return null;
    if (/^\d+$/.test(clean)) return parseInt(clean, 10);
    const match = clean.match(/^(\d{1,2}):(\d{1,2})$/);
    if (!match) return null;
    return parseInt(match[1], 10) * 60 + parseInt(match[2], 10);
  }

  function round1(n) {
    return Math.round(n * 10) / 10;
  }

  function uniqueCaseInsensitive(list) {
    const seen = new Set();
    const out = [];
    list.forEach((item) => {
      const clean = String(item || "").trim();
      if (!clean) return;
      const key = clean.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        out.push(clean);
      }
    });
    return out;
  }

  function currentUser() {
    return state.session && state.session.user ? state.session.user : null;
  }

  function isOwner(record) {
    const u = currentUser();
    return Boolean(u && record && record.userId === u.id);
  }

  function getAllMethods() {
    const fromTags = state.data.tags.filter((t) => t.type === "method").map((t) => t.label);
    const fromRecipes = state.data.recipes.map((r) => r.method);
    return uniqueCaseInsensitive([...ALL_PRESET_METHODS, ...fromTags, ...fromRecipes]);
  }

  function supportsPours(methodName) {
    const clean = String(methodName || "").trim();
    if (!clean) return true;
    return !NON_POUR_REGEX.test(clean);
  }

  function getMethodInfo(methodName) {
    const key = String(methodName || "").trim().toLowerCase();
    return METHOD_INFO[key] || "";
  }

  function formatOrigin(region, country) {
    return [String(region || "").trim(), String(country || "").trim()].filter(Boolean).join(", ");
  }

  function formatPoursSummary(pours) {
    if (!Array.isArray(pours) || pours.length === 0) return "";
    const nums = pours.map((n) => Number(n)).filter((n) => !isNaN(n) && n > 0);
    if (nums.length === 0) return "";
    const detail = nums.map((n) => `${n}`).join(" + ");
    return `${nums.length} ${nums.length === 1 ? "vaciado" : "vaciados"} (${detail} ml)`;
  }

  // --- Mantener la pantalla encendida (Screen Wake Lock API) ---
  function loadKeepAwakePref() {
    try {
      const saved = localStorage.getItem("fably_keep_awake");
      return saved === "0" ? false : true;
    } catch (_) {
      return true;
    }
  }

  async function acquireWakeLock() {
    if (!state.keepAwakeEnabled) return;
    if (!("wakeLock" in navigator) || document.visibilityState !== "visible") return;
    if (state.wakeLockSentinel) return;
    try {
      const sentinel = await navigator.wakeLock.request("screen");
      state.wakeLockSentinel = sentinel;
      sentinel.addEventListener("release", () => {
        if (state.wakeLockSentinel === sentinel) {
          state.wakeLockSentinel = null;
        }
      });
    } catch (_) {
      // Silencioso en dispositivos o contextos sin soporte
    }
  }

  async function releaseWakeLock() {
    if (!state.wakeLockSentinel) return;
    try {
      await state.wakeLockSentinel.release();
    } catch (_) {}
    state.wakeLockSentinel = null;
  }

  function toggleKeepAwake() {
    state.keepAwakeEnabled = !state.keepAwakeEnabled;
    try {
      localStorage.setItem("fably_keep_awake", state.keepAwakeEnabled ? "1" : "0");
    } catch (_) {}
    if (state.keepAwakeEnabled) {
      acquireWakeLock();
      showToast("Pantalla siempre encendida activada");
    } else {
      releaseWakeLock();
      showToast("Pantalla siempre encendida desactivada");
    }
  }

  function preserveModalScroll(sheet, renderFn) {
    const prevBody = sheet && sheet.querySelector(".modal-body");
    const savedScrollTop = prevBody ? prevBody.scrollTop : 0;
    renderFn();
    const nextBody = sheet && sheet.querySelector(".modal-body");
    if (nextBody && savedScrollTop > 0) {
      nextBody.scrollTop = savedScrollTop;
    }
  }

  function showWaterReminder(headingText) {
    const html = `
      <div class="water-modal-body">
        <div class="water-modal-icon" aria-hidden="true">${window.CafeIcons.ui.water}</div>
        <h2 class="water-modal-title">${escapeHtml(headingText || "¡Preparación guardada!")}</h2>
        <p class="water-modal-text">
          <strong>Recuerda servir un vaso de agua junto a tu café</strong> para limpiar el paladar y disfrutar mejor cada sabor.
        </p>
      </div>
      <div class="modal-footer" style="justify-content:center;">
        <button type="button" class="btn btn-primary btn-lg" data-close-modal>¡Listo, a disfrutar!</button>
      </div>
    `;
    openModal(html, { narrow: true });
  }

  function daysSinceISO(iso) {
    if (!iso) return null;
    const parts = String(iso).split("-");
    if (parts.length !== 3) return null;
    const roast = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diff = Math.round((today - roast) / 86400000);
    return isNaN(diff) ? null : diff;
  }

  function formatRoastFreshness(iso) {
    if (!iso) return "";
    const base = formatDateDisplay(iso);
    const days = daysSinceISO(iso);
    if (days == null) return base;
    if (days === 0) return `${base} (hoy)`;
    if (days === 1) return `${base} (hace 1 día)`;
    if (days > 1) return `${base} (hace ${days} días)`;
    return base;
  }

  function getCoffeeStock(coffee) {
    if (!coffee) return null;
    const linked = state.data.recipes.filter(
      (r) =>
        (r.coffeeId && r.coffeeId === coffee.id) ||
        (!r.coffeeId &&
          r.userId === coffee.userId &&
          r.coffeeName &&
          r.coffeeName.toLowerCase() === String(coffee.name || "").toLowerCase())
    );
    const consumedGrams = round1(
      linked.reduce((acc, r) => acc + (Number(r.coffeeGrams) > 0 ? Number(r.coffeeGrams) : 0), 0)
    );
    const totalGrams = coffee.bagGrams != null && Number(coffee.bagGrams) > 0 ? Number(coffee.bagGrams) : null;
    const avgDose =
      linked.length > 0
        ? Math.max(8, consumedGrams / linked.length)
        : 15;

    if (totalGrams == null) {
      return {
        hasBagWeight: false,
        totalGrams: null,
        consumedGrams,
        remainingGrams: null,
        percentRemaining: null,
        approxCups: null,
        brewsCount: linked.length,
        level: "unknown"
      };
    }

    const remainingGrams = Math.max(0, round1(totalGrams - consumedGrams));
    const percentRemaining = Math.max(0, Math.min(100, Math.round((remainingGrams / totalGrams) * 100)));
    const approxCups = Math.floor(remainingGrams / avgDose);
    const level =
      remainingGrams <= 0
        ? "empty"
        : percentRemaining <= 25 || remainingGrams <= 50
        ? "low"
        : "ok";

    return {
      hasBagWeight: true,
      totalGrams,
      consumedGrams,
      remainingGrams,
      percentRemaining,
      approxCups,
      brewsCount: linked.length,
      level
    };
  }

  function getAllFlavors() {
    const fromTags = state.data.tags.filter((t) => t.type === "flavor").map((t) => t.label);
    const fromRecipes = state.data.recipes.flatMap((r) => (Array.isArray(r.flavors) ? r.flavors : []));
    return uniqueCaseInsensitive([...PRESET_FLAVORS, ...fromTags, ...fromRecipes]);
  }

  function getAllMoments() {
    const fromTags = state.data.tags.filter((t) => t.type === "moment").map((t) => t.label);
    const fromRecipes = state.data.recipes.flatMap((r) => (Array.isArray(r.moments) ? r.moments : []));
    return uniqueCaseInsensitive([...PRESET_MOMENTS, ...fromTags, ...fromRecipes]);
  }

  function persistCustomTag(type, label) {
    const clean = String(label || "").trim();
    if (!clean) return;
    const exists = state.data.tags.some(
      (t) => t.type === type && t.label.toLowerCase() === clean.toLowerCase()
    );
    const u = currentUser();
    if (!exists && u) {
      window.CafeAPI.mutate({
        action: "addTag",
        record: {
          id: window.CafeAPI.generateId("tag"),
          type,
          label: clean,
          userId: u.id,
          createdAt: new Date().toISOString()
        }
      });
    }
  }

  function showToast(msg) {
    const root = document.getElementById("toast-root");
    if (!root) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    root.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transition = "opacity 0.25s ease";
      setTimeout(() => el.remove(), 260);
    }, 2800);
  }

  // =========================================================================
  // Tema (Modo Día / Modo Noche)
  // =========================================================================

  function getTheme() {
    return document.documentElement.getAttribute("data-theme") === "night" ? "night" : "day";
  }

  function applyTheme(theme) {
    const next = theme === "night" ? "night" : "day";
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("fably_cafe_theme", next);
    } catch (_) {}
    const meta = document.getElementById("meta-theme-color");
    if (meta) meta.setAttribute("content", next === "night" ? "#14100D" : "#F8F4EE");

    const iconEl = document.getElementById("theme-icon");
    const labelEl = document.getElementById("theme-label");
    if (iconEl) {
      iconEl.innerHTML = next === "night" ? window.CafeIcons.ui.sun : window.CafeIcons.ui.moon;
    }
    if (labelEl) {
      labelEl.textContent = next === "night" ? "Día" : "Noche";
    }
  }

  function toggleTheme() {
    applyTheme(getTheme() === "night" ? "day" : "night");
  }

  // =========================================================================
  // Modales
  // =========================================================================

  function stopTimerInterval() {
    if (state.timer.intervalId) {
      clearInterval(state.timer.intervalId);
      state.timer.intervalId = null;
    }
  }

  function resetTimerState() {
    stopTimerInterval();
    state.timer.running = false;
    state.timer.startedAt = 0;
    state.timer.accumulatedMs = 0;
  }

  function getTimerSeconds() {
    const extra = state.timer.running ? Date.now() - state.timer.startedAt : 0;
    return Math.floor((state.timer.accumulatedMs + extra) / 1000);
  }

  function openModal(html, { narrow = false, onMount = null } = {}) {
    const root = document.getElementById("modal-root");
    root.innerHTML = `<div class="modal-sheet ${narrow ? "narrow" : ""}" role="dialog" aria-modal="true">${html}</div>`;
    root.classList.add("open");
    root.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    const closeBtns = root.querySelectorAll("[data-close-modal]");
    closeBtns.forEach((btn) => btn.addEventListener("click", closeModal));

    if (typeof onMount === "function") {
      onMount(root.querySelector(".modal-sheet"));
    }
  }

  function closeModal() {
    stopTimerInterval();
    const root = document.getElementById("modal-root");
    root.classList.remove("open");
    root.setAttribute("aria-hidden", "true");
    root.innerHTML = "";
    document.body.style.overflow = "";
  }

  function requireAuth(callback, promptReason) {
    if (currentUser()) {
      callback();
      return;
    }
    state.pendingAuthCallback = callback;
    openAuthModal("login", promptReason);
  }

  // =========================================================================
  // Modal de Ingreso / Nuevo Perfil (Nombre + PIN de 4 dígitos)
  // =========================================================================

  function openAuthModal(initialTab = "login", reason = "") {
    let mode = initialTab === "register" ? "register" : "login";

    function renderContent(sheet) {
      sheet.innerHTML = `
        <div class="modal-header">
          <div>
            <h2 class="modal-title">${mode === "login" ? "Ingresar a tu perfil" : "Crear tu perfil"}</h2>
            <p class="modal-subtitle">${escapeHtml(reason || "Tu sesión quedará recordada en este dispositivo.")}</p>
          </div>
          <button type="button" class="icon-btn" data-close-modal aria-label="Cerrar">
            ${window.CafeIcons.ui.close}
          </button>
        </div>
        <form id="auth-form" class="modal-body">
          <div class="segmented-tabs">
            <button type="button" class="segmented-tab ${mode === "login" ? "active" : ""}" data-auth-tab="login">Ya tengo perfil</button>
            <button type="button" class="segmented-tab ${mode === "register" ? "active" : ""}" data-auth-tab="register">Nuevo perfil</button>
          </div>

          <div id="auth-error" class="form-error" style="display:none;"></div>

          <div class="form-block">
            <label class="form-label" for="auth-name">Tu nombre</label>
            <input
              id="auth-name"
              name="name"
              class="text-input"
              type="text"
              autocomplete="username"
              maxlength="40"
              placeholder="Ej: María, Carlos..."
              required
            >
          </div>

          <div class="form-block">
            <label class="form-label" for="auth-pin">PIN personal (4 dígitos)</label>
            <input
              id="auth-pin"
              name="pin"
              class="text-input pin-input"
              type="password"
              inputmode="numeric"
              pattern="[0-9]{4}"
              maxlength="4"
              placeholder="••••"
              autocomplete="current-password"
              required
            >
            <span class="form-hint">Solo tú podrás editar o eliminar tus cafés, molinillos y recetas.</span>
          </div>

          ${
            mode === "register"
              ? `
            <div class="form-block">
              <label class="form-label" for="auth-pin-confirm">Confirma tu PIN</label>
              <input
                id="auth-pin-confirm"
                name="pinConfirm"
                class="text-input pin-input"
                type="password"
                inputmode="numeric"
                pattern="[0-9]{4}"
                maxlength="4"
                placeholder="••••"
                autocomplete="new-password"
                required
              >
            </div>
          `
              : ""
          }
        </form>
        <div class="modal-footer">
          <button type="button" class="btn btn-ghost" data-close-modal>Cancelar</button>
          <button type="submit" form="auth-form" id="auth-submit-btn" class="btn btn-primary">
            ${mode === "login" ? "Ingresar" : "Crear y entrar"}
          </button>
        </div>
      `;

      sheet.querySelectorAll("[data-close-modal]").forEach((b) =>
        b.addEventListener("click", () => {
          state.pendingAuthCallback = null;
          closeModal();
        })
      );

      sheet.querySelectorAll("[data-auth-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          mode = btn.getAttribute("data-auth-tab");
          renderContent(sheet);
        });
      });

      const pinInputs = sheet.querySelectorAll(".pin-input");
      pinInputs.forEach((inp) => {
        inp.addEventListener("input", () => {
          inp.value = inp.value.replace(/\D/g, "").slice(0, 4);
        });
      });

      const form = sheet.querySelector("#auth-form");
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const errBox = sheet.querySelector("#auth-error");
        const submitBtn = sheet.querySelector("#auth-submit-btn");
        errBox.style.display = "none";

        const name = sheet.querySelector("#auth-name").value.trim();
        const pin = sheet.querySelector("#auth-pin").value.trim();
        const pinConfirm = mode === "register" ? sheet.querySelector("#auth-pin-confirm").value.trim() : pin;

        if (mode === "register" && pin !== pinConfirm) {
          errBox.textContent = "Los dos PIN no coinciden.";
          errBox.style.display = "block";
          return;
        }

        submitBtn.disabled = true;
        submitBtn.textContent = "Verificando…";

        try {
          const session =
            mode === "register"
              ? await window.CafeAPI.registerUser(name, pin)
              : await window.CafeAPI.loginUser(name, pin);

          state.session = session;
          updateHeaderChrome();
          const cb = state.pendingAuthCallback;
          state.pendingAuthCallback = null;
          closeModal();
          showToast(`Hola, ${session.user.name}`);
          renderCurrentView();
          if (typeof cb === "function") cb();
        } catch (err) {
          errBox.textContent = err.message || "No pudimos validar tu acceso.";
          errBox.style.display = "block";
          submitBtn.disabled = false;
          submitBtn.textContent = mode === "login" ? "Ingresar" : "Crear y entrar";
        }
      });

      const nameEl = sheet.querySelector("#auth-name");
      if (nameEl) setTimeout(() => nameEl.focus(), 60);
    }

    openModal("", { narrow: true, onMount: renderContent });
  }

  // =========================================================================
  // Modal Momento 1: Nueva / Editar / Repetir / Probar Preparación
  // =========================================================================

  function openBrewModal(options = {}) {
    requireAuth(() => {
      const user = currentUser();
      const existing = options.editRecipe || null;
      const duplicateFrom = options.duplicateFrom || null;
      const tryFrom = options.tryFrom || null;

      const myCoffees = state.data.coffees.filter((c) => c.userId === user.id);
      const myActiveCoffees = myCoffees.filter((c) => c.status !== "terminado");
      const myFinishedCoffees = myCoffees.filter((c) => c.status === "terminado");
      const myGrinders = state.data.grinders.filter((g) => g.userId === user.id);

      const defaultCoffeeId = existing
        ? existing.coffeeId
        : duplicateFrom
        ? duplicateFrom.coffeeId
        : myActiveCoffees[0]
        ? myActiveCoffees[0].id
        : "";

      const defaultGrinderId = existing
        ? existing.grinderId
        : duplicateFrom
        ? duplicateFrom.grinderId
        : myGrinders[0]
        ? myGrinders[0].id
        : "";

      const src = existing || duplicateFrom || tryFrom || {};
      const selectedGrinderInit = myGrinders.find((g) => g.id === defaultGrinderId) || null;
      const initClicks =
        existing && existing.clicks != null
          ? Number(existing.clicks)
          : duplicateFrom && duplicateFrom.clicks != null
          ? Number(duplicateFrom.clicks)
          : selectedGrinderInit
          ? Math.round((Number(selectedGrinderInit.minClicks) + Number(selectedGrinderInit.maxClicks)) / 2)
          : null;

      const isExternalExisting = existing && existing.brewMode === "externa";
      const existingOriginParts =
        existing && existing.coffeeOrigin
          ? String(existing.coffeeOrigin)
              .split(",")
              .map((s) => s.trim())
          : [];

      const draft = {
        id: existing ? existing.id : null,
        brewMode: isExternalExisting ? "externa" : "propia",
        preparedBy: existing ? existing.preparedBy || "" : "",
        placeCity: existing ? existing.placeCity || "" : "",
        method: src.method || "Chemex",
        coffeeId: defaultCoffeeId,
        coffeeNameFallback: existing ? existing.coffeeName : "",
        coffeeVariety: existing ? existing.coffeeVariety || "" : "",
        coffeeRegion: existingOriginParts[0] || "",
        coffeeCountry: existingOriginParts[1] || "",
        coffeeAltitude: existing ? existing.coffeeAltitude || "" : "",
        coffeeProcess: existing ? existing.coffeeProcess || "" : "",
        coffeeRoast: existing ? existing.coffeeRoast || "" : "",
        grinderId: defaultGrinderId,
        clicks: initClicks,
        coffeeGrams:
          isExternalExisting
            ? existing.coffeeGrams != null
              ? Number(existing.coffeeGrams)
              : null
            : src.coffeeGrams != null
            ? Number(src.coffeeGrams)
            : 18,
        ratio:
          isExternalExisting
            ? existing.ratio != null
              ? Number(existing.ratio)
              : null
            : src.ratio != null
            ? Number(src.ratio)
            : 16,
        waterGrams:
          isExternalExisting
            ? existing.waterGrams != null
              ? Number(existing.waterGrams)
              : null
            : src.waterGrams != null
            ? Number(src.waterGrams)
            : 288,
        pours:
          Array.isArray(src.pours) && src.pours.length > 0
            ? src.pours.map((n) => Number(n)).filter((n) => !isNaN(n))
            : [],
        temperature:
          isExternalExisting
            ? existing.temperature != null
              ? Number(existing.temperature)
              : null
            : src.temperature != null
            ? Number(src.temperature)
            : 93,
        date: existing && existing.date ? existing.date : todayISO(),
        durationSeconds: src.durationSeconds != null ? Number(src.durationSeconds) : null,
        inspiredByUser: tryFrom ? tryFrom.userName : existing ? existing.inspiredByUser || "" : "",
        // Momento 2 opcional integrado
        includeTastingNow: existing ? existing.status === "catada" : isExternalExisting,
        rating: existing && existing.rating ? Number(existing.rating) : 0,
        flavors: existing && Array.isArray(existing.flavors) ? existing.flavors.slice() : [],
        moments: existing && Array.isArray(existing.moments) ? existing.moments.slice() : [],
        lovedNote: existing ? existing.lovedNote || "" : "",
        notes: existing ? existing.notes || "" : "",
        isFavorite: existing ? Boolean(existing.isFavorite) : false
      };

      let showFinishedCoffees = Boolean(
        draft.coffeeId && myFinishedCoffees.some((c) => c.id === draft.coffeeId)
      );
      let showCustomMethodInput = false;
      let activeMethodInfoName = "";
      let showInlineCoffeeForm = false;
      let showInlineGrinderForm = false;
      let showExternalExtra = Boolean(
        isExternalExisting &&
          (draft.coffeeGrams || draft.waterGrams || draft.temperature)
      );
      let lastCalcMsg = "Ajusta café, ratio o agua y los demás se calculan solos.";

      resetTimerState();
      acquireWakeLock();

      const modalHeading = existing
        ? "Editar registro"
        : duplicateFrom
        ? "Repetir y ajustar"
        : tryFrom
        ? "Probar esta receta"
        : "Nueva preparación";

      const contextBanner = duplicateFrom
        ? `Duplicando tu receta de ${duplicateFrom.coffeeName || duplicateFrom.method}. Cambia solo lo que quieras ajustar.`
        : tryFrom
        ? `Copiando parámetros de ${tryFrom.userName} (${tryFrom.method}, 1:${tryFrom.ratio}). Elige tu café y molinillo.`
        : "";

      function getMyCoffeesLive() {
        return state.data.coffees.filter((c) => c.userId === user.id);
      }

      function getMyGrindersLive() {
        return state.data.grinders.filter((g) => g.userId === user.id);
      }

      function distributeWaterAcrossPours(count, totalWater, coffeeGrams) {
        if (count <= 0) return [];
        const total = Math.max(0, Math.round(Number(totalWater) || 0));
        if (count === 1) return [total];
        if (total === 0) return Array(count).fill(0);
        const bloom =
          coffeeGrams > 0
            ? Math.min(Math.round(coffeeGrams * 2), Math.round(total * 0.35))
            : Math.round(total / count);
        const rem = Math.max(0, total - bloom);
        const restCount = count - 1;
        const basePour = Math.floor(rem / restCount);
        const arr = [bloom];
        let acc = bloom;
        for (let i = 0; i < restCount; i++) {
          if (i === restCount - 1) arr.push(Math.max(0, total - acc));
          else {
            arr.push(basePour);
            acc += basePour;
          }
        }
        return arr;
      }

      function renderBrewSheet(sheet) {
        preserveModalScroll(sheet, () => {
        const allMethods = getAllMethods();
        const customMethods = allMethods.filter(
          (m) => !ALL_PRESET_METHODS.some((p) => p.toLowerCase() === m.toLowerCase())
        );

        const quickRowMethods = PRIMARY_METHODS.slice();
        if (
          draft.method &&
          !quickRowMethods.some((m) => m.toLowerCase() === draft.method.toLowerCase())
        ) {
          quickRowMethods[3] = draft.method;
        }

        const renderMethodTile = (m) => {
          const hasInfo = Boolean(getMethodInfo(m));
          const infoActive = activeMethodInfoName.toLowerCase() === m.toLowerCase();
          return `
            <div class="method-tile-wrap">
              <button type="button" class="method-tile ${draft.method.toLowerCase() === m.toLowerCase() ? "selected" : ""}" data-select-method="${escapeHtml(m)}">
                <span class="method-tile-icon">${window.CafeIcons.getMethodIcon(m)}</span>
                <span>${escapeHtml(m)}</span>
              </button>
              ${
                hasInfo
                  ? `<button type="button" class="method-info-dot ${infoActive ? "active" : ""}" data-method-info="${escapeHtml(m)}" aria-label="Información sobre ${escapeHtml(m)}" title="Ver información">${window.CafeIcons.ui.info}</button>`
                  : ""
              }
            </div>
          `;
        };

        const activeInfoText = activeMethodInfoName ? getMethodInfo(activeMethodInfoName) : "";
        const isExternal = draft.brewMode === "externa";
        const canUsePours = supportsPours(draft.method);
        const poursSum = Math.round(
          draft.pours.reduce((sum, n) => sum + (Number(n) > 0 ? Number(n) : 0), 0)
        );
        const targetWater = Math.round(Number(draft.waterGrams || 0));
        const poursDiff = targetWater - poursSum;

        const coffeesLive = getMyCoffeesLive();
        const activeCoffees = coffeesLive.filter((c) => c.status !== "terminado");
        const finishedCoffees = coffeesLive.filter((c) => c.status === "terminado");
        const grindersLive = getMyGrindersLive();
        const activeGrinder = grindersLive.find((g) => g.id === draft.grinderId) || null;

        if (!isExternal && activeGrinder) {
          const minC = Number(activeGrinder.minClicks);
          const maxC = Number(activeGrinder.maxClicks);
          if (draft.clicks == null || isNaN(draft.clicks)) {
            draft.clicks = Math.round((minC + maxC) / 2);
          } else {
            draft.clicks = Math.min(maxC, Math.max(minC, Number(draft.clicks)));
          }
        }

        const allFlavors = getAllFlavors();
        const allMoments = getAllMoments();
        const timerSecs = getTimerSeconds();
        const timerStatusText = state.timer.running
          ? "Midiendo extracción… Al pausar se guarda automáticamente."
          : draft.durationSeconds != null && draft.durationSeconds > 0
          ? `✓ Tiempo guardado en esta receta: ${formatDuration(draft.durationSeconds)}`
          : "Toca «Iniciar» al verter el agua, o escribe el tiempo abajo.";

        const methodSelectorHTML = `
          <div class="form-block">
            <div class="form-label-row">
              <span class="form-label">${isExternal ? "Método o tipo de café" : "Método de preparación"}</span>
              <button type="button" class="inline-link-btn" id="btn-toggle-custom-method">
                ${showCustomMethodInput ? "Ocultar catálogo" : "Ver todos los métodos +"}
              </button>
            </div>
            <div class="method-grid">
              ${quickRowMethods.map(renderMethodTile).join("")}
            </div>

            ${
              activeInfoText
                ? `
              <div class="method-info-popover" role="status">
                <div>
                  <div class="method-info-pop-title">${escapeHtml(activeMethodInfoName)}</div>
                  <p class="method-info-pop-body">${escapeHtml(activeInfoText)}</p>
                </div>
                <button type="button" class="icon-btn" id="btn-close-method-info" aria-label="Cerrar información" style="width:28px;height:28px;">
                  ${window.CafeIcons.ui.close}
                </button>
              </div>
            `
                : ""
            }

            ${
              showCustomMethodInput
                ? `
              <div class="method-catalog-drawer">
                <div class="method-group-label">Más métodos</div>
                <div class="method-grid-expanded">
                  ${OTHER_METHODS.map(renderMethodTile).join("")}
                </div>

                ${
                  customMethods.length > 0
                    ? `
                  <div class="method-group-label">Métodos añadidos</div>
                  <div class="method-grid-expanded">
                    ${customMethods.map(renderMethodTile).join("")}
                  </div>
                `
                    : ""
                }

                <div class="method-group-label">¿Usas otro método o bebida? Agrégalo con ícono automático</div>
                <div class="inline-add-row">
                  <input type="text" id="custom-method-input" class="text-input" placeholder="Ej: Chuspa, Hario Switch, Flat White..." maxlength="40">
                  <button type="button" id="btn-add-custom-method" class="btn btn-primary">Usar</button>
                </div>
              </div>
            `
                : ""
            }
          </div>
        `;

        sheet.innerHTML = `
          <div class="modal-header">
            <div>
              <h2 class="modal-title">${escapeHtml(modalHeading)}</h2>
              <p class="modal-subtitle">${
                isExternal
                  ? "Registra un café de cafetería o preparado por otra persona"
                  : "Momento 1 · Registra rápido mientras preparas tu café"
              }</p>
            </div>
            <button type="button" class="icon-btn" data-close-modal aria-label="Cerrar">
              ${window.CafeIcons.ui.close}
            </button>
          </div>

          <div class="modal-body">
            ${contextBanner ? `<div class="context-banner">${escapeHtml(contextBanner)}</div>` : ""}

            ${
              !duplicateFrom && !tryFrom
                ? `
              <!-- Switch: Lo preparo yo vs Cafetería / Me lo prepararon -->
              <div class="segmented-tabs" role="tablist" aria-label="Tipo de registro">
                <button type="button" class="segmented-tab ${!isExternal ? "active" : ""}" data-brew-mode="propia">
                  Lo preparo yo
                </button>
                <button type="button" class="segmented-tab ${isExternal ? "active" : ""}" data-brew-mode="externa">
                  Cafetería / Me lo prepararon
                </button>
              </div>
            `
                : ""
            }

            ${
              isExternal
                ? `
              <!-- ===== MODO EXTERNO (CAFETERÍA / ME LO PREPARARON) ===== -->
              <div class="ext-section-card">
                <div class="ext-section-title">Cafetería y fecha</div>
                <div class="form-block">
                  <label class="form-label" for="ext-prepared-by">Cafetería o quién lo preparó *</label>
                  <input type="text" id="ext-prepared-by" class="text-input" maxlength="80" placeholder="Ej: Ciclos Café, Neira, Diego..." value="${escapeHtml(draft.preparedBy)}">
                </div>
                <div class="two-col">
                  <div class="form-block">
                    <label class="form-label" for="ext-place-city">Lugar cafetería</label>
                    <input type="text" id="ext-place-city" class="text-input" maxlength="60" placeholder="Ej: Barranco, Lima" value="${escapeHtml(draft.placeCity)}">
                  </div>
                  <div class="form-block">
                    <label class="form-label" for="brew-date">Fecha</label>
                    <input type="date" id="brew-date" class="text-input tabular" value="${escapeHtml(draft.date)}">
                  </div>
                </div>
              </div>

              <div class="ext-section-card">
                <div class="ext-section-title">Datos del café</div>
                <div class="form-block">
                  <label class="form-label" for="ext-coffee-name">Nombre del café o bebida *</label>
                  <input type="text" id="ext-coffee-name" class="text-input" maxlength="80" placeholder="Ej: Finca El Paraíso, Filtrado del día..." value="${escapeHtml(draft.coffeeNameFallback)}">
                </div>
                <div class="two-col">
                  <div class="form-block">
                    <label class="form-label" for="ext-variety">Tipo / Variedad</label>
                    <input type="text" id="ext-variety" class="text-input" maxlength="60" list="ext-variety-list" placeholder="Ej: Geisha, Caturra..." value="${escapeHtml(draft.coffeeVariety)}">
                    <datalist id="ext-variety-list">
                      ${PRESET_VARIETIES.map((v) => `<option value="${v}"></option>`).join("")}
                    </datalist>
                  </div>
                  <div class="form-block">
                    <label class="form-label" for="ext-altitude">Altura (msnm)</label>
                    <input type="text" id="ext-altitude" class="text-input" maxlength="35" placeholder="Ej: 1850 msnm" value="${escapeHtml(draft.coffeeAltitude)}">
                  </div>
                </div>
                <div class="two-col">
                  <div class="form-block">
                    <label class="form-label" for="ext-region">Región del café</label>
                    <input type="text" id="ext-region" class="text-input" maxlength="60" placeholder="Ej: Cajamarca, Villa Rica" value="${escapeHtml(draft.coffeeRegion)}">
                  </div>
                  <div class="form-block">
                    <label class="form-label" for="ext-country">País del café</label>
                    <input type="text" id="ext-country" class="text-input" maxlength="50" list="ext-country-list" placeholder="Ej: Perú, Colombia" value="${escapeHtml(draft.coffeeCountry)}">
                    <datalist id="ext-country-list">
                      ${PRESET_COUNTRIES.map((p) => `<option value="${p}"></option>`).join("")}
                    </datalist>
                  </div>
                </div>
                <div class="two-col">
                  <div class="form-block">
                    <label class="form-label" for="ext-roast">Tueste</label>
                    <select id="ext-roast" class="select-input">
                      <option value="">Sin especificar</option>
                      ${PRESET_ROASTS.map((r) => `<option value="${r}" ${draft.coffeeRoast === r ? "selected" : ""}>${r}</option>`).join("")}
                    </select>
                  </div>
                  <div class="form-block">
                    <label class="form-label" for="ext-process">Proceso</label>
                    <input type="text" id="ext-process" class="text-input" maxlength="40" list="ext-process-list" placeholder="Lavado, Natural..." value="${escapeHtml(draft.coffeeProcess)}">
                    <datalist id="ext-process-list">
                      ${PRESET_PROCESSES.map((p) => `<option value="${p}"></option>`).join("")}
                    </datalist>
                  </div>
                </div>
              </div>

              ${methodSelectorHTML}

              <!-- Parámetros opcionales de receta si te los compartieron -->
              <div class="tasting-accordion">
                <button type="button" class="tasting-accordion-trigger" id="btn-toggle-ext-extra">
                  <span>${showExternalExtra ? "▾" : "▸"} + Agregar datos de extracción (g, agua, °C)</span>
                  <span class="form-hint">Opcional</span>
                </button>
                ${
                  showExternalExtra
                    ? `
                  <div class="tasting-accordion-body">
                    <div class="calc-grid">
                      <div class="calc-field">
                        <label class="filter-label" for="ext-coffee-g">Café (g)</label>
                        <input type="number" id="ext-coffee-g" class="text-input tabular" step="0.5" min="1" max="500" placeholder="18" value="${draft.coffeeGrams != null ? draft.coffeeGrams : ""}">
                      </div>
                      <div class="calc-field">
                        <label class="filter-label" for="ext-water-ml">Agua (ml)</label>
                        <input type="number" id="ext-water-ml" class="text-input tabular" step="1" min="10" max="5000" placeholder="280" value="${draft.waterGrams != null ? draft.waterGrams : ""}">
                      </div>
                      <div class="calc-field">
                        <label class="filter-label" for="ext-temp">Temp (°C)</label>
                        <input type="number" id="ext-temp" class="text-input tabular" step="1" min="0" max="100" placeholder="93" value="${draft.temperature != null ? draft.temperature : ""}">
                      </div>
                    </div>
                  </div>
                `
                    : ""
                }
              </div>

              <!-- Cata directa en cafetería (o guardar pendiente) -->
              <div class="tasting-accordion">
                <button type="button" class="tasting-accordion-trigger" id="btn-toggle-tasting-now">
                  <span>${draft.includeTastingNow ? "▾" : "▸"} Cata de la taza (estrellas, sabores y momento)</span>
                  <span class="form-hint">${draft.includeTastingNow ? "Se guardará catada" : "Pendiente de catar"}</span>
                </button>
                ${
                  draft.includeTastingNow
                    ? `
                  <div class="tasting-accordion-body">
                    ${renderTastingFieldsHTML(draft, allFlavors, allMoments)}
                  </div>
                `
                    : ""
                }
              </div>
            `
                : `
              <!-- ===== MODO PROPIO (LO PREPARO YO) ===== -->
              ${methodSelectorHTML}

              <!-- 2. Café -->
              <div class="form-block">
                <div class="form-label-row">
                  <span class="form-label">Café</span>
                  <button type="button" id="btn-inline-coffee" class="inline-link-btn">
                    ${showInlineCoffeeForm ? "Cancelar" : "+ Nuevo café"}
                  </button>
                </div>

                ${
                  showInlineCoffeeForm
                    ? `
                  <div class="clicks-box">
                    <input type="text" id="quick-coffee-name" class="text-input" placeholder="Nombre del café (Ej: Finca El Paraíso)" maxlength="70">
                    <input type="text" id="quick-coffee-variety" class="text-input" placeholder="Tipo / Variedad (Ej: Caturra, Bourbon, Geisha...)" maxlength="60" list="quick-variety-list">
                    <datalist id="quick-variety-list">
                      ${PRESET_VARIETIES.map((v) => `<option value="${v}"></option>`).join("")}
                    </datalist>
                    <div class="two-col">
                      <input type="text" id="quick-coffee-region" class="text-input" placeholder="Región (Ej: Cajamarca, Villa Rica)" maxlength="60">
                      <input type="text" id="quick-coffee-country" class="text-input" placeholder="País (Ej: Perú, Colombia)" maxlength="50" list="quick-country-list">
                      <datalist id="quick-country-list">
                        ${PRESET_COUNTRIES.map((p) => `<option value="${p}"></option>`).join("")}
                      </datalist>
                    </div>
                    <div class="two-col">
                      <input type="text" id="quick-coffee-altitude" class="text-input" placeholder="Altura (Ej: 1850 msnm)" maxlength="30">
                      <input type="text" id="quick-coffee-process" class="text-input" placeholder="Proceso (Lavado, Natural...)" maxlength="35" list="quick-process-list">
                      <datalist id="quick-process-list">
                        ${PRESET_PROCESSES.map((p) => `<option value="${p}"></option>`).join("")}
                      </datalist>
                    </div>
                    <div class="two-col">
                      <div class="filter-field">
                        <span class="filter-label">Bolsa (gramos)</span>
                        <input type="number" id="quick-coffee-bag" class="text-input tabular" min="10" max="10000" step="1" placeholder="250" value="250">
                      </div>
                      <div class="filter-field">
                        <span class="filter-label">Fecha de tueste</span>
                        <input type="date" id="quick-coffee-roast-date" class="text-input tabular">
                      </div>
                    </div>
                    <div class="inline-add-row">
                      <select id="quick-coffee-roast" class="select-input">
                        ${PRESET_ROASTS.map((r) => `<option value="${r}" ${r === "Medio-Claro" ? "selected" : ""}>Tueste: ${r}</option>`).join("")}
                      </select>
                      <button type="button" id="btn-save-quick-coffee" class="btn btn-primary">Guardar café</button>
                    </div>
                  </div>
                `
                    : ""
                }

                ${
                  activeCoffees.length > 0
                    ? `
                  <div class="chip-list">
                    ${activeCoffees
                      .map((c) => {
                        const st = getCoffeeStock(c);
                        const stockLabel =
                          st && st.hasBagWeight
                            ? `<span class="chip-sub-stock">· ${st.remainingGrams}g</span>`
                            : "";
                        return `
                        <button type="button" class="choice-chip ${draft.coffeeId === c.id ? "selected" : ""}" data-select-coffee="${escapeHtml(c.id)}">
                          <span>${escapeHtml(c.name)}</span>${stockLabel}
                        </button>
                      `;
                      })
                      .join("")}
                  </div>
                `
                    : `<p class="form-hint" style="margin:0;">Aún no tienes cafés activos en casa. Toca <strong>+ Nuevo café</strong> para registrar tu bolsa.</p>`
                }

                ${
                  finishedCoffees.length > 0
                    ? `
                  <div style="margin-top:0.25rem;">
                    <button type="button" id="btn-toggle-finished-coffees" class="inline-link-btn">
                      ${showFinishedCoffees ? "Ocultar cafés terminados" : `Ver cafés terminados (${finishedCoffees.length})`}
                    </button>
                    ${
                      showFinishedCoffees
                        ? `
                      <div class="chip-list" style="margin-top:0.4rem;">
                        ${finishedCoffees
                          .map(
                            (c) => `
                          <button type="button" class="choice-chip ${draft.coffeeId === c.id ? "selected" : ""}" data-select-coffee="${escapeHtml(c.id)}">
                            <span>${escapeHtml(c.name)} (Terminado)</span>
                          </button>
                        `
                          )
                          .join("")}
                      </div>
                    `
                        : ""
                    }
                  </div>
                `
                    : ""
                }
              </div>

              <!-- 3. Molinillo y clics -->
              <div class="form-block">
                <div class="form-label-row">
                  <span class="form-label">Molinillo y molienda</span>
                  <button type="button" id="btn-inline-grinder" class="inline-link-btn">
                    ${showInlineGrinderForm ? "Cancelar" : "+ Añadir molinillo"}
                  </button>
                </div>

                ${
                  showInlineGrinderForm
                    ? `
                  <div class="clicks-box">
                    <input type="text" id="quick-grinder-name" class="text-input" placeholder="Nombre (Ej: Timemore C3, 1Zpresso)" maxlength="60">
                    <input type="text" id="quick-grinder-burr" class="text-input" placeholder="Tipo de muelas (Ej: Cerámica, Acero cónico)" maxlength="40" list="quick-burr-list">
                    <datalist id="quick-burr-list">
                      ${PRESET_BURRS.map((b) => `<option value="${b}"></option>`).join("")}
                    </datalist>
                    <div class="two-col">
                      <div class="filter-field">
                        <span class="filter-label">Clic mínimo</span>
                        <input type="number" id="quick-grinder-min" class="text-input" value="0" min="0" max="500">
                      </div>
                      <div class="filter-field">
                        <span class="filter-label">Clic máximo</span>
                        <input type="number" id="quick-grinder-max" class="text-input" value="50" min="1" max="500">
                      </div>
                    </div>
                    <button type="button" id="btn-save-quick-grinder" class="btn btn-primary">Guardar molinillo</button>
                  </div>
                `
                    : ""
                }

                <div class="chip-list">
                  ${grindersLive
                    .map(
                      (g) => `
                    <button type="button" class="choice-chip ${draft.grinderId === g.id ? "selected" : ""}" data-select-grinder="${escapeHtml(g.id)}">
                      ${escapeHtml(g.name)}
                    </button>
                  `
                    )
                    .join("")}
                  <button type="button" class="choice-chip ${!draft.grinderId ? "soft-selected" : ""}" data-select-grinder="">
                    Sin molinillo
                  </button>
                </div>

                ${
                  activeGrinder
                    ? `
                  <div class="clicks-box" style="margin-top:0.35rem;">
                    <div class="clicks-stepper">
                      <button type="button" class="step-btn" id="clicks-minus" aria-label="Bajar 1 clic">−</button>
                      <div class="clicks-readout">
                        <div class="clicks-number" id="clicks-value-display">${draft.clicks} clics</div>
                        <div class="clicks-meta">${escapeHtml(activeGrinder.burrType || "Muelas")} · Rango ${activeGrinder.minClicks} a ${activeGrinder.maxClicks}</div>
                      </div>
                      <button type="button" class="step-btn" id="clicks-plus" aria-label="Subir 1 clic">+</button>
                    </div>
                    <input
                      type="range"
                      id="clicks-slider"
                      class="range-slider"
                      min="${Number(activeGrinder.minClicks)}"
                      max="${Number(activeGrinder.maxClicks)}"
                      step="1"
                      value="${draft.clicks}"
                      aria-label="Selector de clics"
                    >
                    <div class="range-limits">
                      <span>${activeGrinder.minClicks} (más fino)</span>
                      <span>${activeGrinder.maxClicks} (más grueso)</span>
                    </div>
                  </div>
                `
                    : ""
                }
              </div>

              <!-- 4. Calculadora bidireccional Café / Ratio / Agua -->
              <div class="form-block">
                <div class="form-label-row">
                  <span class="form-label">Proporción (Calculadora automática)</span>
                </div>
                <div class="calc-box">
                  <div class="calc-grid">
                    <div class="calc-field">
                      <label class="filter-label" for="calc-coffee">Café</label>
                      <div class="calc-input-wrap">
                        <input type="number" id="calc-coffee" class="calc-input" step="0.5" min="1" max="500" value="${draft.coffeeGrams}">
                        <span class="calc-suffix">g</span>
                      </div>
                    </div>
                    <div class="calc-field">
                      <label class="filter-label" for="calc-ratio">Ratio</label>
                      <div class="calc-input-wrap">
                        <span class="calc-prefix">1:</span>
                        <input type="number" id="calc-ratio" class="calc-input has-prefix" step="0.5" min="1" max="40" value="${draft.ratio}">
                      </div>
                    </div>
                    <div class="calc-field">
                      <label class="filter-label" for="calc-water">Agua</label>
                      <div class="calc-input-wrap">
                        <input type="number" id="calc-water" class="calc-input" step="1" min="10" max="5000" value="${draft.waterGrams}">
                        <span class="calc-suffix">ml</span>
                      </div>
                    </div>
                  </div>

                  <div class="ratio-quick-row">
                    ${QUICK_RATIOS.map(
                      (r) => `
                      <button type="button" class="mini-pill ${Number(draft.ratio) === r ? "active" : ""}" data-quick-ratio="${r}">1:${r}</button>
                    `
                    ).join("")}
                  </div>
                  <span class="form-hint" id="calc-status-hint">${escapeHtml(lastCalcMsg)}</span>
                </div>
              </div>

              ${
                canUsePours
                  ? `
                <!-- 4B. Vaciados de agua (solo en métodos de vaciado) -->
                <div class="form-block">
                  <div class="form-label-row">
                    <span class="form-label">Vaciados de agua (opcional)</span>
                  </div>
                  <div class="pours-box">
                    <div class="pours-header">
                      <div class="pours-stepper">
                        <button type="button" class="mini-step-btn" id="pours-minus" aria-label="Menos vaciados">−</button>
                        <span class="pours-count-label">${
                          draft.pours.length === 0
                            ? "Sin detallar"
                            : `${draft.pours.length} ${draft.pours.length === 1 ? "vaciado" : "vaciados"}`
                        }</span>
                        <button type="button" class="mini-step-btn" id="pours-plus" aria-label="Más vaciados">+</button>
                      </div>
                      ${
                        draft.pours.length > 0
                          ? `<button type="button" class="btn btn-sm btn-soft" id="btn-pours-distribute">Repartir ${targetWater} ml</button>`
                          : `<span class="form-hint">Toca + para registrar cada vertido en ml</span>`
                      }
                    </div>

                    ${
                      draft.pours.length > 0
                        ? `
                      <div class="pours-list">
                        ${draft.pours
                          .map(
                            (ml, idx) => `
                          <div class="pour-item">
                            <label class="filter-label" for="pour-input-${idx}">
                              Vaciado ${idx + 1}${idx === 0 ? " (preinf.)" : ""}
                            </label>
                            <div class="calc-input-wrap">
                              <input type="number" id="pour-input-${idx}" data-pour-idx="${idx}" class="calc-input" min="0" max="3000" step="1" value="${ml || ""}" placeholder="0">
                              <span class="calc-suffix">ml</span>
                            </div>
                          </div>
                        `
                          )
                          .join("")}
                      </div>
                      <div class="pours-summary ${poursSum === targetWater && targetWater > 0 ? "matched" : ""}" id="pours-summary-line">
                        <span>Total vaciados: ${poursSum} ml</span>
                        <span>${
                          targetWater > 0
                            ? poursDiff === 0
                              ? "✓ Coincide con el agua total"
                              : poursDiff > 0
                              ? `Faltan ${poursDiff} ml`
                              : `Excede por ${Math.abs(poursDiff)} ml`
                            : ""
                        }</span>
                      </div>
                    `
                        : ""
                    }
                  </div>
                </div>
              `
                  : ""
              }

              <!-- 5. Temperatura y Fecha -->
              <div class="two-col">
                <div class="form-block">
                  <label class="form-label" for="brew-temp">Temperatura (°C)</label>
                  <input type="number" id="brew-temp" class="text-input tabular" min="0" max="100" step="1" placeholder="93" value="${draft.temperature != null ? draft.temperature : ""}">
                  <div class="ratio-quick-row">
                    ${QUICK_TEMPS.map(
                      (t) => `<button type="button" class="mini-pill ${Number(draft.temperature) === t ? "active" : ""}" data-quick-temp="${t}">${t}°</button>`
                    ).join("")}
                  </div>
                </div>
                <div class="form-block">
                  <label class="form-label" for="brew-date">Fecha</label>
                  <input type="date" id="brew-date" class="text-input tabular" value="${escapeHtml(draft.date)}">
                  <span class="form-hint">Se completa sola con la fecha de hoy.</span>
                </div>
              </div>

              <!-- 6. Cronómetro claro e integrado -->
              <div class="form-block">
                <div class="form-label-row">
                  <span class="form-label">Tiempo de extracción (cronómetro)</span>
                </div>
                <div class="timer-box">
                  <div>
                    <div class="timer-display ${state.timer.running ? "running" : ""}" id="timer-display">${formatDuration(timerSecs)}</div>
                    <div class="timer-status-line ${state.timer.running ? "running" : draft.durationSeconds > 0 ? "saved" : ""}" id="timer-status-line">
                      ${escapeHtml(timerStatusText)}
                    </div>
                  </div>

                  <div class="timer-controls">
                    <button type="button" class="btn btn-sm btn-primary" id="btn-timer-toggle">
                      <span class="btn-icon">${state.timer.running ? window.CafeIcons.ui.pause : window.CafeIcons.ui.play}</span>
                      <span>${state.timer.running ? "Pausar y guardar" : timerSecs > 0 ? "Continuar" : "Iniciar"}</span>
                    </button>
                    <button type="button" class="btn btn-sm btn-secondary" id="btn-timer-reset">
                      <span class="btn-icon">${window.CafeIcons.ui.refresh}</span>
                      <span>Volver a 00:00</span>
                    </button>
                  </div>

                  <div class="timer-manual-row">
                    <label class="timer-manual-label" for="brew-duration">¿Ya sabes cuánto tardó? Escríbelo aquí (min:seg):</label>
                    <input type="text" id="brew-duration" class="text-input tabular timer-manual-input" placeholder="02:45" value="${draft.durationSeconds != null ? formatDuration(draft.durationSeconds) : ""}">
                  </div>
                </div>
              </div>

              <!-- 7. Momento opcional desde el inicio (mientras baja el agua) -->
              ${
                !draft.includeTastingNow
                  ? `
                <div class="form-block">
                  <div class="form-label-row">
                    <span class="form-label">Momento (opcional)</span>
                    <span class="form-hint">Puedes elegirlo ahora o al catar</span>
                  </div>
                  <div class="chip-list">
                    ${allMoments
                      .map((mo) => {
                        const active = draft.moments.some((x) => x.toLowerCase() === mo.toLowerCase());
                        return `
                          <button type="button" class="choice-chip ${active ? "selected" : ""}" data-toggle-moment-m1="${escapeHtml(mo)}">
                            ${escapeHtml(mo)}
                          </button>
                        `;
                      })
                      .join("")}
                  </div>
                </div>
              `
                  : ""
              }

              <!-- 8. Sección opcional para catar de una vez -->
              <div class="tasting-accordion">
                <button type="button" class="tasting-accordion-trigger" id="btn-toggle-tasting-now">
                  <span>${draft.includeTastingNow ? "▾" : "▸"} ¿Ya lo probaste? Agregar cata ahora (opcional)</span>
                  <span class="form-hint">${draft.includeTastingNow ? "Se guardará catada" : "Pendiente de catar"}</span>
                </button>
                ${
                  draft.includeTastingNow
                    ? `
                  <div class="tasting-accordion-body">
                    ${renderTastingFieldsHTML(draft, allFlavors, allMoments)}
                  </div>
                `
                    : ""
                }
              </div>
            `
            }
          </div>

          <div class="modal-footer">
            <button type="button" class="btn btn-ghost" data-close-modal>Cancelar</button>
            ${
              draft.includeTastingNow
                ? `<button type="button" id="btn-save-brew-complete" class="btn btn-primary btn-lg">${isExternal ? "Guardar cata" : "Guardar receta completa"}</button>`
                : `<button type="button" id="btn-save-brew-pending" class="btn btn-primary btn-lg">Guardar · Pendiente de catar</button>`
            }
          </div>
        `;

        bindBrewSheetEvents(sheet);
        });
      }

      function bindBrewSheetEvents(sheet) {
        sheet.querySelectorAll("[data-close-modal]").forEach((b) => b.addEventListener("click", closeModal));

        const syncExternalFields = () => {
          const pb = sheet.querySelector("#ext-prepared-by");
          if (pb) draft.preparedBy = pb.value;
          const pc = sheet.querySelector("#ext-place-city");
          if (pc) draft.placeCity = pc.value;
          const cn = sheet.querySelector("#ext-coffee-name");
          if (cn) draft.coffeeNameFallback = cn.value;
          const vr = sheet.querySelector("#ext-variety");
          if (vr) draft.coffeeVariety = vr.value;
          const rg = sheet.querySelector("#ext-region");
          if (rg) draft.coffeeRegion = rg.value;
          const co = sheet.querySelector("#ext-country");
          if (co) draft.coffeeCountry = co.value;
          const pr = sheet.querySelector("#ext-process");
          if (pr) draft.coffeeProcess = pr.value;
          const al = sheet.querySelector("#ext-altitude");
          if (al) draft.coffeeAltitude = al.value;
          const rs = sheet.querySelector("#ext-roast");
          if (rs) draft.coffeeRoast = rs.value;
          const cg = sheet.querySelector("#ext-coffee-g");
          if (cg) draft.coffeeGrams = cg.value.trim() === "" ? null : Number(cg.value);
          const wm = sheet.querySelector("#ext-water-ml");
          if (wm) draft.waterGrams = wm.value.trim() === "" ? null : Number(wm.value);
          const tp = sheet.querySelector("#ext-temp");
          if (tp) draft.temperature = tp.value.trim() === "" ? null : Number(tp.value);
        };

        // Switch: Lo preparo yo vs Cafetería / Me lo prepararon
        sheet.querySelectorAll("[data-brew-mode]").forEach((btn) => {
          btn.addEventListener("click", () => {
            syncExternalFields();
            const nextMode = btn.getAttribute("data-brew-mode");
            if (nextMode === draft.brewMode) return;
            draft.brewMode = nextMode;
            if (nextMode === "externa") {
              draft.includeTastingNow = true;
              if (!existing) {
                draft.coffeeGrams = null;
                draft.ratio = null;
                draft.waterGrams = null;
                draft.temperature = null;
              }
            } else {
              if (draft.coffeeGrams == null) draft.coffeeGrams = 18;
              if (draft.ratio == null) draft.ratio = 16;
              if (draft.waterGrams == null) draft.waterGrams = 288;
              if (draft.temperature == null) draft.temperature = 93;
            }
            renderBrewSheet(sheet);
          });
        });

        // Método
        sheet.querySelectorAll("[data-select-method]").forEach((btn) => {
          btn.addEventListener("click", () => {
            syncExternalFields();
            draft.method = btn.getAttribute("data-select-method");
            showCustomMethodInput = false;
            activeMethodInfoName = "";
            if (!supportsPours(draft.method)) {
              draft.pours = [];
            }
            renderBrewSheet(sheet);
          });
        });

        // Pop-up informativo al tocar o pasar el cursor sobre el ícono ⓘ de cada método
        sheet.querySelectorAll("[data-method-info]").forEach((btn) => {
          const mName = btn.getAttribute("data-method-info");
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            syncExternalFields();
            activeMethodInfoName =
              activeMethodInfoName.toLowerCase() === mName.toLowerCase() ? "" : mName;
            renderBrewSheet(sheet);
          });
          btn.addEventListener("pointerenter", (e) => {
            if (e.pointerType === "mouse" && activeMethodInfoName.toLowerCase() !== mName.toLowerCase()) {
              syncExternalFields();
              activeMethodInfoName = mName;
              renderBrewSheet(sheet);
            }
          });
        });

        const closeMethodInfoBtn = sheet.querySelector("#btn-close-method-info");
        if (closeMethodInfoBtn) {
          closeMethodInfoBtn.addEventListener("click", () => {
            syncExternalFields();
            activeMethodInfoName = "";
            renderBrewSheet(sheet);
          });
        }

        const toggleCustomMethodBtn = sheet.querySelector("#btn-toggle-custom-method");
        if (toggleCustomMethodBtn) {
          toggleCustomMethodBtn.addEventListener("click", () => {
            syncExternalFields();
            showCustomMethodInput = !showCustomMethodInput;
            renderBrewSheet(sheet);
            const inp = sheet.querySelector("#custom-method-input");
            if (inp) inp.focus();
          });
        }

        const addCustomMethodBtn = sheet.querySelector("#btn-add-custom-method");
        if (addCustomMethodBtn) {
          const commitMethod = () => {
            syncExternalFields();
            const val = sheet.querySelector("#custom-method-input").value.trim();
            if (!val) return;
            draft.method = val;
            persistCustomTag("method", val);
            showCustomMethodInput = false;
            activeMethodInfoName = "";
            if (!supportsPours(draft.method)) draft.pours = [];
            renderBrewSheet(sheet);
          };
          addCustomMethodBtn.addEventListener("click", commitMethod);
          sheet.querySelector("#custom-method-input").addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              commitMethod();
            }
          });
        }

        const extExtraBtn = sheet.querySelector("#btn-toggle-ext-extra");
        if (extExtraBtn) {
          extExtraBtn.addEventListener("click", () => {
            syncExternalFields();
            showExternalExtra = !showExternalExtra;
            renderBrewSheet(sheet);
          });
        }

        // Fecha (presente en ambos modos)
        const dateInp = sheet.querySelector("#brew-date");
        if (dateInp) {
          dateInp.addEventListener("change", () => {
            draft.date = dateInp.value || todayISO();
          });
        }

        // Eventos del modo PROPIO
        if (draft.brewMode !== "externa") {
          // Café
          sheet.querySelectorAll("[data-select-coffee]").forEach((btn) => {
            btn.addEventListener("click", () => {
              draft.coffeeId = btn.getAttribute("data-select-coffee");
              renderBrewSheet(sheet);
            });
          });

          const toggleFinBtn = sheet.querySelector("#btn-toggle-finished-coffees");
          if (toggleFinBtn) {
            toggleFinBtn.addEventListener("click", () => {
              showFinishedCoffees = !showFinishedCoffees;
              renderBrewSheet(sheet);
            });
          }

          const inlineCoffeeBtn = sheet.querySelector("#btn-inline-coffee");
          if (inlineCoffeeBtn) {
            inlineCoffeeBtn.addEventListener("click", () => {
              showInlineCoffeeForm = !showInlineCoffeeForm;
              renderBrewSheet(sheet);
            });
          }

          const saveQuickCoffeeBtn = sheet.querySelector("#btn-save-quick-coffee");
          if (saveQuickCoffeeBtn) {
            saveQuickCoffeeBtn.addEventListener("click", () => {
              const name = sheet.querySelector("#quick-coffee-name").value.trim();
              if (!name) {
                showToast("Escribe el nombre del café");
                return;
              }
              const bagVal = sheet.querySelector("#quick-coffee-bag").value.trim();
              const bagGrams = bagVal !== "" && Number(bagVal) > 0 ? Number(bagVal) : null;
              const roastDate = sheet.querySelector("#quick-coffee-roast-date").value || "";
              const record = {
                id: window.CafeAPI.generateId("cof"),
                userId: user.id,
                userName: user.name,
                name,
                variety: sheet.querySelector("#quick-coffee-variety").value.trim(),
                region: sheet.querySelector("#quick-coffee-region").value.trim(),
                country: sheet.querySelector("#quick-coffee-country").value.trim(),
                altitude: sheet.querySelector("#quick-coffee-altitude").value.trim(),
                process: sheet.querySelector("#quick-coffee-process").value.trim(),
                roastLevel: sheet.querySelector("#quick-coffee-roast").value,
                roastDate,
                bagGrams,
                status: "activo",
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
              };
              window.CafeAPI.mutate({ action: "upsertCoffee", record });
              draft.coffeeId = record.id;
              showInlineCoffeeForm = false;
              showToast("Café añadido a tu catálogo");
              renderBrewSheet(sheet);
            });
          }

          // Molinillo y clics
          sheet.querySelectorAll("[data-select-grinder]").forEach((btn) => {
            btn.addEventListener("click", () => {
              draft.grinderId = btn.getAttribute("data-select-grinder");
              const g = getMyGrindersLive().find((x) => x.id === draft.grinderId);
              draft.clicks = g ? Math.round((Number(g.minClicks) + Number(g.maxClicks)) / 2) : null;
              renderBrewSheet(sheet);
            });
          });

          const inlineGrinderBtn = sheet.querySelector("#btn-inline-grinder");
          if (inlineGrinderBtn) {
            inlineGrinderBtn.addEventListener("click", () => {
              showInlineGrinderForm = !showInlineGrinderForm;
              renderBrewSheet(sheet);
            });
          }

          const saveQuickGrinderBtn = sheet.querySelector("#btn-save-quick-grinder");
          if (saveQuickGrinderBtn) {
            saveQuickGrinderBtn.addEventListener("click", () => {
              const name = sheet.querySelector("#quick-grinder-name").value.trim();
              const minClicks = Number(sheet.querySelector("#quick-grinder-min").value);
              const maxClicks = Number(sheet.querySelector("#quick-grinder-max").value);
              if (!name) {
                showToast("Escribe el nombre del molinillo");
                return;
              }
              if (isNaN(minClicks) || isNaN(maxClicks) || maxClicks <= minClicks) {
                showToast("El clic máximo debe ser mayor que el mínimo");
                return;
              }
              const record = {
                id: window.CafeAPI.generateId("grn"),
                userId: user.id,
                userName: user.name,
                name,
                burrType: sheet.querySelector("#quick-grinder-burr").value.trim() || "Cerámica",
                minClicks,
                maxClicks,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
              };
              window.CafeAPI.mutate({ action: "upsertGrinder", record });
              draft.grinderId = record.id;
              draft.clicks = Math.round((minClicks + maxClicks) / 2);
              showInlineGrinderForm = false;
              showToast("Molinillo guardado");
              renderBrewSheet(sheet);
            });
          }

          const slider = sheet.querySelector("#clicks-slider");
          const minusBtn = sheet.querySelector("#clicks-minus");
          const plusBtn = sheet.querySelector("#clicks-plus");
          const clicksDisplay = sheet.querySelector("#clicks-value-display");

          function updateClicksUI(val) {
            if (!slider) return;
            const min = Number(slider.min);
            const max = Number(slider.max);
            const clamped = Math.min(max, Math.max(min, Math.round(val)));
            draft.clicks = clamped;
            slider.value = String(clamped);
            if (clicksDisplay) clicksDisplay.textContent = `${clamped} clics`;
          }

          if (slider) slider.addEventListener("input", () => updateClicksUI(Number(slider.value)));
          if (minusBtn) minusBtn.addEventListener("click", () => updateClicksUI((draft.clicks || 0) - 1));
          if (plusBtn) plusBtn.addEventListener("click", () => updateClicksUI((draft.clicks || 0) + 1));

          // Calculadora bidireccional
          const coffeeInp = sheet.querySelector("#calc-coffee");
          const ratioInp = sheet.querySelector("#calc-ratio");
          const waterInp = sheet.querySelector("#calc-water");
          const calcHint = sheet.querySelector("#calc-status-hint");

          function refreshPoursSummaryUI() {
            const summaryEl = sheet.querySelector("#pours-summary-line");
            const distBtn = sheet.querySelector("#btn-pours-distribute");
            const targetW = Math.round(Number(draft.waterGrams || 0));
            if (distBtn) distBtn.textContent = `Repartir ${targetW} ml`;
            if (!summaryEl) return;
            const sum = Math.round(draft.pours.reduce((s, n) => s + (Number(n) > 0 ? Number(n) : 0), 0));
            const diff = targetW - sum;
            summaryEl.classList.toggle("matched", sum === targetW && targetW > 0);
            summaryEl.innerHTML = `
              <span>Total vaciados: ${sum} ml</span>
              <span>${
                targetW > 0
                  ? diff === 0
                    ? "✓ Coincide con el agua total"
                    : diff > 0
                    ? `Faltan ${diff} ml`
                    : `Excede por ${Math.abs(diff)} ml`
                  : ""
              }</span>
            `;
          }

          function flashCalculated(el, msg) {
            [coffeeInp, ratioInp, waterInp].forEach((i) => i.classList.remove("just-calculated"));
            if (el) el.classList.add("just-calculated");
            lastCalcMsg = msg;
            if (calcHint) calcHint.textContent = msg;
            sheet.querySelectorAll("[data-quick-ratio]").forEach((p) => {
              p.classList.toggle("active", Number(p.getAttribute("data-quick-ratio")) === Number(draft.ratio));
            });
            refreshPoursSummaryUI();
          }

          coffeeInp.addEventListener("input", () => {
            const c = parseFloat(coffeeInp.value);
            if (c > 0) {
              draft.coffeeGrams = c;
              if (draft.ratio > 0) {
                draft.waterGrams = Math.round(c * draft.ratio);
                waterInp.value = String(draft.waterGrams);
                flashCalculated(waterInp, `Agua calculada automáticamente: ${draft.waterGrams} ml`);
              }
            }
          });

          ratioInp.addEventListener("input", () => {
            const r = parseFloat(ratioInp.value);
            if (r > 0) {
              draft.ratio = r;
              if (draft.coffeeGrams > 0) {
                draft.waterGrams = Math.round(draft.coffeeGrams * r);
                waterInp.value = String(draft.waterGrams);
                flashCalculated(waterInp, `Agua calculada automáticamente: ${draft.waterGrams} ml`);
              }
            }
          });

          waterInp.addEventListener("input", () => {
            const w = parseFloat(waterInp.value);
            if (w > 0) {
              draft.waterGrams = w;
              if (draft.coffeeGrams > 0) {
                draft.ratio = round1(w / draft.coffeeGrams);
                ratioInp.value = String(draft.ratio);
                flashCalculated(ratioInp, `Ratio calculado automáticamente: 1:${draft.ratio}`);
              }
            }
          });

          sheet.querySelectorAll("[data-quick-ratio]").forEach((btn) => {
            btn.addEventListener("click", () => {
              const r = Number(btn.getAttribute("data-quick-ratio"));
              draft.ratio = r;
              ratioInp.value = String(r);
              if (draft.coffeeGrams > 0) {
                draft.waterGrams = Math.round(draft.coffeeGrams * r);
                waterInp.value = String(draft.waterGrams);
                flashCalculated(waterInp, `Ratio 1:${r} · Agua calculada: ${draft.waterGrams} ml`);
              }
            });
          });

          // Vaciados de agua
          const poursMinus = sheet.querySelector("#pours-minus");
          const poursPlus = sheet.querySelector("#pours-plus");
          const poursDistBtn = sheet.querySelector("#btn-pours-distribute");

          if (poursMinus) {
            poursMinus.addEventListener("click", () => {
              if (draft.pours.length > 0) {
                draft.pours.pop();
                renderBrewSheet(sheet);
              }
            });
          }
          if (poursPlus) {
            poursPlus.addEventListener("click", () => {
              if (draft.pours.length < 10) {
                const nextCount = draft.pours.length + 1;
                if (draft.pours.length === 0) {
                  draft.pours = distributeWaterAcrossPours(nextCount, draft.waterGrams, draft.coffeeGrams);
                } else {
                  const used = draft.pours.reduce((s, n) => s + (Number(n) || 0), 0);
                  const rem = Math.max(0, Math.round((draft.waterGrams || 0) - used));
                  draft.pours.push(rem);
                }
                renderBrewSheet(sheet);
              }
            });
          }
          if (poursDistBtn) {
            poursDistBtn.addEventListener("click", () => {
              draft.pours = distributeWaterAcrossPours(draft.pours.length, draft.waterGrams, draft.coffeeGrams);
              renderBrewSheet(sheet);
            });
          }

          sheet.querySelectorAll("[data-pour-idx]").forEach((inp) => {
            inp.addEventListener("input", () => {
              const idx = Number(inp.getAttribute("data-pour-idx"));
              const val = inp.value.trim();
              draft.pours[idx] = val === "" ? 0 : Math.max(0, Number(val));
              refreshPoursSummaryUI();
            });
          });

          // Temperatura
          const tempInp = sheet.querySelector("#brew-temp");
          tempInp.addEventListener("input", () => {
            const val = tempInp.value.trim();
            draft.temperature = val === "" ? null : Number(val);
            sheet.querySelectorAll("[data-quick-temp]").forEach((p) => {
              p.classList.toggle("active", Number(p.getAttribute("data-quick-temp")) === draft.temperature);
            });
          });

          sheet.querySelectorAll("[data-quick-temp]").forEach((btn) => {
            btn.addEventListener("click", () => {
              const t = Number(btn.getAttribute("data-quick-temp"));
              draft.temperature = t;
              tempInp.value = String(t);
              sheet.querySelectorAll("[data-quick-temp]").forEach((p) => {
                p.classList.toggle("active", Number(p.getAttribute("data-quick-temp")) === t);
              });
            });
          });

          // Cronómetro integrado
          const timerDisplay = sheet.querySelector("#timer-display");
          const timerStatusLine = sheet.querySelector("#timer-status-line");
          const timerToggleBtn = sheet.querySelector("#btn-timer-toggle");
          const timerResetBtn = sheet.querySelector("#btn-timer-reset");
          const durationInp = sheet.querySelector("#brew-duration");

          function refreshTimerDisplay() {
            const secs = getTimerSeconds();
            if (timerDisplay) {
              timerDisplay.textContent = formatDuration(secs);
              timerDisplay.classList.toggle("running", state.timer.running);
            }
            if (timerToggleBtn) {
              timerToggleBtn.innerHTML = state.timer.running
                ? `<span class="btn-icon">${window.CafeIcons.ui.pause}</span><span>Pausar y guardar</span>`
                : `<span class="btn-icon">${window.CafeIcons.ui.play}</span><span>${secs > 0 ? "Continuar" : "Iniciar"}</span>`;
            }
            if (timerStatusLine) {
              timerStatusLine.classList.toggle("running", state.timer.running);
              timerStatusLine.classList.toggle("saved", !state.timer.running && draft.durationSeconds > 0);
              if (state.timer.running) {
                timerStatusLine.textContent = "Midiendo extracción… Al pausar se guarda automáticamente.";
              } else if (draft.durationSeconds != null && draft.durationSeconds > 0) {
                timerStatusLine.textContent = `✓ Tiempo guardado en esta receta: ${formatDuration(draft.durationSeconds)}`;
              } else {
                timerStatusLine.textContent = "Toca «Iniciar» al verter el agua, o escribe el tiempo abajo.";
              }
            }
          }

          if (state.timer.running) {
            stopTimerInterval();
            state.timer.intervalId = setInterval(refreshTimerDisplay, 250);
          }

          timerToggleBtn.addEventListener("click", () => {
            if (state.timer.running) {
              state.timer.accumulatedMs += Date.now() - state.timer.startedAt;
              state.timer.running = false;
              stopTimerInterval();
              const captured = getTimerSeconds();
              if (captured > 0) {
                draft.durationSeconds = captured;
                durationInp.value = formatDuration(captured);
                showToast(`Tiempo guardado: ${formatDuration(captured)}`);
              }
            } else {
              acquireWakeLock();
              state.timer.startedAt = Date.now();
              state.timer.running = true;
              stopTimerInterval();
              state.timer.intervalId = setInterval(refreshTimerDisplay, 250);
            }
            refreshTimerDisplay();
          });

          timerResetBtn.addEventListener("click", () => {
            resetTimerState();
            draft.durationSeconds = null;
            durationInp.value = "";
            refreshTimerDisplay();
          });

          durationInp.addEventListener("input", () => {
            const parsed = parseDurationInput(durationInp.value);
            draft.durationSeconds = parsed;
            refreshTimerDisplay();
          });

          durationInp.addEventListener("change", () => {
            const parsed = parseDurationInput(durationInp.value);
            draft.durationSeconds = parsed;
            if (parsed != null) durationInp.value = formatDuration(parsed);
            refreshTimerDisplay();
          });

          // Momento opcional desde el inicio (Momento 1)
          sheet.querySelectorAll("[data-toggle-moment-m1]").forEach((btn) => {
            btn.addEventListener("click", () => {
              const label = btn.getAttribute("data-toggle-moment-m1");
              const idx = draft.moments.findIndex((x) => x.toLowerCase() === label.toLowerCase());
              if (idx >= 0) draft.moments.splice(idx, 1);
              else draft.moments.push(label);
              renderBrewSheet(sheet);
            });
          });
        }

        // Acordeón de cata
        const tastingToggle = sheet.querySelector("#btn-toggle-tasting-now");
        if (tastingToggle) {
          tastingToggle.addEventListener("click", () => {
            syncExternalFields();
            draft.includeTastingNow = !draft.includeTastingNow;
            renderBrewSheet(sheet);
          });
        }

        if (draft.includeTastingNow) {
          bindTastingFieldEvents(sheet, draft, () => {
            syncExternalFields();
            renderBrewSheet(sheet);
          });
        }

        // Guardar
        const saveBtn =
          sheet.querySelector("#btn-save-brew-pending") ||
          sheet.querySelector("#btn-save-brew-complete");
        if (saveBtn) {
          saveBtn.addEventListener("click", () => {
            syncExternalFields();
            const isExt = draft.brewMode === "externa";

            if (isExt) {
              if (!draft.preparedBy.trim()) {
                showToast("Indica la cafetería o quién preparó tu café");
                return;
              }
              if (!draft.coffeeNameFallback.trim()) {
                showToast("Escribe el nombre del café o bebida");
                return;
              }

              const now = new Date().toISOString();
              const computedRatio =
                draft.coffeeGrams > 0 && draft.waterGrams > 0
                  ? round1(draft.waterGrams / draft.coffeeGrams)
                  : null;
              const record = {
                id: draft.id || window.CafeAPI.generateId("rec"),
                userId: user.id,
                userName: user.name,
                date: draft.date || todayISO(),
                status: draft.includeTastingNow ? "catada" : "pendiente",
                brewMode: "externa",
                preparedBy: draft.preparedBy.trim(),
                placeCity: draft.placeCity.trim(),
                method: draft.method,
                coffeeId: "",
                coffeeName: draft.coffeeNameFallback.trim(),
                coffeeVariety: draft.coffeeVariety.trim(),
                coffeeOrigin: formatOrigin(draft.coffeeRegion, draft.coffeeCountry),
                coffeeAltitude: draft.coffeeAltitude.trim(),
                coffeeRoast: draft.coffeeRoast || "",
                coffeeProcess: draft.coffeeProcess.trim(),
                grinderId: "",
                grinderName: "",
                grinderBurr: "",
                clicks: null,
                coffeeGrams: draft.coffeeGrams > 0 ? Number(draft.coffeeGrams) : null,
                ratio: computedRatio,
                waterGrams: draft.waterGrams > 0 ? Math.round(Number(draft.waterGrams)) : null,
                pours: [],
                temperature: draft.temperature != null && draft.temperature !== "" ? Number(draft.temperature) : null,
                durationSeconds: null,
                rating: draft.includeTastingNow ? Number(draft.rating || 0) : 0,
                flavors: draft.includeTastingNow ? draft.flavors.slice() : [],
                moments: draft.moments.slice(),
                lovedNote: draft.includeTastingNow ? draft.lovedNote.trim() : "",
                notes: draft.includeTastingNow ? draft.notes.trim() : "",
                isFavorite: draft.includeTastingNow ? Boolean(draft.isFavorite) : false,
                inspiredByUser: "",
                createdAt: existing ? existing.createdAt : now,
                updatedAt: now
              };

              window.CafeAPI.mutate({ action: "upsertRecipe", record });
              closeModal();
              showToast(record.status === "pendiente" ? "Guardada · Pendiente de catar" : "Cata guardada");
              state.view = "recipes";
              renderCurrentView();
              return;
            }

            // Modo PROPIO
            const durationInp = sheet.querySelector("#brew-duration");
            if (state.timer.running) {
              state.timer.accumulatedMs += Date.now() - state.timer.startedAt;
              state.timer.running = false;
              stopTimerInterval();
              const captured = getTimerSeconds();
              if (captured > 0) {
                draft.durationSeconds = captured;
                if (durationInp) durationInp.value = formatDuration(captured);
              }
            }
            if (durationInp) {
              const parsedDur = parseDurationInput(durationInp.value);
              if (parsedDur != null) draft.durationSeconds = parsedDur;
            }

            if (!draft.coffeeGrams || draft.coffeeGrams <= 0 || !draft.waterGrams || draft.waterGrams <= 0) {
              showToast("Ingresa gramos de café y cantidad de agua");
              return;
            }

            const coffeeObj = getMyCoffeesLive().find((c) => c.id === draft.coffeeId);
            const grinderObj = getMyGrindersLive().find((g) => g.id === draft.grinderId);
            const coffeeName = coffeeObj ? coffeeObj.name : draft.coffeeNameFallback || "Café sin especificar";
            const cleanPours = supportsPours(draft.method)
              ? draft.pours.map((n) => Math.round(Number(n) || 0)).filter((n) => n > 0)
              : [];

            const now = new Date().toISOString();
            const record = {
              id: draft.id || window.CafeAPI.generateId("rec"),
              userId: user.id,
              userName: user.name,
              date: draft.date || todayISO(),
              status: draft.includeTastingNow ? "catada" : "pendiente",
              brewMode: "propia",
              preparedBy: "",
              placeCity: "",
              method: draft.method,
              coffeeId: coffeeObj ? coffeeObj.id : draft.coffeeId || "",
              coffeeName,
              coffeeVariety: coffeeObj ? coffeeObj.variety || "" : "",
              coffeeOrigin: coffeeObj ? formatOrigin(coffeeObj.region, coffeeObj.country) : "",
              coffeeAltitude: coffeeObj ? coffeeObj.altitude || "" : "",
              coffeeRoast: coffeeObj ? coffeeObj.roastLevel : "",
              coffeeProcess: coffeeObj ? coffeeObj.process : "",
              grinderId: grinderObj ? grinderObj.id : "",
              grinderName: grinderObj ? grinderObj.name : "",
              grinderBurr: grinderObj ? grinderObj.burrType : "",
              clicks: grinderObj && draft.clicks != null ? Number(draft.clicks) : null,
              coffeeGrams: Number(draft.coffeeGrams),
              ratio: round1(Number(draft.ratio) || Number(draft.waterGrams) / Number(draft.coffeeGrams)),
              waterGrams: Math.round(Number(draft.waterGrams)),
              pours: cleanPours,
              temperature: draft.temperature != null && draft.temperature !== "" ? Number(draft.temperature) : null,
              durationSeconds: draft.durationSeconds != null ? Number(draft.durationSeconds) : null,
              rating: draft.includeTastingNow ? Number(draft.rating || 0) : 0,
              flavors: draft.includeTastingNow ? draft.flavors.slice() : [],
              moments: draft.moments.slice(),
              lovedNote: draft.includeTastingNow ? draft.lovedNote.trim() : "",
              notes: draft.includeTastingNow ? draft.notes.trim() : "",
              isFavorite: draft.includeTastingNow ? Boolean(draft.isFavorite) : false,
              inspiredByUser: draft.inspiredByUser || "",
              createdAt: existing ? existing.createdAt : now,
              updatedAt: now
            };

            window.CafeAPI.mutate({ action: "upsertRecipe", record });
            closeModal();
            state.view = "recipes";
            renderCurrentView();
            if (!existing) {
              showWaterReminder(
                record.status === "pendiente"
                  ? "Guardada · Pendiente de catar"
                  : "¡Receta guardada!"
              );
            } else {
              showToast("Preparación actualizada");
            }
          });
        }
      }

      openModal("", { onMount: renderBrewSheet });
    }, "Ingresa con tu nombre y PIN para registrar una preparación.");
  }

  // =========================================================================
  // Campos compartidos de Momento 2 (Cata)
  // =========================================================================

  function renderTastingFieldsHTML(draft, allFlavors, allMoments) {
    return `
      <!-- Estrellas -->
      <div class="form-block">
        <span class="form-label">Calificación</span>
        <div class="star-picker" role="radiogroup" aria-label="Calificación de 1 a 5 estrellas">
          ${[1, 2, 3, 4, 5]
            .map(
              (n) => `
            <button type="button" class="star-pick-btn ${draft.rating >= n ? "active" : ""}" data-pick-star="${n}" aria-label="${n} estrellas">
              ${draft.rating >= n ? window.CafeIcons.ui.starFilled : window.CafeIcons.ui.star}
            </button>
          `
            )
            .join("")}
        </div>
      </div>

      <!-- Qué me encantó -->
      <div class="form-block">
        <label class="form-label" for="tasting-loved">Qué me encantó</label>
        <textarea
          id="tasting-loved"
          class="textarea-input"
          placeholder="Ej: Dulzura limpia a caramelo y cuerpo sedoso sin amargor. Esta molienda dio en el punto."
          maxlength="320"
        >${escapeHtml(draft.lovedNote)}</textarea>
        <span class="form-hint">Aparece destacado en la tarjeta para recordar enseguida por qué funcionó.</span>
      </div>

      <!-- Favorita -->
      <div class="form-block">
        <button type="button" id="btn-toggle-fav-draft" class="filter-toggle-pill fav ${draft.isFavorite ? "active" : ""}" style="align-self:flex-start;">
          <span class="btn-icon">${draft.isFavorite ? window.CafeIcons.ui.heartFilled : window.CafeIcons.ui.heart}</span>
          <span>${draft.isFavorite ? "Marcada como Receta Favorita" : "Marcar como Receta Favorita"}</span>
        </button>
      </div>

      <!-- Sabores -->
      <div class="form-block">
        <span class="form-label">Notas de sabor</span>
        <div class="chip-list">
          ${allFlavors
            .map((fl) => {
              const active = draft.flavors.some((x) => x.toLowerCase() === fl.toLowerCase());
              return `
                <button type="button" class="choice-chip ${active ? "selected" : ""}" data-toggle-flavor="${escapeHtml(fl)}">
                  ${escapeHtml(fl)}
                </button>
              `;
            })
            .join("")}
        </div>
        <div class="inline-add-row" style="margin-top:0.35rem;">
          <input type="text" id="new-flavor-input" class="text-input" placeholder="Agregar otro sabor (Ej: Jazmín, Miel, Cacao)" maxlength="32">
          <button type="button" id="btn-add-flavor" class="btn btn-secondary">Agregar</button>
        </div>
      </div>

      <!-- Momento -->
      <div class="form-block">
        <span class="form-label">Momento ideal</span>
        <div class="chip-list">
          ${allMoments
            .map((mo) => {
              const active = draft.moments.some((x) => x.toLowerCase() === mo.toLowerCase());
              return `
                <button type="button" class="choice-chip ${active ? "selected" : ""}" data-toggle-moment="${escapeHtml(mo)}">
                  ${escapeHtml(mo)}
                </button>
              `;
            })
            .join("")}
        </div>
        <div class="inline-add-row" style="margin-top:0.35rem;">
          <input type="text" id="new-moment-input" class="text-input" placeholder="Crear nueva etiqueta de momento..." maxlength="36">
          <button type="button" id="btn-add-moment" class="btn btn-secondary">Crear</button>
        </div>
      </div>

      <!-- Notas extra -->
      <div class="form-block">
        <label class="form-label" for="tasting-notes">Notas adicionales (opcional)</label>
        <input type="text" id="tasting-notes" class="text-input" placeholder="Ej: Probar 1 clic más fino la próxima vez" maxlength="240" value="${escapeHtml(draft.notes)}">
      </div>
    `;
  }

  function bindTastingFieldEvents(sheet, draft, rerender) {
    sheet.querySelectorAll("[data-pick-star]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = Number(btn.getAttribute("data-pick-star"));
        draft.rating = draft.rating === val ? 0 : val;
        rerender();
      });
    });

    const lovedEl = sheet.querySelector("#tasting-loved");
    if (lovedEl) {
      lovedEl.addEventListener("input", () => {
        draft.lovedNote = lovedEl.value;
      });
    }

    const notesEl = sheet.querySelector("#tasting-notes");
    if (notesEl) {
      notesEl.addEventListener("input", () => {
        draft.notes = notesEl.value;
      });
    }

    const favBtn = sheet.querySelector("#btn-toggle-fav-draft");
    if (favBtn) {
      favBtn.addEventListener("click", () => {
        draft.isFavorite = !draft.isFavorite;
        rerender();
      });
    }

    sheet.querySelectorAll("[data-toggle-flavor]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const label = btn.getAttribute("data-toggle-flavor");
        const idx = draft.flavors.findIndex((x) => x.toLowerCase() === label.toLowerCase());
        if (idx >= 0) draft.flavors.splice(idx, 1);
        else draft.flavors.push(label);
        rerender();
      });
    });

    const addFlavorBtn = sheet.querySelector("#btn-add-flavor");
    const flavorInp = sheet.querySelector("#new-flavor-input");
    if (addFlavorBtn && flavorInp) {
      const commitFlavor = () => {
        const val = flavorInp.value.trim();
        if (!val) return;
        if (!draft.flavors.some((x) => x.toLowerCase() === val.toLowerCase())) {
          draft.flavors.push(val);
        }
        persistCustomTag("flavor", val);
        rerender();
      };
      addFlavorBtn.addEventListener("click", commitFlavor);
      flavorInp.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          commitFlavor();
        }
      });
    }

    sheet.querySelectorAll("[data-toggle-moment]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const label = btn.getAttribute("data-toggle-moment");
        const idx = draft.moments.findIndex((x) => x.toLowerCase() === label.toLowerCase());
        if (idx >= 0) draft.moments.splice(idx, 1);
        else draft.moments.push(label);
        rerender();
      });
    });

    const addMomentBtn = sheet.querySelector("#btn-add-moment");
    const momentInp = sheet.querySelector("#new-moment-input");
    if (addMomentBtn && momentInp) {
      const commitMoment = () => {
        const val = momentInp.value.trim();
        if (!val) return;
        if (!draft.moments.some((x) => x.toLowerCase() === val.toLowerCase())) {
          draft.moments.push(val);
        }
        persistCustomTag("moment", val);
        rerender();
      };
      addMomentBtn.addEventListener("click", commitMoment);
      momentInp.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          commitMoment();
        }
      });
    }
  }

  // =========================================================================
  // Modal Momento 2: Catar preparación pendiente o editar cata
  // =========================================================================

  function openTastingModal(recipe) {
    if (!isOwner(recipe)) return;

    const draft = {
      rating: Number(recipe.rating || 0),
      flavors: Array.isArray(recipe.flavors) ? recipe.flavors.slice() : [],
      moments: Array.isArray(recipe.moments) ? recipe.moments.slice() : [],
      lovedNote: recipe.lovedNote || "",
      notes: recipe.notes || "",
      isFavorite: Boolean(recipe.isFavorite)
    };

    function renderTastingSheet(sheet) {
      preserveModalScroll(sheet, () => {
      const allFlavors = getAllFlavors();
      const allMoments = getAllMoments();
      const isExt = recipe.brewMode === "externa";
      const summaryParts = [
        isExt && recipe.preparedBy ? `En ${recipe.preparedBy}` : "",
        recipe.method,
        recipe.coffeeGrams > 0 && recipe.waterGrams > 0
          ? `${recipe.coffeeGrams}g / ${recipe.waterGrams}ml${recipe.ratio ? ` (1:${recipe.ratio})` : ""}`
          : "",
        formatPoursSummary(recipe.pours),
        recipe.clicks != null ? `${recipe.clicks} clics` : "",
        recipe.temperature != null ? `${recipe.temperature}°C` : "",
        recipe.durationSeconds != null ? formatDuration(recipe.durationSeconds) : ""
      ].filter(Boolean);

      sheet.innerHTML = `
        <div class="modal-header">
          <div>
            <h2 class="modal-title">Catar taza · ${escapeHtml(recipe.coffeeName)}</h2>
            <p class="modal-subtitle">Momento 2 · ¿Cómo resultó esta taza?</p>
          </div>
          <button type="button" class="icon-btn" data-close-modal aria-label="Cerrar">
            ${window.CafeIcons.ui.close}
          </button>
        </div>

        <div class="modal-body">
          ${summaryParts.length ? `<div class="context-banner tabular">${escapeHtml(summaryParts.join(" · "))}</div>` : ""}
          <div class="water-reminder-strip">
            <span class="btn-icon">${window.CafeIcons.ui.water}</span>
            <span>Recuerda servir un vaso de agua junto a tu café para limpiar el paladar.</span>
          </div>
          ${renderTastingFieldsHTML(draft, allFlavors, allMoments)}
        </div>

        <div class="modal-footer">
          <button type="button" class="btn btn-ghost" data-close-modal>Cancelar</button>
          <button type="button" id="btn-save-tasting" class="btn btn-primary btn-lg">Guardar cata</button>
        </div>
      `;

      sheet.querySelectorAll("[data-close-modal]").forEach((b) => b.addEventListener("click", closeModal));
      bindTastingFieldEvents(sheet, draft, () => renderTastingSheet(sheet));

      sheet.querySelector("#btn-save-tasting").addEventListener("click", () => {
        const updated = Object.assign({}, recipe, {
          status: "catada",
          rating: Number(draft.rating || 0),
          flavors: draft.flavors.slice(),
          moments: draft.moments.slice(),
          lovedNote: draft.lovedNote.trim(),
          notes: draft.notes.trim(),
          isFavorite: Boolean(draft.isFavorite),
          updatedAt: new Date().toISOString()
        });
        window.CafeAPI.mutate({ action: "upsertRecipe", record: updated });
        closeModal();
        showToast("Cata guardada");
        renderCurrentView();
      });
      });
    }

    openModal("", { onMount: renderTastingSheet });
  }

  // =========================================================================
  // Modal Detalle de Receta
  // =========================================================================

  function openRecipeDetailModal(recipe) {
    const mine = isOwner(recipe);
    const coffeeMeta = state.data.coffees.find((c) => c.id === recipe.coffeeId);
    const grinderMeta = state.data.grinders.find((g) => g.id === recipe.grinderId);
    const isExt = recipe.brewMode === "externa";
    const poursText = formatPoursSummary(recipe.pours);
    const varietyText = (coffeeMeta && coffeeMeta.variety) || recipe.coffeeVariety || "";
    const originText =
      (coffeeMeta && formatOrigin(coffeeMeta.region, coffeeMeta.country)) ||
      recipe.coffeeOrigin ||
      "";
    const altText = (coffeeMeta && coffeeMeta.altitude) || recipe.coffeeAltitude || "";
    const procText = (coffeeMeta && coffeeMeta.process) || recipe.coffeeProcess || "";
    const roastText = (coffeeMeta && coffeeMeta.roastLevel) || recipe.coffeeRoast || "";
    const hasMetrics =
      recipe.coffeeGrams > 0 ||
      recipe.waterGrams > 0 ||
      recipe.clicks != null ||
      recipe.temperature != null ||
      recipe.durationSeconds != null;

    const html = `
      <div class="modal-header">
        <div class="card-method-row">
          <span class="method-badge-icon">${window.CafeIcons.getMethodIcon(recipe.method)}</span>
          <div>
            <h2 class="modal-title">${escapeHtml(recipe.coffeeName)}</h2>
            <p class="modal-subtitle">${escapeHtml(recipe.method)} · ${escapeHtml(formatDateDisplay(recipe.date))} · Por ${escapeHtml(recipe.userName)}</p>
          </div>
        </div>
        <button type="button" class="icon-btn" data-close-modal aria-label="Cerrar">
          ${window.CafeIcons.ui.close}
        </button>
      </div>

      <div class="modal-body">
        ${
          isExt && recipe.preparedBy
            ? `
          <div class="external-place-pill">
            <span class="btn-icon">${window.CafeIcons.ui.store}</span>
            <span>Preparado por ${escapeHtml(recipe.preparedBy)}${recipe.placeCity ? ` · ${escapeHtml(recipe.placeCity)}` : ""}</span>
          </div>
        `
            : ""
        }

        ${
          recipe.status === "pendiente"
            ? `<div class="pending-banner" style="margin:0;"><span>Esta preparación está pendiente de catar.</span></div>`
            : ""
        }

        ${
          hasMetrics
            ? `
          <div class="metrics-strip">
            <div class="metric-item">
              <span class="metric-label">Café</span>
              <span class="metric-value">${recipe.coffeeGrams > 0 ? `${recipe.coffeeGrams} g` : "—"}</span>
            </div>
            <div class="metric-item">
              <span class="metric-label">Agua</span>
              <span class="metric-value">${recipe.waterGrams > 0 ? `${recipe.waterGrams} ml` : "—"}</span>
            </div>
            <div class="metric-item">
              <span class="metric-label">Ratio</span>
              <span class="metric-value">${recipe.ratio > 0 ? `1:${recipe.ratio}` : "—"}</span>
            </div>
            <div class="metric-item">
              <span class="metric-label">Molienda</span>
              <span class="metric-value">${recipe.clicks != null ? `${recipe.clicks} clics` : "—"}</span>
              <span class="metric-sub">${escapeHtml(recipe.grinderName || (isExt ? "Cafetería" : "Sin molinillo"))}</span>
            </div>
            <div class="metric-item">
              <span class="metric-label">Temperatura</span>
              <span class="metric-value">${recipe.temperature != null ? `${recipe.temperature} °C` : "—"}</span>
            </div>
            <div class="metric-item">
              <span class="metric-label">Tiempo</span>
              <span class="metric-value">${recipe.durationSeconds != null ? formatDuration(recipe.durationSeconds) : "—"}</span>
            </div>
          </div>
        `
            : ""
        }

        ${poursText ? `<div class="pours-card-line"><strong>Vaciados:</strong> ${escapeHtml(poursText)}</div>` : ""}

        ${
          varietyText || originText || altText || procText || roastText || (coffeeMeta && coffeeMeta.roastDate) || grinderMeta
            ? `
          <div class="catalog-specs">
            ${varietyText ? `<span class="spec-pill">Variedad: <strong>${escapeHtml(varietyText)}</strong></span>` : ""}
            ${originText ? `<span class="spec-pill">Origen: <strong>${escapeHtml(originText)}</strong></span>` : ""}
            ${altText ? `<span class="spec-pill">Altura: <strong>${escapeHtml(altText)}</strong></span>` : ""}
            ${procText ? `<span class="spec-pill">Proceso: <strong>${escapeHtml(procText)}</strong></span>` : ""}
            ${roastText ? `<span class="spec-pill">Tueste: <strong>${escapeHtml(roastText)}</strong></span>` : ""}
            ${coffeeMeta && coffeeMeta.roastDate ? `<span class="spec-pill">Fecha de tueste: <strong>${escapeHtml(formatRoastFreshness(coffeeMeta.roastDate))}</strong></span>` : ""}
            ${grinderMeta && grinderMeta.burrType ? `<span class="spec-pill">Muelas: <strong>${escapeHtml(grinderMeta.burrType)}</strong> (${grinderMeta.minClicks}–${grinderMeta.maxClicks})</span>` : ""}
          </div>
        `
            : ""
        }

        ${
          recipe.rating > 0
            ? `
          <div class="form-block">
            <span class="form-label">Calificación</span>
            ${renderStarsHTML(recipe.rating)}
          </div>
        `
            : ""
        }

        ${
          recipe.lovedNote
            ? `
          <div class="loved-callout">
            <div class="loved-label">Qué me encantó</div>
            <p class="loved-text">${escapeHtml(recipe.lovedNote)}</p>
          </div>
        `
            : ""
        }

        ${
          (recipe.flavors && recipe.flavors.length) || (recipe.moments && recipe.moments.length)
            ? `
          <div class="tags-row">
            ${(recipe.flavors || []).map((f) => `<span class="tag-chip flavor">${escapeHtml(f)}</span>`).join("")}
            ${(recipe.moments || []).map((m) => `<span class="tag-chip moment">${escapeHtml(m)}</span>`).join("")}
          </div>
        `
            : ""
        }

        ${
          recipe.notes
            ? `
          <div class="form-block">
            <span class="form-label">Notas adicionales</span>
            <p style="margin:0; font-size:0.9rem; color:var(--text-muted);">${escapeHtml(recipe.notes)}</p>
          </div>
        `
            : ""
        }

        ${
          recipe.inspiredByUser
            ? `<div class="inspired-note">Inspirada en una receta de ${escapeHtml(recipe.inspiredByUser)}</div>`
            : ""
        }
      </div>

      <div class="modal-footer">
        ${
          mine
            ? `
          <button type="button" class="btn btn-danger-ghost btn-sm" id="detail-delete">Eliminar</button>
          <button type="button" class="btn btn-secondary btn-sm" id="detail-edit">Editar</button>
          ${
            recipe.status === "pendiente"
              ? `<button type="button" class="btn btn-primary" id="detail-taste">Catar ahora</button>`
              : `<button type="button" class="btn btn-soft" id="detail-taste">Editar cata</button>`
          }
          <button type="button" class="btn btn-primary" id="detail-repeat">Repetir y ajustar</button>
        `
            : `
          <button type="button" class="btn btn-ghost" data-close-modal>Cerrar</button>
          <button type="button" class="btn btn-primary" id="detail-try">Probar esta receta</button>
        `
        }
      </div>
    `;

    openModal(html, {
      onMount(sheet) {
        const repeatBtn = sheet.querySelector("#detail-repeat");
        if (repeatBtn) {
          repeatBtn.addEventListener("click", () => {
            closeModal();
            openBrewModal({ duplicateFrom: recipe });
          });
        }
        const editBtn = sheet.querySelector("#detail-edit");
        if (editBtn) {
          editBtn.addEventListener("click", () => {
            closeModal();
            openBrewModal({ editRecipe: recipe });
          });
        }
        const tasteBtn = sheet.querySelector("#detail-taste");
        if (tasteBtn) {
          tasteBtn.addEventListener("click", () => {
            closeModal();
            openTastingModal(recipe);
          });
        }
        const delBtn = sheet.querySelector("#detail-delete");
        if (delBtn) {
          delBtn.addEventListener("click", () => {
            if (confirm("¿Seguro que deseas eliminar esta preparación?")) {
              window.CafeAPI.mutate({ action: "deleteRecipe", id: recipe.id });
              closeModal();
              showToast("Preparación eliminada");
              renderCurrentView();
            }
          });
        }
        const tryBtn = sheet.querySelector("#detail-try");
        if (tryBtn) {
          tryBtn.addEventListener("click", () => {
            closeModal();
            openBrewModal({ tryFrom: recipe });
          });
        }
      }
    });
  }

  // =========================================================================
  // Modales de Catálogos (Café & Molinillo)
  // =========================================================================

  function openCoffeeModal(existing = null) {
    requireAuth(() => {
      const user = currentUser();
      const draft = {
        name: existing ? existing.name : "",
        variety: existing ? existing.variety || "" : "",
        region: existing ? existing.region || "" : "",
        country: existing ? existing.country || "" : "",
        altitude: existing ? existing.altitude || "" : "",
        process: existing ? existing.process || "" : "Lavado",
        roastLevel: existing ? existing.roastLevel || "Medio-Claro" : "Medio-Claro",
        roastDate: existing ? existing.roastDate || "" : "",
        bagGrams: existing && existing.bagGrams != null ? Number(existing.bagGrams) : 250,
        status: existing ? existing.status || "activo" : "activo"
      };

      function renderSheet(sheet) {
        preserveModalScroll(sheet, () => {
        sheet.innerHTML = `
          <div class="modal-header">
            <div>
              <h2 class="modal-title">${existing ? "Editar café" : "Registrar nuevo café"}</h2>
              <p class="modal-subtitle">Registra tu bolsa una sola vez para llevar el control de origen, tueste y gramos disponibles.</p>
            </div>
            <button type="button" class="icon-btn" data-close-modal aria-label="Cerrar">${window.CafeIcons.ui.close}</button>
          </div>
          <form id="coffee-form" class="modal-body">
            <div class="form-block">
              <label class="form-label" for="cf-name">Nombre del café *</label>
              <input id="cf-name" class="text-input" type="text" required maxlength="80" placeholder="Ej: Finca El Paraíso" value="${escapeHtml(draft.name)}">
            </div>

            <div class="form-block">
              <label class="form-label" for="cf-variety">Tipo / Variedad de café</label>
              <input id="cf-variety" class="text-input" type="text" maxlength="60" list="variety-datalist" placeholder="Ej: Caturra, Bourbon, Geisha, Typica u otro..." value="${escapeHtml(draft.variety)}">
              <datalist id="variety-datalist">
                ${PRESET_VARIETIES.map((v) => `<option value="${v}"></option>`).join("")}
              </datalist>
            </div>

            <div class="two-col">
              <div class="form-block">
                <label class="form-label" for="cf-region">Región</label>
                <input id="cf-region" class="text-input" type="text" maxlength="60" placeholder="Ej: Cajamarca, Villa Rica, Huila" value="${escapeHtml(draft.region)}">
              </div>
              <div class="form-block">
                <label class="form-label" for="cf-country">País</label>
                <input id="cf-country" class="text-input" type="text" maxlength="50" list="country-datalist" placeholder="Ej: Perú, Colombia, Etiopía" value="${escapeHtml(draft.country)}">
                <datalist id="country-datalist">
                  ${PRESET_COUNTRIES.map((p) => `<option value="${p}"></option>`).join("")}
                </datalist>
              </div>
            </div>

            <div class="two-col">
              <div class="form-block">
                <label class="form-label" for="cf-bag-grams">Gramos de la bolsa</label>
                <input id="cf-bag-grams" class="text-input tabular" type="number" min="10" max="10000" step="1" placeholder="250" value="${draft.bagGrams != null ? draft.bagGrams : ""}">
                <div class="ratio-quick-row">
                  ${QUICK_BAG_GRAMS.map(
                    (g) => `<button type="button" class="mini-pill ${Number(draft.bagGrams) === g ? "active" : ""}" data-quick-bag="${g}">${g === 1000 ? "1 kg" : `${g} g`}</button>`
                  ).join("")}
                </div>
              </div>
              <div class="form-block">
                <label class="form-label" for="cf-roast-date">Fecha de tueste</label>
                <input id="cf-roast-date" class="text-input tabular" type="date" value="${escapeHtml(draft.roastDate)}">
                <span class="form-hint">Te ayuda a saber la frescura del grano.</span>
              </div>
            </div>

            <div class="two-col">
              <div class="form-block">
                <label class="form-label" for="cf-altitude">Altura</label>
                <input id="cf-altitude" class="text-input" type="text" maxlength="35" placeholder="Ej: 1850 msnm" value="${escapeHtml(draft.altitude)}">
              </div>
              <div class="form-block">
                <label class="form-label" for="cf-process">Proceso</label>
                <input id="cf-process" class="text-input" type="text" maxlength="40" list="process-datalist" placeholder="Lavado, Natural, Honey..." value="${escapeHtml(draft.process)}">
                <datalist id="process-datalist">
                  ${PRESET_PROCESSES.map((p) => `<option value="${p}"></option>`).join("")}
                </datalist>
              </div>
            </div>

            <div class="form-block">
              <span class="form-label">Nivel de tueste</span>
              <div class="chip-list">
                ${PRESET_ROASTS.map(
                  (r) => `
                  <button type="button" class="choice-chip ${draft.roastLevel === r ? "selected" : ""}" data-pick-roast="${r}">${r}</button>
                `
                ).join("")}
              </div>
            </div>

            <div class="form-block">
              <span class="form-label">Estado de la bolsa</span>
              <div class="segmented-tabs">
                <button type="button" class="segmented-tab ${draft.status === "activo" ? "active" : ""}" data-pick-status="activo">Activo (en casa)</button>
                <button type="button" class="segmented-tab ${draft.status === "terminado" ? "active" : ""}" data-pick-status="terminado">Terminado</button>
              </div>
            </div>
          </form>
          <div class="modal-footer">
            <button type="button" class="btn btn-ghost" data-close-modal>Cancelar</button>
            <button type="submit" form="coffee-form" class="btn btn-primary">Guardar café</button>
          </div>
        `;

        sheet.querySelectorAll("[data-close-modal]").forEach((b) => b.addEventListener("click", closeModal));

        const syncFields = () => {
          draft.name = sheet.querySelector("#cf-name").value;
          draft.variety = sheet.querySelector("#cf-variety").value;
          draft.region = sheet.querySelector("#cf-region").value;
          draft.country = sheet.querySelector("#cf-country").value;
          draft.altitude = sheet.querySelector("#cf-altitude").value;
          draft.process = sheet.querySelector("#cf-process").value;
          draft.roastDate = sheet.querySelector("#cf-roast-date").value || "";
          const rawBag = sheet.querySelector("#cf-bag-grams").value.trim();
          draft.bagGrams = rawBag !== "" && Number(rawBag) > 0 ? Number(rawBag) : null;
        };

        sheet.querySelectorAll("[data-quick-bag]").forEach((btn) => {
          btn.addEventListener("click", () => {
            syncFields();
            draft.bagGrams = Number(btn.getAttribute("data-quick-bag"));
            renderSheet(sheet);
          });
        });

        sheet.querySelectorAll("[data-pick-roast]").forEach((btn) => {
          btn.addEventListener("click", () => {
            syncFields();
            draft.roastLevel = btn.getAttribute("data-pick-roast");
            renderSheet(sheet);
          });
        });

        sheet.querySelectorAll("[data-pick-status]").forEach((btn) => {
          btn.addEventListener("click", () => {
            syncFields();
            draft.status = btn.getAttribute("data-pick-status");
            renderSheet(sheet);
          });
        });

        sheet.querySelector("#coffee-form").addEventListener("submit", (e) => {
          e.preventDefault();
          syncFields();
          const cleanName = draft.name.trim();
          if (!cleanName) return;
          const now = new Date().toISOString();
          const record = {
            id: existing ? existing.id : window.CafeAPI.generateId("cof"),
            userId: user.id,
            userName: user.name,
            name: cleanName,
            variety: draft.variety.trim(),
            region: draft.region.trim(),
            country: draft.country.trim(),
            altitude: draft.altitude.trim(),
            process: draft.process.trim(),
            roastLevel: draft.roastLevel,
            roastDate: draft.roastDate,
            bagGrams: draft.bagGrams,
            status: draft.status,
            createdAt: existing ? existing.createdAt : now,
            updatedAt: now
          };
          window.CafeAPI.mutate({ action: "upsertCoffee", record });
          closeModal();
          showToast(existing ? "Café actualizado" : "Café registrado");
          renderCurrentView();
        });
        });
      }

      openModal("", { narrow: true, onMount: renderSheet });
    }, "Ingresa con tu nombre y PIN para gestionar tus cafés.");
  }

  function openGrinderModal(existing = null) {
    requireAuth(() => {
      const user = currentUser();
      const draft = {
        name: existing ? existing.name : "",
        burrType: existing ? existing.burrType || "Cerámica" : "Cerámica",
        minClicks: existing ? Number(existing.minClicks) : 0,
        maxClicks: existing ? Number(existing.maxClicks) : 50
      };

      const html = `
        <div class="modal-header">
          <div>
            <h2 class="modal-title">${existing ? "Editar molinillo" : "Registrar molinillo"}</h2>
            <p class="modal-subtitle">Define su rango exacto de clics para el deslizador rápido.</p>
          </div>
          <button type="button" class="icon-btn" data-close-modal aria-label="Cerrar">${window.CafeIcons.ui.close}</button>
        </div>
        <form id="grinder-form" class="modal-body">
          <div class="form-block">
            <label class="form-label" for="gr-name">Nombre del molinillo *</label>
            <input id="gr-name" class="text-input" type="text" required maxlength="60" placeholder="Ej: Timemore C3, Comandante C40, Hario Skerton" value="${escapeHtml(draft.name)}">
          </div>

          <div class="form-block">
            <label class="form-label" for="gr-burr">Tipo de muelas</label>
            <input id="gr-burr" class="text-input" type="text" maxlength="40" list="burr-datalist" placeholder="Ej: Cerámica, Acero cónico, Acero plano" value="${escapeHtml(draft.burrType)}">
            <datalist id="burr-datalist">
              ${PRESET_BURRS.map((b) => `<option value="${b}"></option>`).join("")}
            </datalist>
          </div>

          <div class="two-col">
            <div class="form-block">
              <label class="form-label" for="gr-min">Clic mínimo *</label>
              <input id="gr-min" class="text-input tabular" type="number" required min="0" max="500" value="${draft.minClicks}">
            </div>
            <div class="form-block">
              <label class="form-label" for="gr-max">Clic máximo *</label>
              <input id="gr-max" class="text-input tabular" type="number" required min="1" max="500" value="${draft.maxClicks}">
            </div>
          </div>
          <span class="form-hint">Ejemplo: de 0 a 50 clics. Al preparar café podrás deslizar exactamente en ese rango.</span>
        </form>
        <div class="modal-footer">
          <button type="button" class="btn btn-ghost" data-close-modal>Cancelar</button>
          <button type="submit" form="grinder-form" class="btn btn-primary">Guardar molinillo</button>
        </div>
      `;

      openModal(html, {
        narrow: true,
        onMount(sheet) {
          sheet.querySelector("#grinder-form").addEventListener("submit", (e) => {
            e.preventDefault();
            const name = sheet.querySelector("#gr-name").value.trim();
            const burrType = sheet.querySelector("#gr-burr").value.trim() || "Cerámica";
            const minClicks = Number(sheet.querySelector("#gr-min").value);
            const maxClicks = Number(sheet.querySelector("#gr-max").value);

            if (!name) return;
            if (isNaN(minClicks) || isNaN(maxClicks) || maxClicks <= minClicks) {
              showToast("El clic máximo debe ser mayor al mínimo");
              return;
            }

            const now = new Date().toISOString();
            const record = {
              id: existing ? existing.id : window.CafeAPI.generateId("grn"),
              userId: user.id,
              userName: user.name,
              name,
              burrType,
              minClicks,
              maxClicks,
              createdAt: existing ? existing.createdAt : now,
              updatedAt: now
            };
            window.CafeAPI.mutate({ action: "upsertGrinder", record });
            closeModal();
            showToast(existing ? "Molinillo actualizado" : "Molinillo registrado");
            renderCurrentView();
          });
        }
      });
    }, "Ingresa con tu nombre y PIN para gestionar tus molinillos.");
  }

  // =========================================================================
  // Renderizadores de Vistas
  // =========================================================================

  function renderStarsHTML(rating) {
    const r = Math.min(5, Math.max(0, Math.round(Number(rating) || 0)));
    return `
      <div class="stars-row" aria-label="${r} de 5 estrellas">
        ${[1, 2, 3, 4, 5]
          .map(
            (i) =>
              `<span class="star-item ${i <= r ? "filled" : ""}">${
                i <= r ? window.CafeIcons.ui.starFilled : window.CafeIcons.ui.star
              }</span>`
          )
          .join("")}
      </div>
    `;
  }

  function renderRecipeCardHTML(r) {
    const mine = isOwner(r);
    const isPending = r.status === "pendiente";
    const isExt = r.brewMode === "externa";
    const poursText = formatPoursSummary(r.pours);
    const hasMetrics =
      r.coffeeGrams > 0 ||
      r.waterGrams > 0 ||
      r.clicks != null ||
      r.temperature != null ||
      r.durationSeconds != null;

    return `
      <article class="recipe-card ${isPending ? "is-pending" : ""}" data-recipe-id="${escapeHtml(r.id)}">
        <div class="card-header">
          <div class="card-method-row">
            <span class="method-badge-icon" title="${escapeHtml(r.method)}">${window.CafeIcons.getMethodIcon(r.method)}</span>
            <div class="card-title-group">
              <div class="card-coffee-name" data-open-detail="${escapeHtml(r.id)}">${escapeHtml(r.coffeeName || "Café")}</div>
              <div class="card-meta-line">
                <span>${escapeHtml(r.method)}</span>
                <span class="meta-dot">·</span>
                <span>${escapeHtml(formatDateDisplay(r.date))}</span>
                <span class="meta-dot">·</span>
                <span class="author-inline">
                  <span class="author-avatar-xs">${renderAvatarInner(getUserAvatar(r.userId), r.userName)}</span>
                  <span class="author-chip">${escapeHtml(r.userName || "Barista")}</span>
                </span>
              </div>
            </div>
          </div>

          <div class="card-top-right">
            ${isPending ? `<span class="status-pill pending">Pendiente de catar</span>` : ""}
            ${
              mine
                ? `
              <button type="button" class="icon-btn ${r.isFavorite ? "fav-active" : ""}" data-toggle-fav="${escapeHtml(r.id)}" aria-label="Favorita" title="${r.isFavorite ? "Quitar de favoritas" : "Marcar como favorita"}">
                ${r.isFavorite ? window.CafeIcons.ui.heartFilled : window.CafeIcons.ui.heart}
              </button>
            `
                : r.isFavorite
                ? `<span class="icon-btn fav-active" title="Receta favorita de ${escapeHtml(r.userName)}" aria-label="Favorita">${window.CafeIcons.ui.heartFilled}</span>`
                : ""
            }
          </div>
        </div>

        ${
          isExt && r.preparedBy
            ? `
          <div class="external-place-pill">
            <span class="btn-icon">${window.CafeIcons.ui.store}</span>
            <span>En ${escapeHtml(r.preparedBy)}${r.placeCity ? ` · ${escapeHtml(r.placeCity)}` : ""}</span>
          </div>
        `
            : ""
        }

        ${
          isExt && (r.coffeeVariety || r.coffeeOrigin || r.coffeeAltitude || r.coffeeRoast || r.coffeeProcess)
            ? `
          <div class="catalog-specs">
            ${r.coffeeVariety ? `<span class="spec-pill">Variedad: <strong>${escapeHtml(r.coffeeVariety)}</strong></span>` : ""}
            ${r.coffeeOrigin ? `<span class="spec-pill">Origen: <strong>${escapeHtml(r.coffeeOrigin)}</strong></span>` : ""}
            ${r.coffeeAltitude ? `<span class="spec-pill">Altura: <strong>${escapeHtml(r.coffeeAltitude)}</strong></span>` : ""}
            ${r.coffeeRoast ? `<span class="spec-pill">Tueste: <strong>${escapeHtml(r.coffeeRoast)}</strong></span>` : ""}
            ${r.coffeeProcess ? `<span class="spec-pill">Proceso: <strong>${escapeHtml(r.coffeeProcess)}</strong></span>` : ""}
          </div>
        `
            : ""
        }

        ${
          hasMetrics
            ? `
          <div class="metrics-strip">
            <div class="metric-item">
              <span class="metric-label">Dosis / Agua</span>
              <span class="metric-value">${r.coffeeGrams > 0 ? `${r.coffeeGrams}g` : "—"} → ${r.waterGrams > 0 ? `${r.waterGrams}ml` : "—"}</span>
              <span class="metric-sub">${r.ratio > 0 ? `Ratio 1:${r.ratio}` : isExt ? "Cafetería" : "Sin ratio"}</span>
            </div>
            <div class="metric-item">
              <span class="metric-label">Molienda</span>
              <span class="metric-value">${r.clicks != null ? `${r.clicks} clics` : "—"}</span>
              <span class="metric-sub">${escapeHtml(r.grinderName || (isExt ? "Cafetería" : "Sin especificar"))}</span>
            </div>
            <div class="metric-item">
              <span class="metric-label">Temp / Tiempo</span>
              <span class="metric-value">${r.temperature != null ? `${r.temperature}°C` : "—"}</span>
              <span class="metric-sub">${r.durationSeconds != null ? formatDuration(r.durationSeconds) : "Sin tiempo"}</span>
            </div>
          </div>
        `
            : ""
        }

        ${poursText ? `<div class="pours-card-line">${escapeHtml(poursText)}</div>` : ""}

        ${
          !isPending
            ? `
          ${r.rating > 0 ? renderStarsHTML(r.rating) : ""}
          ${
            r.lovedNote
              ? `
            <div class="loved-callout">
              <div class="loved-label">Qué me encantó</div>
              <p class="loved-text">${escapeHtml(r.lovedNote)}</p>
            </div>
          `
              : ""
          }
          ${
            (r.flavors && r.flavors.length) || (r.moments && r.moments.length)
              ? `
            <div class="tags-row">
              ${(r.flavors || []).map((f) => `<span class="tag-chip flavor">${escapeHtml(f)}</span>`).join("")}
              ${(r.moments || []).map((m) => `<span class="tag-chip moment">${escapeHtml(m)}</span>`).join("")}
            </div>
          `
              : ""
          }
        `
            : r.moments && r.moments.length
            ? `
          <div class="tags-row">
            ${r.moments.map((m) => `<span class="tag-chip moment">${escapeHtml(m)}</span>`).join("")}
          </div>
        `
            : ""
        }

        ${r.inspiredByUser ? `<div class="inspired-note">Inspirada en receta de ${escapeHtml(r.inspiredByUser)}</div>` : ""}

        <div class="card-actions">
          <div class="card-actions-left">
            ${
              mine
                ? `
              ${
                isPending
                  ? `<button type="button" class="btn btn-sm btn-primary" data-taste-recipe="${escapeHtml(r.id)}">Catar ahora</button>`
                  : ""
              }
              <button type="button" class="btn btn-sm btn-soft" data-repeat-recipe="${escapeHtml(r.id)}">
                <span class="btn-icon">${window.CafeIcons.ui.repeat}</span>
                <span>Repetir y ajustar</span>
              </button>
            `
                : `
              <button type="button" class="btn btn-sm btn-primary" data-try-recipe="${escapeHtml(r.id)}">
                <span class="btn-icon">${window.CafeIcons.ui.copy}</span>
                <span>Probar esta receta</span>
              </button>
            `
            }
          </div>

          <div class="card-actions-right">
            ${
              mine
                ? `
              ${
                !isPending
                  ? `<button type="button" class="icon-btn" data-taste-recipe="${escapeHtml(r.id)}" title="Editar cata" aria-label="Editar cata">${window.CafeIcons.ui.sparkles}</button>`
                  : ""
              }
              <button type="button" class="icon-btn" data-edit-recipe="${escapeHtml(r.id)}" title="Editar preparación" aria-label="Editar">${window.CafeIcons.ui.edit}</button>
              <button type="button" class="icon-btn" data-delete-recipe="${escapeHtml(r.id)}" title="Eliminar" aria-label="Eliminar">${window.CafeIcons.ui.trash}</button>
            `
                : `
              <button type="button" class="btn btn-sm btn-ghost" data-open-detail="${escapeHtml(r.id)}">Ver detalle</button>
            `
            }
          </div>
        </div>
      </article>
    `;
  }

  function getFilteredRecipes() {
    const u = currentUser();
    return state.data.recipes
      .filter((r) => {
        // Filtro usuario
        if (state.filters.user === "mine") {
          if (!u || r.userId !== u.id) return false;
        } else if (state.filters.user !== "all") {
          if (r.userId !== state.filters.user) return false;
        }
        // Filtro café
        if (state.filters.coffee !== "all") {
          const matchById = r.coffeeId && r.coffeeId === state.filters.coffee;
          const matchByName =
            r.coffeeName &&
            r.coffeeName.toLowerCase() === state.filters.coffee.toLowerCase();
          if (!matchById && !matchByName) return false;
        }
        // Filtro método
        if (state.filters.method !== "all") {
          if (String(r.method || "").toLowerCase() !== state.filters.method.toLowerCase()) {
            return false;
          }
        }
        // Filtro momento
        if (state.filters.moment !== "all") {
          const moments = Array.isArray(r.moments) ? r.moments : [];
          if (!moments.some((m) => m.toLowerCase() === state.filters.moment.toLowerCase())) {
            return false;
          }
        }
        // Solo favoritas
        if (state.filters.onlyFavorites && !r.isFavorite) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        const dA = `${a.date || ""}T${a.createdAt || ""}`;
        const dB = `${b.date || ""}T${b.createdAt || ""}`;
        return dB.localeCompare(dA);
      });
  }

  function renderRecipesView(container) {
    const u = currentUser();
    const myPending = u
      ? state.data.recipes
          .filter((r) => r.userId === u.id && r.status === "pendiente")
          .sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")))
      : [];

    const allMethods = getAllMethods();
    const allMoments = getAllMoments();
    const coffeeNamesInRecipes = uniqueCaseInsensitive(
      state.data.recipes.map((r) => r.coffeeName).filter(Boolean)
    ).sort((a, b) => a.localeCompare(b, "es"));

    const usersList = state.data.users.slice().sort((a, b) => a.name.localeCompare(b.name, "es"));
    const filtered = getFilteredRecipes();

    const hasActiveFilters =
      state.filters.user !== "all" ||
      state.filters.coffee !== "all" ||
      state.filters.method !== "all" ||
      state.filters.moment !== "all" ||
      state.filters.onlyFavorites;

    const showInstallBanner = !isStandaloneApp() && !state.installDismissed;

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Coffee Lab</h1>
          <p class="page-subtitle">Explora, repite y afina cada extracción.</p>
        </div>
      </div>

      ${
        showInstallBanner
          ? `
        <section class="install-banner" aria-label="Instalar FabLy Café">
          <div class="install-banner-left">
            <span class="install-banner-logo"><img src="./LogoFabLy.jpg" alt="FabLy Café"></span>
            <div>
              <div class="install-banner-title">Instala FabLy Café</div>
              <div class="install-banner-sub">Entra directo desde tu inicio.</div>
            </div>
          </div>
          <div class="install-banner-actions">
            <button type="button" class="btn btn-sm btn-primary" id="btn-banner-install">
              ${state.deferredInstallPrompt ? "Instalar" : "Ver pasos"}
            </button>
            <button type="button" class="icon-btn" id="btn-banner-dismiss" aria-label="Ocultar aviso">
              ${window.CafeIcons.ui.close}
            </button>
          </div>
        </section>
      `
          : ""
      }

      ${
        myPending.length > 0
          ? `
        <section class="pending-banner" aria-label="Preparaciones pendientes de catar">
          <div class="pending-banner-info">
            <span class="pending-dot" aria-hidden="true"></span>
            <div>
              <div class="pending-title">
                Tienes ${myPending.length} ${myPending.length === 1 ? "preparación pendiente" : "preparaciones pendientes"} de catar
              </div>
              <div class="pending-sub">
                ${escapeHtml(myPending[0].coffeeName)} (${escapeHtml(myPending[0].method)})${
                  myPending.length > 1 ? ` y ${myPending.length - 1} más` : ""
                }
              </div>
            </div>
          </div>
          <div class="pending-actions">
            ${myPending
              .slice(0, 2)
              .map(
                (p) => `
              <button type="button" class="btn btn-sm btn-primary" data-taste-recipe="${escapeHtml(p.id)}">
                Catar ${escapeHtml(p.coffeeName.slice(0, 18))}
              </button>
            `
              )
              .join("")}
          </div>
        </section>
      `
          : ""
      }

      <section class="filters-panel" aria-label="Filtros de Coffee Lab">
        <div class="filters-top-row">
          <button type="button" class="filter-toggle-pill ${state.filters.user === "all" ? "active" : ""}" data-quick-user="all">Todas</button>
          ${
            u
              ? `<button type="button" class="filter-toggle-pill ${state.filters.user === "mine" ? "active" : ""}" data-quick-user="mine">Solo las mías</button>`
              : ""
          }
          <button type="button" class="filter-toggle-pill fav ${state.filters.onlyFavorites ? "active" : ""}" id="filter-fav-toggle">
            <span class="btn-icon">${state.filters.onlyFavorites ? window.CafeIcons.ui.heartFilled : window.CafeIcons.ui.heart}</span>
            <span>Solo favoritas</span>
          </button>
        </div>

        <div class="filter-grid">
          <div class="filter-field">
            <label class="filter-label" for="f-coffee">Café</label>
            <select id="f-coffee" class="select-input">
              <option value="all">Todos</option>
              ${coffeeNamesInRecipes
                .map(
                  (name) =>
                    `<option value="${escapeHtml(name)}" ${state.filters.coffee === name ? "selected" : ""}>${escapeHtml(name)}</option>`
                )
                .join("")}
            </select>
          </div>

          <div class="filter-field">
            <label class="filter-label" for="f-method">Método</label>
            <select id="f-method" class="select-input">
              <option value="all">Todos</option>
              ${allMethods
                .map(
                  (m) =>
                    `<option value="${escapeHtml(m)}" ${state.filters.method === m ? "selected" : ""}>${escapeHtml(m)}</option>`
                )
                .join("")}
            </select>
          </div>

          <div class="filter-field">
            <label class="filter-label" for="f-moment">Momento</label>
            <select id="f-moment" class="select-input">
              <option value="all">Todos</option>
              ${allMoments
                .map(
                  (m) =>
                    `<option value="${escapeHtml(m)}" ${state.filters.moment === m ? "selected" : ""}>${escapeHtml(m)}</option>`
                )
                .join("")}
            </select>
          </div>

          <div class="filter-field">
            <label class="filter-label" for="f-user">Usuario</label>
            <select id="f-user" class="select-input">
              <option value="all" ${state.filters.user === "all" ? "selected" : ""}>Todos</option>
              ${u ? `<option value="mine" ${state.filters.user === "mine" ? "selected" : ""}>Solo las mías (${escapeHtml(u.name)})</option>` : ""}
              ${usersList
                .map(
                  (usr) =>
                    `<option value="${escapeHtml(usr.id)}" ${state.filters.user === usr.id ? "selected" : ""}>${escapeHtml(usr.name)}</option>`
                )
                .join("")}
            </select>
          </div>
        </div>

        <div class="filters-footer">
          <span>${filtered.length} ${filtered.length === 1 ? "receta encontrada" : "recetas encontradas"}</span>
          ${
            hasActiveFilters
              ? `<button type="button" id="btn-clear-filters" class="inline-link-btn">Limpiar filtros</button>`
              : ""
          }
        </div>
      </section>

      ${
        filtered.length > 0
          ? `<section class="cards-grid">${filtered.map(renderRecipeCardHTML).join("")}</section>`
          : `
        <section class="empty-state">
          <div class="empty-icon">${window.CafeIcons.getMethodIcon("Chemex")}</div>
          <h2 class="empty-title">${hasActiveFilters ? "No hay recetas con esos filtros" : "Aún no hay preparaciones registradas"}</h2>
          <p class="empty-desc">
            ${
              hasActiveFilters
                ? "Prueba combinando otros filtros o limpia la búsqueda para ver todas las recetas."
                : "Registra tu primera taza con un toque: elige tu método, café, clics y cronómetro."
            }
          </p>
          ${
            hasActiveFilters
              ? `<button type="button" class="btn btn-secondary" id="empty-clear-filters">Ver todas las recetas</button>`
              : `<button type="button" class="btn btn-primary" id="empty-new-brew">+ Nueva preparación</button>`
          }
        </section>
      `
      }
    `;

    // Banner instalar PWA
    const installBtn = container.querySelector("#btn-banner-install");
    if (installBtn) {
      installBtn.addEventListener("click", triggerInstallApp);
    }
    const dismissBtn = container.querySelector("#btn-banner-dismiss");
    if (dismissBtn) {
      dismissBtn.addEventListener("click", () => {
        state.installDismissed = true;
        try {
          sessionStorage.setItem("fably_install_dismissed", "1");
        } catch (_) {}
        renderRecipesView(container);
      });
    }

    // Bind filter events
    container.querySelectorAll("[data-quick-user]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.filters.user = btn.getAttribute("data-quick-user");
        renderRecipesView(container);
      });
    });

    const favToggle = container.querySelector("#filter-fav-toggle");
    if (favToggle) {
      favToggle.addEventListener("click", () => {
        state.filters.onlyFavorites = !state.filters.onlyFavorites;
        renderRecipesView(container);
      });
    }

    container.querySelector("#f-coffee").addEventListener("change", (e) => {
      state.filters.coffee = e.target.value;
      renderRecipesView(container);
    });
    container.querySelector("#f-method").addEventListener("change", (e) => {
      state.filters.method = e.target.value;
      renderRecipesView(container);
    });
    container.querySelector("#f-moment").addEventListener("change", (e) => {
      state.filters.moment = e.target.value;
      renderRecipesView(container);
    });
    container.querySelector("#f-user").addEventListener("change", (e) => {
      state.filters.user = e.target.value;
      renderRecipesView(container);
    });

    const clearFilters = () => {
      state.filters = { user: "all", coffee: "all", method: "all", moment: "all", onlyFavorites: false };
      renderRecipesView(container);
    };
    const clearBtn = container.querySelector("#btn-clear-filters");
    if (clearBtn) clearBtn.addEventListener("click", clearFilters);
    const emptyClear = container.querySelector("#empty-clear-filters");
    if (emptyClear) emptyClear.addEventListener("click", clearFilters);

    const emptyNew = container.querySelector("#empty-new-brew");
    if (emptyNew) emptyNew.addEventListener("click", () => openBrewModal());

    // Bind recipe card actions
    const findRecipe = (id) => state.data.recipes.find((x) => x.id === id);

    container.querySelectorAll("[data-open-detail]").forEach((el) => {
      el.addEventListener("click", () => {
        const r = findRecipe(el.getAttribute("data-open-detail"));
        if (r) openRecipeDetailModal(r);
      });
    });

    container.querySelectorAll("[data-taste-recipe]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const r = findRecipe(btn.getAttribute("data-taste-recipe"));
        if (r) openTastingModal(r);
      });
    });

    container.querySelectorAll("[data-repeat-recipe]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const r = findRecipe(btn.getAttribute("data-repeat-recipe"));
        if (r) openBrewModal({ duplicateFrom: r });
      });
    });

    container.querySelectorAll("[data-try-recipe]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const r = findRecipe(btn.getAttribute("data-try-recipe"));
        if (r) openBrewModal({ tryFrom: r });
      });
    });

    container.querySelectorAll("[data-edit-recipe]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const r = findRecipe(btn.getAttribute("data-edit-recipe"));
        if (r) openBrewModal({ editRecipe: r });
      });
    });

    container.querySelectorAll("[data-delete-recipe]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const r = findRecipe(btn.getAttribute("data-delete-recipe"));
        if (r && confirm(`¿Eliminar la preparación de "${r.coffeeName}"?`)) {
          window.CafeAPI.mutate({ action: "deleteRecipe", id: r.id });
          showToast("Preparación eliminada");
          renderRecipesView(container);
        }
      });
    });

    container.querySelectorAll("[data-toggle-fav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const r = findRecipe(btn.getAttribute("data-toggle-fav"));
        if (!r || !isOwner(r)) return;
        const updated = Object.assign({}, r, {
          isFavorite: !r.isFavorite,
          updatedAt: new Date().toISOString()
        });
        window.CafeAPI.mutate({ action: "upsertRecipe", record: updated });
        showToast(updated.isFavorite ? "Añadida a favoritas" : "Quitada de favoritas");
        renderRecipesView(container);
      });
    });
  }

  function renderCoffeesView(container) {
    const u = currentUser();
    const scope = u ? state.catalogScope.coffees : "all";
    const list = state.data.coffees.filter((c) => (scope === "mine" && u ? c.userId === u.id : true));
    const active = list.filter((c) => c.status !== "terminado");
    const finished = list.filter((c) => c.status === "terminado");

    function renderCoffeeCard(c) {
      const mine = isOwner(c);
      const isFin = c.status === "terminado";
      const stock = getCoffeeStock(c);

      const stockBlock =
        stock && stock.hasBagWeight
          ? `
        <div class="bag-stock-box">
          <div class="bag-stock-top">
            <span class="bag-stock-remaining">Quedan ${stock.remainingGrams} g de ${stock.totalGrams} g</span>
            <span class="bag-stock-consumed">Consumido: ${stock.consumedGrams} g</span>
          </div>
          <div class="bag-stock-track" aria-hidden="true">
            <div class="bag-stock-fill ${stock.level === "empty" ? "empty" : stock.level === "low" ? "low" : ""}" style="width:${stock.percentRemaining}%;"></div>
          </div>
          <div class="bag-stock-foot">
            <span>${stock.remainingGrams > 0 ? `≈ ${stock.approxCups} ${stock.approxCups === 1 ? "taza restante" : "tazas restantes"}` : "Sin gramos disponibles"} (${stock.percentRemaining}%)</span>
            ${
              !isFin && stock.level === "low"
                ? `<span class="stock-alert-badge low">Queda poco · reponer</span>`
                : !isFin && stock.level === "empty"
                ? `<span class="stock-alert-badge empty">Bolsa agotada</span>`
                : ""
            }
          </div>
        </div>
      `
          : stock && stock.consumedGrams > 0
          ? `
        <div class="bag-stock-box">
          <div class="bag-stock-top">
            <span class="bag-stock-remaining">Consumido: ${stock.consumedGrams} g (${stock.brewsCount} ${stock.brewsCount === 1 ? "taza" : "tazas"})</span>
            <span class="bag-stock-consumed">Edita para añadir peso de bolsa</span>
          </div>
        </div>
      `
          : "";

      return `
        <article class="catalog-card ${isFin ? "is-finished" : ""}">
          <div class="card-header">
            <div>
              <h3 class="card-coffee-name" style="cursor:default;">${escapeHtml(c.name)}</h3>
              <div class="card-meta-line">
                <span>Por ${escapeHtml(c.userName || "Barista")}</span>
              </div>
            </div>
            <span class="status-pill ${isFin ? "finished-coffee" : "active-coffee"}">
              ${isFin ? "Terminado" : "Activo"}
            </span>
          </div>

          ${stockBlock}

          <div class="catalog-specs">
            ${c.variety ? `<span class="spec-pill">Variedad: <strong>${escapeHtml(c.variety)}</strong></span>` : ""}
            ${formatOrigin(c.region, c.country) ? `<span class="spec-pill">Origen: <strong>${escapeHtml(formatOrigin(c.region, c.country))}</strong></span>` : ""}
            ${c.roastDate ? `<span class="spec-pill">Tueste: <strong>${escapeHtml(formatRoastFreshness(c.roastDate))}</strong></span>` : ""}
            ${c.altitude ? `<span class="spec-pill">Altura: <strong>${escapeHtml(c.altitude)}</strong></span>` : ""}
            ${c.process ? `<span class="spec-pill">Proceso: <strong>${escapeHtml(c.process)}</strong></span>` : ""}
            ${c.roastLevel ? `<span class="spec-pill">Nivel: <strong>${escapeHtml(c.roastLevel)}</strong></span>` : ""}
          </div>

          ${
            mine
              ? `
            <div class="card-actions">
              <button type="button" class="btn btn-sm btn-secondary" data-toggle-coffee-status="${escapeHtml(c.id)}">
                ${isFin ? "Marcar activo" : "Marcar terminado"}
              </button>
              <div class="card-actions-right">
                <button type="button" class="icon-btn" data-edit-coffee="${escapeHtml(c.id)}" aria-label="Editar café">${window.CafeIcons.ui.edit}</button>
                <button type="button" class="icon-btn" data-delete-coffee="${escapeHtml(c.id)}" aria-label="Eliminar café">${window.CafeIcons.ui.trash}</button>
              </div>
            </div>
          `
              : ""
          }
        </article>
      `;
    }

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Catálogo de cafés</h1>
          <p class="page-subtitle">Lleva el control de tueste y gramos disponibles de cada bolsa; las activas aparecen primero.</p>
        </div>
        <button type="button" id="btn-add-coffee" class="btn btn-primary">
          <span class="btn-icon">${window.CafeIcons.ui.plus}</span>
          <span>Nuevo café</span>
        </button>
      </div>

      ${
        u
          ? `
        <div class="filters-top-row" style="margin-bottom:1rem;">
          <button type="button" class="filter-toggle-pill ${scope === "mine" ? "active" : ""}" data-coffee-scope="mine">Mis cafés</button>
          <button type="button" class="filter-toggle-pill ${scope === "all" ? "active" : ""}" data-coffee-scope="all">Todos (${state.data.coffees.length})</button>
        </div>
      `
          : ""
      }

      ${
        list.length === 0
          ? `
        <section class="empty-state">
          <div class="empty-icon">${window.CafeIcons.ui.bean}</div>
          <h2 class="empty-title">Sin cafés registrados</h2>
          <p class="empty-desc">Registra tus bolsas una sola vez con su altura, proceso y tueste.</p>
          <button type="button" id="empty-add-coffee" class="btn btn-primary">+ Registrar mi primer café</button>
        </section>
      `
          : `
        ${
          active.length > 0
            ? `
          <div class="section-heading">En casa · Activos (${active.length})</div>
          <section class="cards-grid">${active.map(renderCoffeeCard).join("")}</section>
        `
            : ""
        }
        ${
          finished.length > 0
            ? `
          <div class="section-heading">Terminados (${finished.length})</div>
          <section class="cards-grid">${finished.map(renderCoffeeCard).join("")}</section>
        `
            : ""
        }
      `
      }
    `;

    container.querySelector("#btn-add-coffee").addEventListener("click", () => openCoffeeModal());
    const emptyBtn = container.querySelector("#empty-add-coffee");
    if (emptyBtn) emptyBtn.addEventListener("click", () => openCoffeeModal());

    container.querySelectorAll("[data-coffee-scope]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.catalogScope.coffees = btn.getAttribute("data-coffee-scope");
        renderCoffeesView(container);
      });
    });

    const findCoffee = (id) => state.data.coffees.find((c) => c.id === id);

    container.querySelectorAll("[data-toggle-coffee-status]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const c = findCoffee(btn.getAttribute("data-toggle-coffee-status"));
        if (!c || !isOwner(c)) return;
        const nextStatus = c.status === "terminado" ? "activo" : "terminado";
        window.CafeAPI.mutate({
          action: "upsertCoffee",
          record: Object.assign({}, c, { status: nextStatus, updatedAt: new Date().toISOString() })
        });
        showToast(nextStatus === "activo" ? "Café marcado como activo" : "Café marcado como terminado");
        renderCoffeesView(container);
      });
    });

    container.querySelectorAll("[data-edit-coffee]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const c = findCoffee(btn.getAttribute("data-edit-coffee"));
        if (c) openCoffeeModal(c);
      });
    });

    container.querySelectorAll("[data-delete-coffee]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const c = findCoffee(btn.getAttribute("data-delete-coffee"));
        if (c && confirm(`¿Eliminar el café "${c.name}"? Tus recetas anteriores conservarán el nombre.`)) {
          window.CafeAPI.mutate({ action: "deleteCoffee", id: c.id });
          showToast("Café eliminado");
          renderCoffeesView(container);
        }
      });
    });
  }

  function renderGrindersView(container) {
    const u = currentUser();
    const scope = u ? state.catalogScope.grinders : "all";
    const list = state.data.grinders.filter((g) => (scope === "mine" && u ? g.userId === u.id : true));

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Catálogo de molinillos</h1>
          <p class="page-subtitle">Define muelas y rango de clics para ajustar tu molienda en segundos.</p>
        </div>
        <button type="button" id="btn-add-grinder" class="btn btn-primary">
          <span class="btn-icon">${window.CafeIcons.ui.plus}</span>
          <span>Nuevo molinillo</span>
        </button>
      </div>

      ${
        u
          ? `
        <div class="filters-top-row" style="margin-bottom:1rem;">
          <button type="button" class="filter-toggle-pill ${scope === "mine" ? "active" : ""}" data-grinder-scope="mine">Mis molinillos</button>
          <button type="button" class="filter-toggle-pill ${scope === "all" ? "active" : ""}" data-grinder-scope="all">Todos (${state.data.grinders.length})</button>
        </div>
      `
          : ""
      }

      ${
        list.length === 0
          ? `
        <section class="empty-state">
          <div class="empty-icon">${window.CafeIcons.ui.grinder}</div>
          <h2 class="empty-title">Sin molinillos registrados</h2>
          <p class="empty-desc">Agrega tu molinillo con su rango exacto de clics (por ejemplo, de 0 a 50).</p>
          <button type="button" id="empty-add-grinder" class="btn btn-primary">+ Registrar mi molinillo</button>
        </section>
      `
          : `
        <section class="cards-grid">
          ${list
            .map((g) => {
              const mine = isOwner(g);
              return `
              <article class="catalog-card">
                <div class="card-header">
                  <div>
                    <h3 class="card-coffee-name" style="cursor:default;">${escapeHtml(g.name)}</h3>
                    <div class="card-meta-line">
                      <span>Por ${escapeHtml(g.userName || "Barista")}</span>
                    </div>
                  </div>
                  <span class="spec-pill"><strong>${escapeHtml(g.burrType || "Muelas")}</strong></span>
                </div>

                <div class="range-preview">
                  <strong>${Number(g.minClicks)}</strong>
                  <div class="range-bar" aria-hidden="true"></div>
                  <strong>${Number(g.maxClicks)} clics</strong>
                </div>

                ${
                  mine
                    ? `
                  <div class="card-actions">
                    <span class="form-hint">Rango acotado al preparar</span>
                    <div class="card-actions-right">
                      <button type="button" class="icon-btn" data-edit-grinder="${escapeHtml(g.id)}" aria-label="Editar molinillo">${window.CafeIcons.ui.edit}</button>
                      <button type="button" class="icon-btn" data-delete-grinder="${escapeHtml(g.id)}" aria-label="Eliminar molinillo">${window.CafeIcons.ui.trash}</button>
                    </div>
                  </div>
                `
                    : ""
                }
              </article>
            `;
            })
            .join("")}
        </section>
      `
      }
    `;

    container.querySelector("#btn-add-grinder").addEventListener("click", () => openGrinderModal());
    const emptyBtn = container.querySelector("#empty-add-grinder");
    if (emptyBtn) emptyBtn.addEventListener("click", () => openGrinderModal());

    container.querySelectorAll("[data-grinder-scope]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.catalogScope.grinders = btn.getAttribute("data-grinder-scope");
        renderGrindersView(container);
      });
    });

    const findGrinder = (id) => state.data.grinders.find((g) => g.id === id);

    container.querySelectorAll("[data-edit-grinder]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const g = findGrinder(btn.getAttribute("data-edit-grinder"));
        if (g) openGrinderModal(g);
      });
    });

    container.querySelectorAll("[data-delete-grinder]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const g = findGrinder(btn.getAttribute("data-delete-grinder"));
        if (g && confirm(`¿Eliminar el molinillo "${g.name}"?`)) {
          window.CafeAPI.mutate({ action: "deleteGrinder", id: g.id });
          showToast("Molinillo eliminado");
          renderGrindersView(container);
        }
      });
    });
  }

  function renderProfileView(container) {
    const u = currentUser();
    const theme = getTheme();

    if (!u) {
      container.innerHTML = `
        <div class="page-header">
          <div>
            <h1 class="page-title">Tu perfil</h1>
            <p class="page-subtitle">Cualquiera puede consultar recetas; ingresa para guardar y editar las tuyas.</p>
          </div>
        </div>
        <section class="profile-card">
          <div class="empty-icon" style="margin-bottom:0.8rem;">${window.CafeIcons.ui.lock}</div>
          <h2 class="empty-title" style="margin-bottom:0.35rem;">Ingresa con tu Nombre y PIN</h2>
          <p class="empty-desc" style="text-align:left; margin-bottom:1.1rem;">
            Tu acceso de 4 dígitos queda recordado en este dispositivo para que cada mañana puedas registrar tu café al instante.
          </p>
          <div style="display:flex; flex-wrap:wrap; gap:0.6rem;">
            <button type="button" id="prof-login-btn" class="btn btn-primary">Ingresar</button>
            <button type="button" id="prof-register-btn" class="btn btn-secondary">Crear nuevo perfil</button>
          </div>
        </section>
      `;

      container.querySelector("#prof-login-btn").addEventListener("click", () => openAuthModal("login"));
      container.querySelector("#prof-register-btn").addEventListener("click", () => openAuthModal("register"));
      return;
    }

    const myRecipes = state.data.recipes.filter((r) => r.userId === u.id);
    const myFavs = myRecipes.filter((r) => r.isFavorite);
    const myPending = myRecipes.filter((r) => r.status === "pendiente");
    const myActiveCoffees = state.data.coffees.filter((c) => c.userId === u.id && c.status !== "terminado");
    const lowStockCoffees = myActiveCoffees
      .map((c) => ({ coffee: c, stock: getCoffeeStock(c) }))
      .filter((x) => x.stock && x.stock.hasBagWeight && (x.stock.level === "low" || x.stock.level === "empty"));

    const myAvatar = getUserAvatar(u.id);
    const hasCustomPhoto = isSafeAvatarDataUrl(myAvatar);

    container.innerHTML = `
      <div class="page-header">
        <div>
          <h1 class="page-title">Tu perfil</h1>
          <p class="page-subtitle">Sesión recordada en este dispositivo.</p>
        </div>
      </div>

      <section class="profile-card">
        <div class="profile-header">
          <div class="profile-avatar">${renderAvatarInner(myAvatar, u.name)}</div>
          <div>
            <h2 style="font-size:1.3rem;">${escapeHtml(u.name)}</h2>
            <p class="page-subtitle">Solo tú puedes editar o borrar tus registros.</p>
          </div>
        </div>

        <!-- Selector de foto o avatar de café -->
        <div class="avatar-section">
          <div class="form-label-row">
            <span class="form-label">Tu imagen o avatar de café</span>
          </div>
          <div class="avatar-picker-grid">
            ${window.CafeIcons.avatars
              .map(
                (av) => `
              <button type="button" class="avatar-option-btn ${myAvatar === av.id ? "selected" : ""}" data-pick-avatar="${escapeHtml(av.id)}" title="${escapeHtml(av.label)}">
                <span class="avatar-option-thumb">${av.svg}</span>
                <span class="avatar-option-label">${escapeHtml(av.label)}</span>
              </button>
            `
              )
              .join("")}
            <button type="button" class="avatar-option-btn ${!myAvatar ? "selected" : ""}" data-pick-avatar="" title="Solo inicial">
              <span class="avatar-option-thumb">${escapeHtml(u.name.slice(0, 1).toUpperCase())}</span>
              <span class="avatar-option-label">Inicial</span>
            </button>
          </div>
          <div class="avatar-upload-row">
            <input type="file" id="prof-avatar-file" accept="image/*" class="sr-only">
            <label for="prof-avatar-file" class="btn btn-sm btn-secondary" style="cursor:pointer;">
              <span class="btn-icon">${window.CafeIcons.ui.camera}</span>
              <span>${hasCustomPhoto ? "Cambiar foto" : "Subir mi foto"}</span>
            </label>
            ${
              hasCustomPhoto
                ? `<button type="button" id="prof-remove-photo" class="btn btn-sm btn-ghost">Quitar foto</button>`
                : `<span class="form-hint">Se ajusta en formato circular (visible para todos en Coffee Lab).</span>`
            }
          </div>
        </div>

        <div class="stats-grid">
          <div class="stat-box">
            <div class="stat-num tabular">${myRecipes.length}</div>
            <div class="stat-label">Preparaciones</div>
          </div>
          <div class="stat-box">
            <div class="stat-num tabular">${myFavs.length}</div>
            <div class="stat-label">Favoritas</div>
          </div>
          <div class="stat-box">
            <div class="stat-num tabular">${myActiveCoffees.length}</div>
            <div class="stat-label">Cafés activos</div>
          </div>
          <div class="stat-box">
            <div class="stat-num tabular">${myPending.length}</div>
            <div class="stat-label">Por catar</div>
          </div>
        </div>

        ${
          lowStockCoffees.length > 0
            ? `
          <div class="pending-banner" style="margin-bottom:1.1rem;">
            <div class="pending-banner-info">
              <span class="pending-dot" aria-hidden="true"></span>
              <div>
                <div class="pending-title">Bolsas por terminarse</div>
                <div class="pending-sub">
                  ${lowStockCoffees
                    .map((x) => `${escapeHtml(x.coffee.name)} (quedan ${x.stock.remainingGrams} g)`)
                    .join(" · ")}
                </div>
              </div>
            </div>
            <button type="button" class="btn btn-sm btn-secondary" id="prof-go-coffees">Ver cafés</button>
          </div>
        `
            : ""
        }

        <div style="display:flex; flex-wrap:wrap; gap:0.6rem;">
          ${
            !isStandaloneApp()
              ? `
            <button type="button" id="prof-install-btn" class="btn btn-primary">
              <span class="btn-icon">${window.CafeIcons.ui.download}</span>
              <span>Agregar a pantalla de inicio</span>
            </button>
          `
              : ""
          }

          <button type="button" id="prof-theme-btn" class="btn btn-secondary">
            <span class="btn-icon">${theme === "night" ? window.CafeIcons.ui.sun : window.CafeIcons.ui.moon}</span>
            <span>Cambiar a Modo ${theme === "night" ? "Día" : "Noche"}</span>
          </button>

          <button type="button" id="prof-awake-btn" class="btn btn-secondary">
            <span class="btn-icon">${window.CafeIcons.ui.sun}</span>
            <span>Pantalla encendida: ${state.keepAwakeEnabled ? "Activado" : "Desactivado"}</span>
          </button>

          <button type="button" id="prof-sync-btn" class="btn btn-secondary">
            <span class="btn-icon">${window.CafeIcons.ui.refresh}</span>
            <span>Sincronizar ahora</span>
          </button>

          <button type="button" id="prof-logout-btn" class="btn btn-danger-ghost">
            <span class="btn-icon">${window.CafeIcons.ui.logout}</span>
            <span>Cambiar usuario / Salir</span>
          </button>
        </div>
      </section>
    `;

    // Selector de avatar / subir foto
    container.querySelectorAll("[data-pick-avatar]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setCurrentUserAvatar(btn.getAttribute("data-pick-avatar"));
      });
    });

    const fileInp = container.querySelector("#prof-avatar-file");
    if (fileInp) {
      fileInp.addEventListener("change", async () => {
        const file = fileInp.files && fileInp.files[0];
        if (!file) return;
        try {
          const dataUrl = await compressAvatarFile(file);
          setCurrentUserAvatar(dataUrl);
        } catch (err) {
          showToast(err.message || "No se pudo cargar la imagen");
        }
      });
    }

    const removePhotoBtn = container.querySelector("#prof-remove-photo");
    if (removePhotoBtn) {
      removePhotoBtn.addEventListener("click", () => setCurrentUserAvatar(""));
    }

    const profInstallBtn = container.querySelector("#prof-install-btn");
    if (profInstallBtn) {
      profInstallBtn.addEventListener("click", triggerInstallApp);
    }

    const goCoffeesBtn = container.querySelector("#prof-go-coffees");
    if (goCoffeesBtn) {
      goCoffeesBtn.addEventListener("click", () => navigate("coffees"));
    }

    container.querySelector("#prof-theme-btn").addEventListener("click", () => {
      toggleTheme();
      renderProfileView(container);
    });

    container.querySelector("#prof-awake-btn").addEventListener("click", () => {
      toggleKeepAwake();
      renderProfileView(container);
    });

    container.querySelector("#prof-sync-btn").addEventListener("click", () => {
      window.CafeAPI.syncNow();
      showToast("Actualizando datos…");
    });

    container.querySelector("#prof-logout-btn").addEventListener("click", () => {
      window.CafeAPI.logout();
      state.session = null;
      if (state.filters.user === "mine") state.filters.user = "all";
      updateHeaderChrome();
      showToast("Sesión cerrada");
      renderProfileView(container);
    });
  }

  // =========================================================================
  // Navegación & Chrome
  // =========================================================================

  function updateHeaderChrome() {
    const u = currentUser();
    const userContent = document.getElementById("user-pill-content");
    if (userContent) {
      if (u) {
        const av = getUserAvatar(u.id);
        userContent.innerHTML = `<span class="user-avatar-mini">${renderAvatarInner(av, u.name)}</span><span class="user-pill-name">${escapeHtml(u.name)}</span>`;
      } else {
        userContent.textContent = "Ingresar";
      }
    }

    document.querySelectorAll("[data-nav]").forEach((btn) => {
      const target = btn.getAttribute("data-nav");
      if (btn.classList.contains("desktop-nav-btn") || btn.classList.contains("bottom-nav-btn")) {
        btn.classList.toggle("active", target === state.view);
      }
    });
  }

  function updateSyncPill(syncInfo) {
    state.sync = syncInfo;
    const pill = document.getElementById("sync-pill");
    if (!pill) return;
    pill.setAttribute("data-status", syncInfo.status || "local");
    const label = pill.querySelector(".sync-label");
    if (label) label.textContent = syncInfo.message || "Sincronizado";
  }

  function renderCurrentView() {
    updateHeaderChrome();
    const main = document.getElementById("main-content");
    if (!main) return;

    if (state.view === "recipes") renderRecipesView(main);
    else if (state.view === "coffees") renderCoffeesView(main);
    else if (state.view === "grinders") renderGrindersView(main);
    else renderProfileView(main);
  }

  function navigate(view) {
    state.view = view;
    renderCurrentView();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // =========================================================================
  // Arranque instantáneo
  // =========================================================================

  function bootstrapIcons() {
    const plusDesktop = document.getElementById("desktop-plus-icon");
    if (plusDesktop) plusDesktop.innerHTML = window.CafeIcons.ui.plus;
    const plusFab = document.getElementById("fab-plus-icon");
    if (plusFab) plusFab.innerHTML = window.CafeIcons.ui.plus;

    document.querySelectorAll(".nav-icon[data-icon]").forEach((el) => {
      const key = el.getAttribute("data-icon");
      if (window.CafeIcons.ui[key]) el.innerHTML = window.CafeIcons.ui[key];
    });
  }

  function registerServiceWorker() {
    if ("serviceWorker" in navigator && /^https?:$/i.test(window.location.protocol)) {
      let reloaded = false;
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (!reloaded) {
          reloaded = true;
          window.location.reload();
        }
      });
      navigator.serviceWorker
        .register("./sw.js")
        .then((reg) => {
          reg.update().catch(() => {});
        })
        .catch(() => {});
    }
  }

  function initSplashScreen() {
    const splash = document.getElementById("splash-screen");
    if (!splash) return;

    let closed = false;
    const dismiss = () => {
      if (closed) return;
      closed = true;
      splash.classList.add("fade-out");
      setTimeout(() => {
        if (splash.parentNode) splash.remove();
      }, 480);
    };

    splash.addEventListener("click", dismiss);
    setTimeout(dismiss, 5000);
  }

  function init() {
    initSplashScreen();
    bootstrapIcons();
    applyTheme(getTheme());

    // 1. Cargar caché local y sesión recordada al instante (0ms de espera)
    const cached = window.CafeAPI.loadCache();
    state.data = cached.data;
    state.session = window.CafeAPI.loadSession();

    // 2. Suscribir actualizaciones de sincronización y datos en segundo plano
    window.CafeAPI.onSyncChange(updateSyncPill);
    window.CafeAPI.onDataUpdate((freshData) => {
      state.data = freshData;
      // Solo re-renderizar si no hay un modal abierto para no interrumpir la escritura
      const modalOpen = document.getElementById("modal-root").classList.contains("open");
      if (!modalOpen) renderCurrentView();
    });

    // 3. Eventos globales
    document.getElementById("theme-toggle").addEventListener("click", toggleTheme);
    document.getElementById("sync-pill").addEventListener("click", () => {
      window.CafeAPI.syncNow();
    });
    document.getElementById("user-pill").addEventListener("click", () => {
      if (currentUser()) navigate("profile");
      else openAuthModal("login");
    });
    document.getElementById("desktop-new-brew").addEventListener("click", () => openBrewModal());
    document.getElementById("mobile-fab").addEventListener("click", () => openBrewModal());

    document.querySelectorAll("[data-nav]").forEach((btn) => {
      btn.addEventListener("click", () => navigate(btn.getAttribute("data-nav")));
    });

    document.getElementById("modal-root").addEventListener("click", (e) => {
      if (e.target.id === "modal-root") {
        state.pendingAuthCallback = null;
        closeModal();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && document.getElementById("modal-root").classList.contains("open")) {
        state.pendingAuthCallback = null;
        closeModal();
      }
    });

    try {
      state.installDismissed = sessionStorage.getItem("fably_install_dismissed") === "1";
    } catch (_) {}

    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      state.deferredInstallPrompt = e;
      if (!document.getElementById("modal-root").classList.contains("open")) {
        renderCurrentView();
      }
    });

    window.addEventListener("appinstalled", () => {
      state.deferredInstallPrompt = null;
      showToast("FabLy Café instalada en tu pantalla de inicio");
      renderCurrentView();
    });

    // 4. Mantener pantalla encendida mientras esté en la página (Screen Wake Lock)
    state.keepAwakeEnabled = loadKeepAwakePref();
    acquireWakeLock();
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") acquireWakeLock();
    });
    document.addEventListener(
      "pointerdown",
      () => {
        if (state.keepAwakeEnabled && !state.wakeLockSentinel) acquireWakeLock();
      },
      { passive: true }
    );

    // 5. Pintar inmediatamente y sincronizar en segundo plano
    renderCurrentView();
    registerServiceWorker();
    window.CafeAPI.syncNow();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
