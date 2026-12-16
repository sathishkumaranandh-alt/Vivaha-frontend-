// ============================================================
// SITE THEMES — the admin picks one in Admin Settings → Site → Site Theme.
// Colours of each theme live in styles/glass-theme.css (html[data-vg-theme="..."]).
// ============================================================
// ⚠️ TEMPORARY LOCK — the Home-page design ("deltawedds") is forced on every page and the admin's
// theme choice is ignored. To give control back to Admin → Site Theme, set FORCED_THEME = null.
export const FORCED_THEME = "deltawedds";

export const VG_THEMES = [
  { id: "deltawedds", label: "Deltawedds (Home design)", hint: "Cream + white cards + forest green & gold", swatch: ["#0a6b34", "#b8862b", "#fbf9f4"] },
  { id: "sunset",   label: "Sunset Candy",  hint: "Pink + purple (default)", swatch: ["#be185d", "#7c3aed", "#ffe4e6"] },
  { id: "golden",   label: "Golden Sunset", hint: "Warm gold + green, serif headings", swatch: ["#2f7d4f", "#fbbf24", "#ffe9c9"] },
  { id: "royal",    label: "Royal Maroon",  hint: "Maroon + gold, traditional", swatch: ["#8b0a2e", "#b8860b", "#fff1e6"] },
  { id: "emerald",  label: "Emerald",       hint: "Fresh green + teal",       swatch: ["#15803d", "#0d9488", "#dcfce7"] },
  { id: "ocean",    label: "Ocean",         hint: "Blue + indigo",            swatch: ["#0369a1", "#6366f1", "#e0f2fe"] },
  { id: "lavender", label: "Lavender",      hint: "Violet + rose",            swatch: ["#7c3aed", "#db2777", "#f3e8ff"] },
  { id: "limelav",  label: "Lime Lavender", hint: "Fresh lime green on soft lavender glass", swatch: ["#4d7c0f", "#a3e635", "#d8cdf5"] },
  { id: "mint",     label: "Mint Glass",    hint: "Light green, airy glass", swatch: ["#1f8f5f", "#86efac", "#e6f6ec"] },
  { id: "cement",   label: "Cement White",  hint: "White + cement grey, neutral glass", swatch: ["#5b6470", "#9aa1ab", "#d6d9dd"] },
];

const KEY = "vg_theme_v1";
const IDS = VG_THEMES.map((t) => t.id);

function ensureFonts() {
  try {
    if (document.getElementById("vg-fonts")) return;
    const l = document.createElement("link");
    l.id = "vg-fonts"; l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Catamaran:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap";
    document.head.appendChild(l);
  } catch {}
}

export function applyVgTheme(id) {
  const wanted = FORCED_THEME || id;
  const theme = IDS.includes(wanted) ? wanted : (FORCED_THEME || "sunset");
  if (theme === "deltawedds") ensureFonts();
  try { document.documentElement.setAttribute("data-vg-theme", theme); } catch {}
  try { localStorage.setItem(KEY, theme); } catch {}
  return theme;
}

// Called once at startup: re-use the last theme instantly (no colour flash)
export function applyCachedVgTheme() {
  let id = FORCED_THEME || "sunset";
  try { if (!FORCED_THEME) id = localStorage.getItem(KEY) || "sunset"; } catch {}
  return applyVgTheme(id);
}
