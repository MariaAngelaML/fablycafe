/**
 * Íconos SVG minimalistas para todos los métodos de café (incluyendo métodos peruanos) e interfaz.
 */
window.CafeIcons = (function () {
  const methods = {
    // --- Habituales / Destacados ---
    "Chemex": `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M6.5 4h11L14 10.5 18.2 19a1.4 1.4 0 0 1-1.25 2H7.05a1.4 1.4 0 0 1-1.25-2L10 10.5 6.5 4Z"/>
        <rect x="9.4" y="9.6" width="5.2" height="2.4" rx="0.8" fill="currentColor" fill-opacity="0.22"/>
        <path d="M8.4 16.5h7.2" opacity="0.7"/>
      </svg>`,
    "AeroPress": `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M8 3.5h8"/>
        <path d="M10.2 3.5v4.5h3.6V3.5"/>
        <rect x="8.2" y="8" width="7.6" height="9.2" rx="1"/>
        <path d="M6.5 17.2h11"/>
        <path d="M9.5 17.2v1.6a1.2 1.2 0 0 0 1.2 1.2h2.6a1.2 1.2 0 0 0 1.2-1.2v-1.6"/>
        <path d="M12 20v1.5" opacity="0.7"/>
      </svg>`,
    "Gota a gota": `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M7.5 5h9v3.5a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2V5Z"/>
        <path d="M6.5 5h11"/>
        <path d="M12 12.2c0 0 1.5 1.7 1.5 2.6a1.5 1.5 0 0 1-3 0c0-.9 1.5-2.6 1.5-2.6Z" fill="currentColor" fill-opacity="0.28"/>
        <path d="M7 16.5h10l-.8 4a1.2 1.2 0 0 1-1.2 1H9a1.2 1.2 0 0 1-1.2-1L7 16.5Z"/>
        <path d="M17 17.2h1.6a1.4 1.4 0 0 1 0 2.8h-1.8"/>
      </svg>`,

    // --- Métodos peruanos artesanales y tradicionales ---
    "Mupeco": `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M8.2 4.5h7.6" opacity="0.8"/>
        <path d="M15.8 4.5l2.7-.8" opacity="0.8"/>
        <path d="M7.2 7.2C7.2 5.9 9.2 5.2 12 5.2s4.8.7 4.8 2c0 2.9-1.7 5.5-4.8 6.4-3.1-.9-4.8-3.5-4.8-6.4Z" fill="currentColor" fill-opacity="0.16"/>
        <path d="M12 13.8v1.6"/>
        <path d="M6.5 16h11v2.2a3.3 3.3 0 0 1-3.3 3.3H9.8a3.3 3.3 0 0 1-3.3-3.3V16Z"/>
        <path d="M17.5 16.8h1.5a1.5 1.5 0 0 1 0 3h-1.7"/>
      </svg>`,
    "Manga de tela": `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <ellipse cx="10.5" cy="6" rx="5.5" ry="1.8"/>
        <path d="M16 6h4.5"/>
        <path d="M5 6c.4 5.5 2 10.2 5.5 11.4 3.5-1.2 5.1-5.9 5.5-11.4" fill="currentColor" fill-opacity="0.14"/>
        <path d="M10.5 19.2c0 0 1.4 1.5 1.4 2.2a1.4 1.4 0 0 1-2.8 0c0-.7 1.4-2.2 1.4-2.2Z" fill="currentColor" fill-opacity="0.35"/>
      </svg>`,
    "Olla": `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M9 5.8c0-1 .9-1.2.9-2.2"/>
        <path d="M12 5.2c0-1 .9-1.2.9-2.2"/>
        <path d="M15 5.8c0-1 .9-1.2.9-2.2"/>
        <path d="M5.5 9.5h13v7a4 4 0 0 1-4 4h-5a4 4 0 0 1-4-4v-7Z" fill="currentColor" fill-opacity="0.14"/>
        <path d="M3.5 10.5h2M18.5 10.5h2"/>
        <path d="M6.5 9.5c1-1.3 3-1.8 5.5-1.8s4.5.5 5.5 1.8"/>
      </svg>`,

    // --- Otros métodos de especialidad ---
    "V60": `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M4.5 5.5h13l-4.8 8.8H9.3L4.5 5.5Z"/>
        <path d="M16.2 7.5h2a2 2 0 0 1 0 4h-3.6"/>
        <path d="M7.8 8.2c2 .6 4.4.6 6.4 0" opacity="0.6"/>
        <path d="M9 11c1.3.4 2.7.4 4 0" opacity="0.6"/>
        <path d="M6.5 14.3h9"/>
        <path d="M7.5 16.5h7l1 4.5H6.5l1-4.5Z" fill="currentColor" fill-opacity="0.16"/>
      </svg>`,
    "Kalita Wave": `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M5 6h12l-2 7.5H7L5 6Z"/>
        <path d="M16 7.8h2a1.8 1.8 0 0 1 0 3.6h-2.5"/>
        <path d="M8.5 6v7.5M11 6v7.5M13.5 6v7.5" opacity="0.5"/>
        <path d="M5.5 13.5h11"/>
        <path d="M7.5 16h7v4a1.5 1.5 0 0 1-1.5 1.5H9A1.5 1.5 0 0 1 7.5 20v-4Z" fill="currentColor" fill-opacity="0.16"/>
      </svg>`,
    "Prensa francesa": `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="11.5" cy="3.5" r="1.2"/>
        <path d="M11.5 4.7v8.8"/>
        <path d="M7 6.5h9"/>
        <rect x="6.5" y="6.5" width="10" height="14" rx="1.6"/>
        <path d="M6.5 13.5h10"/>
        <rect x="6.5" y="13.5" width="10" height="7" rx="1" fill="currentColor" fill-opacity="0.16"/>
        <path d="M16.5 9h2a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/>
      </svg>`,
    "Cafetera Moka": `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M10.5 3.5h3"/>
        <path d="M7.5 6h9l-1 6h-7l-1-6Z"/>
        <path d="M8.5 12h7l2 8.5H6.5L8.5 12Z" fill="currentColor" fill-opacity="0.16"/>
        <path d="M7.5 6L5 7.2l1.8 1.3"/>
        <path d="M16.2 7.5h2.3a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5h-2.5"/>
      </svg>`,
    "Espresso": `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M4.5 6.5h11v3a3 3 0 0 1-3 3h-5a3 3 0 0 1-3-3v-3Z" fill="currentColor" fill-opacity="0.18"/>
        <path d="M15.5 8h5"/>
        <path d="M9 12.5v2M11 12.5v2"/>
        <path d="M6.5 16h7v2.5a2.5 2.5 0 0 1-2.5 2.5h-2a2.5 2.5 0 0 1-2.5-2.5V16Z"/>
        <path d="M13.5 16.8h1.3a1.2 1.2 0 0 1 0 2.4h-1.3"/>
      </svg>`,
    "Pixapresso": `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="7" y="2.5" width="10" height="11" rx="2.2"/>
        <path d="M7.2 5.3h9.6" opacity="0.55"/>
        <circle cx="9.6" cy="8.1" r="0.72" fill="currentColor" stroke="none"/>
        <circle cx="12" cy="8.1" r="0.72" fill="currentColor" stroke="none"/>
        <circle cx="14.4" cy="8.1" r="0.72" fill="currentColor" stroke="none"/>
        <circle cx="9.6" cy="10.4" r="0.72" fill="currentColor" stroke="none"/>
        <circle cx="12" cy="10.4" r="0.72" fill="currentColor" stroke="none"/>
        <circle cx="14.4" cy="10.4" r="0.72" fill="currentColor" stroke="none"/>
        <path d="M9.4 13.5v1.6h5.2v-1.6"/>
        <path d="M12 15.1v1.4" opacity="0.8"/>
        <path d="M7.6 17h8.8l-.6 3.4a1.3 1.3 0 0 1-1.28 1.1H9.48a1.3 1.3 0 0 1-1.28-1.1L7.6 17Z" fill="currentColor" fill-opacity="0.18"/>
      </svg>`,
    "Cold Brew": `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M7.5 4h9l-1 16.5a1.2 1.2 0 0 1-1.2 1H9.7a1.2 1.2 0 0 1-1.2-1L7.5 4Z"/>
        <path d="M8.2 10.5h7.6l-.7 10.2H8.9l-.7-10.2Z" fill="currentColor" fill-opacity="0.18"/>
        <rect x="9.3" y="12.2" width="2.4" height="2.4" rx="0.4" transform="rotate(14 10.5 13.4)"/>
        <rect x="12.4" y="14.4" width="2.4" height="2.4" rx="0.4" transform="rotate(-12 13.6 15.6)"/>
        <path d="M13.5 2.5l-1 4"/>
      </svg>`,
    "Sifón": `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M8 3.5h8v4.5a4 4 0 0 1-8 0V3.5Z"/>
        <path d="M12 12v3"/>
        <circle cx="12" cy="17.5" r="3.5" fill="currentColor" fill-opacity="0.16"/>
        <path d="M7.5 21h9"/>
      </svg>`,
    "Clever": `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M5.5 5h12l-2.2 9.5H7.7L5.5 5Z" fill="currentColor" fill-opacity="0.14"/>
        <path d="M16.5 7.2h2a1.8 1.8 0 0 1 0 3.6h-2.8"/>
        <path d="M7 14.5h9v2.2H7v-2.2Z"/>
        <path d="M11.5 16.7v3.8"/>
        <path d="M8 20.5h7"/>
      </svg>`,
    "Origami": `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M4.5 6.5h15l-4.8 9.5H9.3L4.5 6.5Z"/>
        <path d="M8 6.5l2.4 9.5M12 6.5v9.5M16 6.5l-2.4 9.5" opacity="0.65"/>
        <path d="M7 16h10"/>
        <path d="M8.5 18.5h7"/>
      </svg>`,
    "Turca (Cezve)": `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M6.5 9.5h8l1.2 9a1.5 1.5 0 0 1-1.5 1.7H6.8a1.5 1.5 0 0 1-1.5-1.7l1.2-9Z" fill="currentColor" fill-opacity="0.16"/>
        <path d="M14.5 10.5L21 5.5"/>
        <path d="M8.5 6.2c0-.9.8-1.2.8-2.2"/>
        <path d="M11.5 6.2c0-.9.8-1.2.8-2.2"/>
      </svg>`,

    // --- Ícono elegante para cualquier otro método manual ---
    "default": `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M6.5 9.5h9v7.5a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2V9.5Z" fill="currentColor" fill-opacity="0.16"/>
        <path d="M15.5 10.5h2a2 2 0 0 1 0 4h-2"/>
        <path d="M6.5 15.5C4.5 15 3.5 13 3.5 10.5"/>
        <path d="M8.5 9.5V7.8a1.3 1.3 0 0 1 1.3-1.3h2.4a1.3 1.3 0 0 1 1.3 1.3v1.7"/>
        <path d="M11 4.2v2.3"/>
      </svg>`
  };

  // Coincidencia inteligente por palabras clave para métodos escritos a mano
  const keywordMap = [
    { re: /chemex/i, key: "Chemex" },
    { re: /aero\s*press/i, key: "AeroPress" },
    { re: /gota|record|percolador/i, key: "Gota a gota" },
    { re: /mupeco|arcilla|barro|cusco/i, key: "Mupeco" },
    { re: /manga|tela|chuspa|colador|chorreador|calcet/i, key: "Manga de tela" },
    { re: /olla|pasado|hervid/i, key: "Olla" },
    { re: /v\s*60|hario|cono|switch/i, key: "V60" },
    { re: /kalita|wave|melitta/i, key: "Kalita Wave" },
    { re: /francesa|french|prensa|embolo|émbolo/i, key: "Prensa francesa" },
    { re: /moka|italiana|bialetti|greca/i, key: "Cafetera Moka" },
    { re: /pixa|wacaco/i, key: "Pixapresso" },
    { re: /espresso|expreso|flair|rok|maquina|máquina/i, key: "Espresso" },
    { re: /cold|frio|frío|helado|toddy|ice/i, key: "Cold Brew" },
    { re: /sif[oó]n|syphon|vac[ií]o/i, key: "Sifón" },
    { re: /clever|inmersi[oó]n/i, key: "Clever" },
    { re: /origami/i, key: "Origami" },
    { re: /turc|cezve|ibrik/i, key: "Turca (Cezve)" }
  ];

  const ui = {
    book: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16.5H6.5A2.5 2.5 0 0 0 4 22V5.5Z"/><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/></svg>`,
    bean: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="12" rx="6.5" ry="9" transform="rotate(32 12 12)"/><path d="M16.2 5.5c-2.5 3.6-2.5 9.4-8.4 13"/></svg>`,
    grinder: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4h5.5a1.5 1.5 0 0 1 0 3H16"/><path d="M12 4v3"/><rect x="7.5" y="7" width="9" height="13.5" rx="2"/><path d="M7.5 11.5h9"/><circle cx="12" cy="16" r="1.5"/></svg>`,
    user: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8.2" r="3.8"/><path d="M5 19.8a7 7 0 0 1 14 0"/></svg>`,
    plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>`,
    sun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2.5 12h2M19.5 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>`,
    moon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z"/></svg>`,
    heart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.4s-7.5-4.7-9.4-9A5.2 5.2 0 0 1 12 6.6a5.2 5.2 0 0 1 9.4 4.8c-1.9 4.3-9.4 9-9.4 9Z"/></svg>`,
    heartFilled: `<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.4s-7.5-4.7-9.4-9A5.2 5.2 0 0 1 12 6.6a5.2 5.2 0 0 1 9.4 4.8c-1.9 4.3-9.4 9-9.4 9Z"/></svg>`,
    star: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3.5 2.7 5.4 6 .9-4.3 4.2 1 6-5.4-2.8L6.6 20l1-6-4.3-4.2 6-.9L12 3.5Z"/></svg>`,
    starFilled: `<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3.5 2.7 5.4 6 .9-4.3 4.2 1 6-5.4-2.8L6.6 20l1-6-4.3-4.2 6-.9L12 3.5Z"/></svg>`,
    repeat: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m17 2 4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`,
    copy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
    edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z"/></svg>`,
    trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4a1.5 1.5 0 0 1 1.5-1.5h5A1.5 1.5 0 0 1 16 4v2"/><path d="M6 6l1 14a1.5 1.5 0 0 0 1.5 1.5h7A1.5 1.5 0 0 0 17 20l1-14"/></svg>`,
    close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>`,
    filter: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5h18l-7 8.5V19l-4 2v-7.5L3 5Z"/></svg>`,
    timer: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.5"/><path d="M9.5 3h5"/><path d="M12 3v3"/></svg>`,
    play: `<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M7.5 5.2v13.6a1 1 0 0 0 1.5.86l11-6.8a1 1 0 0 0 0-1.72l-11-6.8A1 1 0 0 0 7.5 5.2Z"/></svg>`,
    pause: `<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><rect x="6" y="5" width="4.2" height="14" rx="1.2"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.2"/></svg>`,
    check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>`,
    sparkles: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 1.7 4.8L18.5 9.5l-4.8 1.7L12 16l-1.7-4.8L5.5 9.5l4.8-1.7L12 3Z"/><path d="M18.5 15.5 19.3 18l2.5.8-2.5.8-.8 2.5-.8-2.5-2.5-.8 2.5-.8.8-2.5Z"/></svg>`,
    refresh: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg>`,
    lock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/></svg>`,
    logout: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/></svg>`,
    download: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7.5 11.5 4.5 4.5 4.5-4.5"/><path d="M4 19.5h16"/></svg>`,
    camera: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8.5A2.5 2.5 0 0 1 6.5 6H9l1.3-2h3.4L15 6h2.5A2.5 2.5 0 0 1 20 8.5v8.5a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17V8.5Z"/><circle cx="12" cy="12.5" r="3.2"/></svg>`,
    store: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 9.5 5 4.5h14l1.5 5"/><path d="M3.5 9.5a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 2 0"/><path d="M5 12v7.5h14V12"/><path d="M9.5 19.5v-5h5v5"/></svg>`,
    water: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.2S6.5 9.6 6.5 14a5.5 5.5 0 0 0 11 0c0-4.4-5.5-10.8-5.5-10.8Z"/></svg>`,
    info: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 16v-4"/><circle cx="12" cy="8.2" r="0.6" fill="currentColor"/></svg>`
  };

  // Avatares ilustrados relacionados con el café
  const avatars = [
    {
      id: "avatar:latte",
      label: "Latte Art",
      bg: "#3B2418",
      fg: "#F5E7D6",
      svg: `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="20" cy="20" r="20" fill="#3B2418"/>
        <circle cx="20" cy="20" r="12.5" fill="#9A603A" stroke="#F5E7D6" stroke-width="2.2"/>
        <path d="M20 26.5s-6-3.7-6-7.6a3.4 3.4 0 0 1 6-2.2 3.4 3.4 0 0 1 6 2.2c0 3.9-6 7.6-6 7.6Z" fill="#F5E7D6"/>
      </svg>`
    },
    {
      id: "avatar:mupeco",
      label: "Mupeco",
      bg: "#6E3B23",
      fg: "#F6E9D8",
      svg: `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="20" cy="20" r="20" fill="#6E3B23"/>
        <path d="M13 11.5h14l4-1.2" stroke="#F6E9D8" stroke-width="2" stroke-linecap="round"/>
        <path d="M12.5 15.2c0-2 3.2-3 7.5-3s7.5 1 7.5 3c0 4.5-2.6 8.3-7.5 9.8-4.9-1.5-7.5-5.3-7.5-9.8Z" fill="#D99B66" stroke="#F6E9D8" stroke-width="1.8"/>
        <path d="M12 26.5h16v2.2a4.8 4.8 0 0 1-4.8 4.8h-6.4A4.8 4.8 0 0 1 12 28.7v-2.2Z" fill="#F6E9D8"/>
      </svg>`
    },
    {
      id: "avatar:chemex",
      label: "Chemex",
      bg: "#261912",
      fg: "#F2E3CE",
      svg: `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="20" cy="20" r="20" fill="#261912"/>
        <path d="M13.5 9h13l-4.2 8 5.2 11.5a2 2 0 0 1-1.8 2.8H14.3a2 2 0 0 1-1.8-2.8L17.7 17 13.5 9Z" stroke="#F2E3CE" stroke-width="2" stroke-linejoin="round"/>
        <path d="M15.2 25.5h9.6l2 4.5H13.2l2-4.5Z" fill="#C9864C"/>
        <rect x="16.2" y="15.8" width="7.6" height="3.2" rx="1" fill="#A66238" stroke="#F2E3CE" stroke-width="1.2"/>
      </svg>`
    },
    {
      id: "avatar:bean",
      label: "Grano",
      bg: "#8B4F2F",
      fg: "#FFF5E8",
      svg: `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="20" cy="20" r="20" fill="#8B4F2F"/>
        <ellipse cx="20" cy="20" rx="8.5" ry="12" transform="rotate(28 20 20)" fill="#3B2114" stroke="#FFF5E8" stroke-width="2"/>
        <path d="M25.4 11.4c-3.2 4.8-3.4 12.2-10.8 17.2" stroke="#FFF5E8" stroke-width="2" stroke-linecap="round"/>
      </svg>`
    },
    {
      id: "avatar:kettle",
      label: "Tetera",
      bg: "#4A2E1E",
      fg: "#F4E5D2",
      svg: `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="20" cy="20" r="20" fill="#4A2E1E"/>
        <path d="M14 17h12v10a2.5 2.5 0 0 1-2.5 2.5h-7A2.5 2.5 0 0 1 14 27V17Z" fill="#D49562" stroke="#F4E5D2" stroke-width="1.8"/>
        <path d="M14 24.5C10.5 24 8.5 21 8.5 16.5" stroke="#F4E5D2" stroke-width="2" stroke-linecap="round"/>
        <path d="M26 18.5h3a2.5 2.5 0 0 1 0 5h-3" stroke="#F4E5D2" stroke-width="2"/>
        <path d="M16.5 17v-2a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v2" stroke="#F4E5D2" stroke-width="1.8"/>
        <circle cx="20" cy="11.2" r="1.4" fill="#F4E5D2"/>
      </svg>`
    },
    {
      id: "avatar:grinder",
      label: "Molinillo",
      bg: "#5A3B28",
      fg: "#F5E8D8",
      svg: `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="20" cy="20" r="20" fill="#5A3B28"/>
        <path d="M20 9.5h8a2 2 0 0 1 0 4h-2" stroke="#F5E8D8" stroke-width="2" stroke-linecap="round"/>
        <path d="M20 9.5V14" stroke="#F5E8D8" stroke-width="2"/>
        <rect x="13.5" y="14" width="13" height="17" rx="3" fill="#2A1A11" stroke="#F5E8D8" stroke-width="1.8"/>
        <path d="M13.5 20.5h13" stroke="#D49562" stroke-width="2"/>
        <circle cx="20" cy="25.8" r="2" fill="#D49562"/>
      </svg>`
    },
    {
      id: "avatar:cherry",
      label: "Cafeto",
      bg: "#2F4534",
      fg: "#F4EADF",
      svg: `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="20" cy="20" r="20" fill="#2F4534"/>
        <path d="M12 18c2-5.5 7.5-8 14-7.5-1 6-5.5 10-14 7.5Z" fill="#77A87C"/>
        <circle cx="17" cy="25.5" r="4.6" fill="#C94A3E" stroke="#F4EADF" stroke-width="1.5"/>
        <circle cx="24.5" cy="23.5" r="4.4" fill="#DF6550" stroke="#F4EADF" stroke-width="1.5"/>
      </svg>`
    }
  ];

  function getAvatarById(id) {
    return avatars.find((a) => a.id === id) || null;
  }

  function getMethodIcon(methodName) {
    if (!methodName) return methods.default;
    const clean = String(methodName).trim();
    const exact = Object.keys(methods).find(
      (k) => k !== "default" && k.toLowerCase() === clean.toLowerCase()
    );
    if (exact) return methods[exact];
    for (let i = 0; i < keywordMap.length; i++) {
      if (keywordMap[i].re.test(clean)) {
        return methods[keywordMap[i].key];
      }
    }
    return methods.default;
  }

  return { methods, ui, avatars, getAvatarById, getMethodIcon };
})();
