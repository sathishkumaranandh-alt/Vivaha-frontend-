// utils/homeSections.js — the sections of the Home page (shared by Home.js and Admin → Homepage).
// Admin can switch each one on/off and move it up/down. Settings used:
//   home_order = "ticker,quick,stats,..."   (order, comma separated)
//   home_show_<id> = "false"                (hidden)   — stats uses home_show_stats, trust uses home_show_trust
export const HOME_SECTIONS = [
  { id: "ticker", label: "Live ticker", hint: "Admin lines or real success stories" },
  { id: "quick", label: "Quick actions (4 icons)" },
  { id: "stats", label: "Stats bar", hint: "Your own numbers or Live data" },
  { id: "muhurtham", label: "Today's Muhurtham", hint: "Shows only when you fill it in Admin", offByDefault: true },
  { id: "ages", label: "Age filter pills" },
  { id: "community", label: "Community tiles" },
  { id: "city", label: "City tiles" },
  { id: "nearby", label: "Nearby radar", hint: "Round radar of members in nearby cities (members only)", after: "city" },
  { id: "rasi", label: "Search by Rasi" },
  { id: "recommended", label: "Recommended profiles", hint: "Members only (real data)" },
  { id: "matches", label: "Matches + Send interest", hint: "Members only (real data)" },
  { id: "premium", label: "Premium members", hint: "Gold / Platinum / Diamond metal cards", after: "matches" },
  { id: "thermo", label: "Compatibility meter", hint: "Real Porutham of the logged-in member" },
  { id: "jathagam", label: "My Jathagam summary", hint: "Real Rasi / Nakshatra of the member" },
  { id: "featured", label: "Featured profiles" },
  { id: "motd", label: "Match of the day", hint: "Real top match of the member" },
  { id: "stories", label: "Success stories", hint: "From Admin → Success Stories" },
  { id: "trust", label: "Trust strip" },
  { id: "steps", label: "How it works" },
  { id: "cta", label: "Join banner" },
  { id: "footer", label: "Home footer card", noOrder: true },
];

export const showKey = (id) => `home_show_${id}`;

export function isSectionOn(settings, id) {
  const def = HOME_SECTIONS.find((s) => s.id === id);
  const v = settings ? settings[showKey(id)] : undefined;
  if (def && def.offByDefault) return v === "true";
  return v !== "false";
}

// saved order first, any new/unknown sections afterwards in their default place
export function orderedSectionIds(settings) {
  const defs = HOME_SECTIONS.filter((s) => !s.noOrder);
  const base = defs.map((s) => s.id);
  const saved = String((settings && settings.home_order) || "")
    .split(",").map((x) => x.trim()).filter((x) => base.includes(x));
  const out = [...saved];
  const seen = new Set(saved);
  // a section that is not in the saved order yet goes right after its anchor (def.after), else in its default place
  defs.forEach((d, i) => {
    if (seen.has(d.id)) return;
    let at = -1;
    if (saved.length && d.after && out.includes(d.after)) at = out.indexOf(d.after) + 1;
    else if (saved.length === 0) at = out.length;
    else { const prev = base.slice(0, i).reverse().find((x) => out.includes(x)); at = prev ? out.indexOf(prev) + 1 : 0; }
    out.splice(at, 0, d.id);
    seen.add(d.id);
  });
  return out;
}

// every theme setting saved by Admin → Homepage → Theme (used by "Reset to original design")
export const THEME_KEYS = ["bg", "card", "ink", "muted", "line", "brand", "brand_dark", "gold", "title", "search_btn", "ticker", "dock",
  "c_eyebrow", "c_title", "c_tamil", "c_sub", "s_eyebrow", "s_title", "s_tamil", "s_sub", "hero_h", "overlay", "align", "valign", "content_w",
  "radius", "shadow", "gap", "max_w", "title_align", "stat_num", "stat_label"].map((k) => `home_t_${k}`);
