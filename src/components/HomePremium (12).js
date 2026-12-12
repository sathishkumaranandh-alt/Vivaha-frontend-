import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { initialsAvatar } from "../utils/avatar";

// Home page "Deltawedds" look: ivory + deep green + gold, serif headings, temple tiles.
// Every list is a left-right swipe row (scroll-snap, arrow buttons for mouse users).
// Pure presentation: all data / handlers come from Home.js.

const GOLD = "var(--vg-gold, #B8862B)";
const INK = "var(--vg-text, #12301F)";
const MUTED = "var(--vg-muted, #5B6B5F)";
const ACC_DARK = "var(--vg-accent-dark, #0A4D22)";
const BRAND = "var(--vg-brand, linear-gradient(135deg, #12803A, #0A4D22))";
const LINE = "var(--vg-border, #DDE7D6)";

const SERIF = "'Playfair Display', Georgia, serif";

const CSS = `
.hv { overflow-x: hidden; font-family: 'Inter', system-ui, sans-serif; color: #12301F; }
.hv * { box-sizing: border-box; }
:where(.hv) a { text-decoration: none; color: inherit; }
.hv-in { max-width: 1180px; margin: 0 auto; padding: 0 16px; }

/* hero */
.hv-top { position: relative; overflow: hidden; background-color: transparent; background-image: linear-gradient(180deg, #F3F8E8 0%, #EAF3DD 100%); }
.hv-top-bg { position: absolute; top: 0; left: 0; right: 0; height: 250px; background-size: cover; background-position: 80% 22%; background-repeat: no-repeat;
  -webkit-mask-image: linear-gradient(180deg, #000 55%, transparent 100%); mask-image: linear-gradient(180deg, #000 55%, transparent 100%); }
.hv-top-in { position: relative; padding-top: 222px; padding-bottom: 26px; }
.hv-h1 { margin: 0; font-family: ${SERIF}; font-size: 31px; line-height: 1.12; font-weight: 700; color: #14522A; letter-spacing: -.3px; }
.hv-h1 em { display: block; font-style: normal; color: #B8862B; font-size: 36px; }
.hv-tamil { margin: 12px 0 0; font-family: ${SERIF}; font-size: 15px; line-height: 1.5; font-weight: 600; color: #1B3A26; min-height: 44px; }
.hv-heart { display: flex; align-items: center; gap: 6px; margin-top: 10px; color: #B8862B; }
.hv-heart i { display: block; height: 1px; width: 38px; background-color: transparent; background-image: linear-gradient(#C9A24D, #C9A24D); }
.hv-search { display: flex; flex-wrap: nowrap; align-items: center; gap: 8px; margin-top: 22px; height: 58px; padding: 0 6px 0 18px; border-radius: 999px; color: #5B6B5F;
  background-color: transparent; background-image: linear-gradient(#fff, #fff); border: 1px solid #DCE7D3; box-shadow: 0 12px 30px -14px rgba(14,80,36,.35); }
.hv-search > svg { flex: 0 0 auto; color: #12803A; }
.hv-search button svg { color: #fff; }
.hv-search input { flex: 1 1 0; width: auto; min-width: 0; height: 100%; margin: 0; padding: 0; border: 0; outline: 0; box-shadow: none; border-radius: 0; text-align: left;
  -webkit-appearance: none; appearance: none; background: transparent; font-family: inherit; font-size: 15px; color: #12301F; }
.hv-search button { flex: 0 0 auto; width: 46px; min-width: 0; margin: 0; height: 46px; padding: 0; border: 0; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; color: #fff; box-shadow: none;
  background-color: transparent; background-image: linear-gradient(135deg, #14903F, #0A5C28); }
.hv-seg { display: grid; grid-template-columns: 1fr 1fr; width: 280px; max-width: 100%; margin: 14px auto 0; padding: 4px; border-radius: 999px;
  background-color: transparent; background-image: linear-gradient(#fff, #fff); border: 1px solid #DCE7D3; box-shadow: 0 8px 22px -14px rgba(14,80,36,.4); }
.hv-seg button { width: auto; margin: 0; height: 42px; padding: 0 16px; border: 0; border-radius: 999px; cursor: pointer; font-family: inherit; font-weight: 600; font-size: 15px; color: #1B3A26; background: transparent; }
.hv-seg button.on { color: #fff; background-color: transparent; background-image: linear-gradient(135deg, #14903F, #0A5C28); }

/* sections */
.hv-sec { margin-top: 26px; }
.hv-t { display: flex; justify-content: space-between; align-items: baseline; margin: 0 0 10px; font-family: ${SERIF}; font-size: 22px; font-weight: 700; color: #14522A; }
.hv-t .rt { display: flex; align-items: baseline; gap: 14px; font-family: 'Inter', system-ui, sans-serif; }
.hv-t .rt > span, .hv-t a { font-size: 13px; font-weight: 600; color: #12803A; }
.hv-t .hint { color: #5B6B5F; }
.sw-wrap { position: relative; }
.sw { display: flex; gap: 12px; overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding-left: 16px; margin: 0 -16px; padding: 2px 16px 8px; -webkit-overflow-scrolling: touch; scrollbar-width: none; }
.sw::-webkit-scrollbar { display: none; }
.sw > * { flex: 0 0 auto; scroll-snap-align: start; }
.sw-btn { display: none; position: absolute; top: 50%; transform: translateY(-50%); width: 38px; height: 38px; border-radius: 50%; border: 1px solid #DCE7D3; cursor: pointer; z-index: 3;
  background-color: transparent; background-image: linear-gradient(#fff, #fff); color: #0A5C28; box-shadow: 0 6px 18px rgba(0,0,0,.15); align-items: center; justify-content: center; }
.sw-btn.l { left: -10px; } .sw-btn.r { right: -10px; }

/* promo cards */
.pcard { position: relative; width: min(290px, 76vw); height: 96px; border-radius: 18px; overflow: hidden; display: flex; align-items: center; gap: 12px; padding: 0 14px; }
.pcard.g { color: #fff; background-color: transparent; background-image: linear-gradient(135deg, #12803A, #0A4D22); }
.pcard.c { color: #14522A; border: 1px solid #E5D6A6; background-color: transparent; background-image: linear-gradient(135deg, #FFF7DA, #F4E7B4); }
.pcard .ic { flex: 0 0 auto; width: 52px; height: 52px; border-radius: 50%; display: flex; align-items: center; justify-content: center; }
.pcard.g .ic { border: 1.5px solid rgba(255,255,255,.7); color: #fff; }
.pcard.c .ic { border: 1.5px solid #C9A24D; color: #B8862B; }
.pcard b { display: block; font-family: ${SERIF}; font-size: 17px; line-height: 1.2; font-weight: 700; }
.pcard small { display: block; margin-top: 3px; font-size: 12.5px; opacity: .92; }
.pcard .go { margin-left: auto; flex: 0 0 auto; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #fff;
  background-color: transparent; background-image: linear-gradient(135deg, #14903F, #0A5C28); }

/* age filter */
.agebar { display: flex; align-items: center; gap: 10px; }
.agebar > b { flex: 0 0 auto; font-family: ${SERIF}; font-size: 17px; color: #14522A; padding-left: 0; }
.agechip { height: 40px; padding: 0 18px; border-radius: 999px; display: flex; align-items: center; font-size: 14px; font-weight: 600; white-space: nowrap; color: #1B3A26; border: 1px solid #DCE7D3;
  background-color: transparent; background-image: linear-gradient(#fff, #fff); }
.agechip.on { color: #fff; border-color: transparent; background-image: linear-gradient(135deg, #14903F, #0A5C28); }

/* temple tiles */
.tile { width: 112px; }
.tile .pic { display: block; width: 112px; height: 70px; border-radius: 14px; overflow: hidden; border: 1px solid #DCE7D3; }
.tile .pic svg { display: block; width: 100%; height: 100%; }
.tile .lb { display: flex; align-items: center; justify-content: space-between; gap: 4px; margin: -12px 6px 0; position: relative; height: 26px; padding: 0 8px; border-radius: 999px; font-size: 12px; font-weight: 600; color: #12301F;
  background-color: transparent; background-image: linear-gradient(#fff, #fff); box-shadow: 0 4px 10px -4px rgba(0,0,0,.3); }
.tile .lb span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

/* featured circles */
.st { width: 66px; text-align: center; }
.st i { display: block; width: 66px; height: 66px; border-radius: 50%; padding: 3px; background-color: transparent; background-image: linear-gradient(135deg, #E7C773, #14903F); }
.st i span { display: block; width: 100%; height: 100%; border-radius: 50%; border: 2px solid #fff; overflow: hidden; background-color: #EEE; }
.st em, .mc-ph em { display: block; width: 100%; height: 100%; background-size: cover; background-position: center top; }

/* match cards */
.mc { position: relative; width: min(300px, 80vw); display: flex; gap: 12px; padding: 10px; border-radius: 18px; border: 1px solid #DCE7D3;
  background-color: transparent; background-image: linear-gradient(#fff, #fff); box-shadow: 0 8px 22px -16px rgba(14,80,36,.45); }
.mc-ph { position: relative; flex: 0 0 84px; height: 112px; border-radius: 14px; overflow: hidden; background-color: #E7EFE2; }
.mc-link { position: absolute; inset: 0; z-index: 1; }
.mc-body { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.mc-nm { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; font-size: 15px; font-weight: 700; color: #12301F; }
.mc-v { display: inline-flex; align-items: center; gap: 3px; height: 20px; padding: 0 7px; border-radius: 999px; font-size: 10.5px; font-weight: 700; color: #0A5C28;
  background-color: transparent; background-image: linear-gradient(#E3F4E6, #E3F4E6); }
.mc-ln { display: flex; align-items: center; gap: 6px; margin-top: 4px; font-size: 12.5px; color: #4B5E50; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mc-ln svg { flex: 0 0 auto; color: #12803A; }
.mc-btn { position: relative; z-index: 2; margin-top: auto; height: 38px; border: 0; border-radius: 10px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px; font-family: inherit; font-weight: 700; font-size: 13.5px; color: #fff;
  background-color: transparent; background-image: linear-gradient(135deg, #14903F, #0A5C28); }

/* trust strip */
.trust { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 8px; padding: 14px 12px; border-radius: 18px; border: 1px solid #D5E6CB;
  background-color: transparent; background-image: linear-gradient(#EEF6E6, #EEF6E6); }
.trust div { display: flex; align-items: center; gap: 8px; font-size: 12.5px; font-weight: 600; line-height: 1.3; color: #1B3A26; }
.trust svg { flex: 0 0 auto; color: #12803A; }

/* stories */
.sq { width: min(310px, 82vw); display: flex; gap: 12px; align-items: center; padding: 10px; border-radius: 18px; border: 1px solid #E5DCC0; color: #12301F;
  background-color: transparent; background-image: linear-gradient(#FFFDF4, #FFFDF4); }
.sq i { flex: 0 0 auto; width: 84px; height: 84px; border-radius: 12px; background-size: cover; background-position: center; background-color: #EEE; }
.sq p { margin: 0; font-family: ${SERIF}; font-style: italic; font-size: 13.5px; line-height: 1.45; }
.sq small { display: block; margin-top: 6px; font-size: 12px; font-weight: 600; color: #5B6B5F; }

/* steps */
.steps { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; text-align: center; }
.step i { display: flex; width: 50px; height: 50px; margin: 0 auto 8px; border-radius: 50%; align-items: center; justify-content: center; color: #0A5C28;
  background-color: transparent; background-image: linear-gradient(#DDF0D8, #CBE6C6); }
.step b { display: block; font-size: 12.5px; color: #12301F; }
.step small { display: block; margin-top: 2px; font-size: 11px; line-height: 1.3; color: #5B6B5F; }

/* cta */
.hv-cta { position: relative; overflow: hidden; display: flex; align-items: center; gap: 14px; flex-wrap: wrap; padding: 20px; border-radius: 20px; color: #fff;
  background-color: transparent; background-image: linear-gradient(135deg, #0E6B2F, #093F1C); }
.hv-cta .rings { flex: 0 0 auto; }
.hv-cta .tx { flex: 1 1 200px; min-width: 0; }
.hv-cta b { display: block; font-family: ${SERIF}; font-weight: 700; font-size: 21px; line-height: 1.2; }
.hv-cta em { display: block; margin-top: 4px; font-family: ${SERIF}; font-size: 14px; color: #F0D585; }
.hv-cta .btn { flex: 0 0 auto; display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-height: 46px; padding: 0 22px; border-radius: 999px; font-weight: 700; font-size: 14.5px; color: #3a2a00;
  background-color: transparent; background-image: linear-gradient(135deg, #F7DF8C, #D9A93A); }

@media (min-width: 900px) {
  .hv-in { padding: 0 20px; }
  .hv-top-in { padding-bottom: 46px; }
  .hv-top-bg { left: auto; right: 0; bottom: 0; height: auto; width: 58%; background-position: 82% 20%;
    -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 42%); mask-image: linear-gradient(90deg, transparent 0%, #000 42%); }
  .hv-top-in { padding-top: 56px; }
  .hv-h1 { font-size: 52px; max-width: 50%; } .hv-h1 em { font-size: 60px; }
  .hv-tamil { font-size: 20px; max-width: 46%; }
  .hv-search { max-width: 640px; }
  .hv-seg { margin-left: 0; }
  .sw { margin: 0; padding: 2px 0 8px; scroll-padding-left: 0; }
  .tile, .tile .pic { width: 150px; } .tile .pic { height: 92px; }
  .pcard { width: 380px; height: 110px; }
  .mc { width: 340px; }
  .sq { width: 380px; }
  .trust { grid-template-columns: repeat(4, 1fr); }
  .steps { max-width: 760px; margin: 0 auto; }
  .hv-t .hint { display: none; }
}
@media (hover: hover) and (pointer: fine) { .sw-wrap.can .sw-btn { display: flex; } }
@media (prefers-reduced-motion: reduce) { .sw { scroll-behavior: auto; } }
`;

const Ic = ({ d, s = 22, w = 1.9 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);
const P_CHK = <path d="M5 12l4 4 10-10" />;
const P_HEART = <path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z" />;
const P_SHIELD = <><path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z" /><path d="M9 12l2 2 4-4" /></>;
const P_LOCK = <><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 018 0v3" /></>;
const P_WHEEL = <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="3" /><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4" /></>;
const P_PIN = <><path d="M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></>;
const P_SEARCH = <><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></>;
const P_USER = <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8" /></>;
const P_ARROW = <path d="M5 12h14M13 6l6 6-6 6" />;
const P_CHEV = <path d="M9 6l6 6-6 6" />;
const P_BAG = <><rect x="4" y="8" width="16" height="12" rx="2" /><path d="M9 8V6a3 3 0 016 0v2" /></>;
const P_FAMILY = <><circle cx="8" cy="8" r="3" /><circle cx="17" cy="9" r="2.5" /><path d="M2 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15 14.5c3 0 6 1.5 6 5.5" /></>;
const P_SEARCHDOC = <><circle cx="11" cy="11" r="6" /><path d="M20 20l-4.5-4.5" /></>;
const P_CHATB = <path d="M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12z" />;

const DEFAULT_CITIES = ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Tirunelveli", "Erode", "Vellore"];

// Builds a /search link the Search page + backend really understand
// (gender, age_min, age_max, location, community, allCommunities).
// allCommunities=true stops the backend from silently limiting results to the viewer's own community.
const searchUrl = (gender, extra = {}) => {
  const q = new URLSearchParams();
  if (gender) q.set("gender", gender);
  const e = { age_min: "18", age_max: "60", ...extra };
  Object.keys(e).forEach((k) => {
    if (e[k]) q.set(k, e[k]);
  });
  if (!e.community) q.set("allCommunities", "true");
  return `/search?${q.toString()}`;
};

const firstName = (n) => String(n || "Member").trim().split(/\s+/)[0];
const isBlur = (p) => p.should_blur_photo === true || p.should_blur_photos === true;
const photoOf = (p) => p.photo_url || initialsAvatar(p.name || "Member");

/* ---------- swipe row (scroll-snap; arrows for mouse users) ---------- */
function Swipe({ children }) {
  const ref = useRef(null);
  const [can, setCan] = useState(false);
  useEffect(() => {
    const check = () => {
      const el = ref.current;
      if (el) setCan(el.scrollWidth > el.clientWidth + 4);
    };
    check();
    window.addEventListener("resize", check);
    const t = setTimeout(check, 600);
    return () => {
      window.removeEventListener("resize", check);
      clearTimeout(t);
    };
  }, [children]);
  const go = (d) => {
    if (ref.current) ref.current.scrollBy({ left: d * ref.current.clientWidth * 0.8, behavior: "smooth" });
  };
  return (
    <div className={`sw-wrap${can ? " can" : ""}`}>
      <div className="sw" ref={ref}>{children}</div>
      <button type="button" className="sw-btn l" onClick={() => go(-1)} aria-label="Previous">
        <Ic d={<path d="M15 6l-6 6 6 6" />} s={20} w={2.4} />
      </button>
      <button type="button" className="sw-btn r" onClick={() => go(1)} aria-label="Next">
        <Ic d={<path d="M9 6l6 6-6 6" />} s={20} w={2.4} />
      </button>
    </div>
  );
}

function Section({ title, to, children }) {
  return (
    <section className="hv-sec">
      <h2 className="hv-t">
        {title}
        <span className="rt">
          {to ? <Link to={to}>See all →</Link> : null}
          <span className="hint">Swipe →</span>
        </span>
      </h2>
      {children}
    </section>
  );
}

/* ---------- temple tile art (vector, always sharp) ---------- */
const SKIES = [
  ["#FFD9A0", "#FFF3DA", "#9A5B2E"],
  ["#8EC5F0", "#E8F4FF", "#B07A4A"],
  ["#F6B9A0", "#FFE7D6", "#8C4A3A"],
  ["#BFE3C0", "#F1FAE9", "#7A6A3A"],
];

function Temple({ k, i }) {
  const [a, b, t] = SKIES[i % SKIES.length];
  const id = `tp${k}`;
  return (
    <svg viewBox="0 0 120 74" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <rect width="120" height="74" fill={`url(#${id})`} />
      <circle cx="96" cy="16" r="8" fill="#fff" opacity=".6" />
      <rect x="0" y="62" width="120" height="12" fill={t} opacity=".35" />
      <g fill={t}>
        <rect x="30" y="56" width="60" height="9" />
        <polygon points="34,56 86,56 82,48 38,48" />
        <polygon points="38,48 82,48 78,40 42,40" />
        <polygon points="42,40 78,40 74,32 46,32" />
        <polygon points="46,32 74,32 70,25 50,25" />
        <polygon points="50,25 70,25 66,19 54,19" />
        <polygon points="54,19 66,19 60,11" />
        <rect x="59.2" y="6" width="1.6" height="6" />
        <rect x="8" y="50" width="16" height="15" />
        <polygon points="8,50 24,50 20,42 12,42" />
        <polygon points="12,42 20,42 16,35" />
        <rect x="96" y="50" width="16" height="15" />
        <polygon points="96,50 112,50 108,42 100,42" />
        <polygon points="100,42 108,42 104,35" />
      </g>
      <g fill="#fff" opacity=".5">
        <rect x="56" y="58" width="8" height="7" rx="1" />
      </g>
    </svg>
  );
}

/* ---------------- HEADER (hero + search + Bride/Groom) ---------------- */
export function PremiumHeader({ settings, heroImage, heroSearch, setHeroSearch, onSearch }) {
  const set = (patch) => setHeroSearch({ ...heroSearch, ...patch });
  const tamil = settings.home_show_tamil !== "false" ? settings.home_tamil_subtitle : "";
  const words = String(settings.home_title || "Find Your Perfect Life Partner").trim().split(/\s+/);
  const head = words.length > 2 ? words.slice(0, -2).join(" ") : words.join(" ");
  const tail = words.length > 2 ? words.slice(-2).join(" ") : "";
  return (
    <header className="hv-top">
      <style>{CSS}</style>
      <div className="hv-top-bg" style={{ backgroundImage: heroImage ? `url(${heroImage})` : "none" }} />
      <div className="hv-in hv-top-in">
        <h1 className="hv-h1">
          {head}
          {tail ? <em>{tail}</em> : null}
        </h1>
        {tamil ? <p className="hv-tamil">{tamil}</p> : null}
        <div className="hv-heart" aria-hidden="true"><i /><Ic d={P_HEART} s={14} w={2.2} /><i /></div>
        <form className="hv-search" onSubmit={onSearch}>
          <Ic d={P_PIN} s={20} w={2.2} />
          <input
            type="text"
            aria-label="Search by city"
            placeholder="Search by City, e.g. Chennai"
            value={heroSearch.location}
            onChange={(e) => set({ location: e.target.value })}
          />
          <button type="submit" aria-label="Search"><Ic d={P_SEARCH} s={22} w={2.4} /></button>
        </form>
        <div className="hv-seg" role="group" aria-label="Looking for">
          <button type="button" className={heroSearch.lookingFor === "female" ? "on" : ""} onClick={() => set({ lookingFor: "female" })}>Bride</button>
          <button type="button" className={heroSearch.lookingFor === "male" ? "on" : ""} onClick={() => set({ lookingFor: "male" })}>Groom</button>
        </div>
      </div>
    </header>
  );
}

/* ---------------- PROMO CARDS + AGE FILTER ---------------- */
const AGES = [
  { l: "18 - 25", min: "18", max: "25" },
  { l: "26 - 30", min: "26", max: "30" },
  { l: "31 - 35", min: "31", max: "35" },
  { l: "36 - 40", min: "36", max: "40" },
  { l: "40+", min: "40", max: "70" },
];

export function PremiumBanners({ isLoggedIn, gender }) {
  return (
    <div className="hv-in">
      <section className="hv-sec" style={{ marginTop: 18 }}>
        <Swipe>
          <Link to={isLoggedIn ? "/profile" : "/register"} className="pcard g">
            <span className="ic"><Ic d={P_USER} s={28} w={1.7} /></span>
            <span><b>{isLoggedIn ? "Complete your profile" : "Create your profile"}</b><small>Get better matches</small></span>
            <span className="go"><Ic d={P_CHK} s={18} w={2.6} /></span>
          </Link>
          <Link to={isLoggedIn ? "/profile" : "/register"} className="pcard c">
            <span className="ic"><Ic d={P_WHEEL} s={28} w={1.5} /></span>
            <span><b>Know your 10 Porutham</b><small>Check compatibility</small></span>
            <span className="go"><Ic d={P_ARROW} s={18} w={2.4} /></span>
          </Link>
          <Link to="/subscription" className="pcard g">
            <span className="ic"><Ic d={P_SHIELD} s={28} w={1.7} /></span>
            <span><b>Go Premium</b><small>Contact details and horoscope</small></span>
            <span className="go"><Ic d={P_ARROW} s={18} w={2.4} /></span>
          </Link>
        </Swipe>
      </section>
      <section className="hv-sec" style={{ marginTop: 10 }}>
        <div className="agebar">
          <b>Filter by Age:</b>
          <div style={{ flex: 1, minWidth: 0 }}>
            <Swipe>
              <Link to={searchUrl(gender)} className="agechip on">All Ages</Link>
              {AGES.map((a) => (
                <Link key={a.l} to={searchUrl(gender, { age_min: a.min, age_max: a.max })} className="agechip">{a.l}</Link>
              ))}
            </Swipe>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ---------------- BROWSE (community, city): temple tiles ---------------- */
export function PremiumBrowse({ communities, settings, gender }) {
  const cities = (settings.home_cities || "").split(",").map((c) => c.trim()).filter(Boolean);
  const cityList = cities.length > 0 ? cities.slice(0, 14) : DEFAULT_CITIES;
  const comms = (communities || []).slice(0, 16);
  return (
    <div className="hv-in">
      {comms.length > 0 && (
        <Section title="Browse by Community" to={searchUrl(gender)}>
          <Swipe>
            {comms.map((c, i) => (
              <Link key={c.slug} className="tile" to={searchUrl(gender, { community: c.slug })}>
                <span className="pic"><Temple k={`c${i}`} i={i} /></span>
                <span className="lb"><span>{c.name}</span><Ic d={P_CHEV} s={14} w={2.4} /></span>
              </Link>
            ))}
          </Swipe>
        </Section>
      )}
      <Section title="Browse by City" to={searchUrl(gender)}>
        <Swipe>
          {cityList.map((c, i) => (
            <Link key={c} className="tile" to={searchUrl(gender, { location: c })}>
              <span className="pic"><Temple k={`t${i}`} i={i + 1} /></span>
              <span className="lb"><span>{c}</span><Ic d={P_CHEV} s={14} w={2.4} /></span>
            </Link>
          ))}
        </Swipe>
      </Section>
    </div>
  );
}

/* ---------------- FEATURED MEMBERS (circles) ---------------- */
export function PremiumNewToday({ profiles }) {
  const list = (profiles || []).filter((p) => p && p.id && !p.hidden_by_owner).slice(0, 12);
  if (list.length === 0) return null;
  return (
    <div className="hv-in">
      <Section title="Featured Members">
        <Swipe>
          {list.map((p) => (
            <Link key={p.id} className="st" to={`/profile/${p.id}`} aria-label={`${firstName(p.name)}'s profile`}>
              <i>
                <span>
                  <em style={{ backgroundImage: `url(${photoOf(p)})`, filter: isBlur(p) ? "blur(6px)" : "none" }} />
                </span>
              </i>
            </Link>
          ))}
        </Swipe>
      </Section>
    </div>
  );
}

/* ---------------- RECOMMENDED FOR YOU (compact cards) ---------------- */
export function PremiumRecommended({ profiles }) {
  const list = (profiles || []).filter((p) => p && p.id && !p.hidden_by_owner).slice(0, 8);
  if (list.length === 0) return null;
  return (
    <div className="hv-in">
      <Section title="Recommended for you" to="/recommendations">
        <Swipe>
          {list.map((p) => {
            const score = p.match_score ? Math.round(p.match_score) : null;
            return (
              <div className="mc" key={p.id}>
                <div className="mc-ph">
                  <em style={{ backgroundImage: `url(${photoOf(p)})`, filter: isBlur(p) ? "blur(10px)" : "none", transform: isBlur(p) ? "scale(1.1)" : "none" }} />
                  <Link to={`/profile/${p.id}`} className="mc-link" aria-label={`Open ${firstName(p.name)}'s profile`} />
                </div>
                <div className="mc-body">
                  <div className="mc-nm">
                    {firstName(p.name)}{p.age ? `, ${p.age}` : ""}
                    {score !== null ? <span className="mc-v">{score}% match</span> : null}
                  </div>
                  {p.location ? <div className="mc-ln"><Ic d={P_PIN} s={14} w={2} />{p.location}</div> : null}
                  {p.occupation || p.education ? <div className="mc-ln"><Ic d={P_BAG} s={14} w={2} />{p.occupation || p.education}</div> : null}
                  <Link to={`/profile/${p.id}`} className="mc-btn">View profile</Link>
                </div>
              </div>
            );
          })}
        </Swipe>
      </Section>
    </div>
  );
}

/* ---------------- MATCHES FOR YOU (compact cards) ---------------- */
export function PremiumMatches({ profiles, onLike, busy, isLoggedIn, gender }) {
  const list = (profiles || []).filter((p) => p && p.id && !p.hidden_by_owner).slice(0, 12);
  if (list.length === 0) return null;
  return (
    <div className="hv-in">
      <Section title="Matches for you" to={searchUrl(gender)}>
        <Swipe>
          {list.map((p) => (
            <div className="mc" key={p.id}>
              <div className="mc-ph">
                <em style={{ backgroundImage: `url(${photoOf(p)})`, filter: isBlur(p) ? "blur(10px)" : "none", transform: isBlur(p) ? "scale(1.1)" : "none" }} />
                <Link to={`/profile/${p.id}`} className="mc-link" aria-label={`Open ${firstName(p.name)}'s profile`} />
              </div>
              <div className="mc-body">
                <div className="mc-nm">
                  {firstName(p.name)}{p.age ? `, ${p.age}` : ""}
                  {p.is_verified ? <span className="mc-v"><Ic d={P_CHK} s={10} w={3.2} />Verified</span> : null}
                </div>
                {p.location ? <div className="mc-ln"><Ic d={P_PIN} s={14} w={2} />{p.location}</div> : null}
                {p.occupation || p.education ? <div className="mc-ln"><Ic d={P_BAG} s={14} w={2} />{p.occupation || p.education}</div> : null}
                <button type="button" className="mc-btn" disabled={busy} onClick={() => onLike(p)}>
                  <Ic d={P_HEART} s={15} w={2.4} />{isLoggedIn ? "Send Interest" : "Login to connect"}
                </button>
              </div>
            </div>
          ))}
        </Swipe>
      </Section>
    </div>
  );
}

/* ---------------- TRUST STRIP / STORIES / STEPS / CTA ---------------- */
const TRUST = [
  { t: "100% Secure & Trusted", p: P_SHIELD },
  { t: "Verified Profiles", p: P_FAMILY },
  { t: "Your Privacy Our Priority", p: P_LOCK },
  { t: "Made for Families", p: P_HEART },
];

export function PremiumWhy() {
  return (
    <div className="hv-in">
      <section className="hv-sec">
        <div className="trust">
          {TRUST.map((f) => (
            <div key={f.t}><Ic d={f.p} s={26} w={1.8} />{f.t}</div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function PremiumStories({ stories }) {
  const list = (stories || []).slice(0, 8);
  if (list.length === 0) return null;
  return (
    <div className="hv-in">
      <Section title="Success Stories" to="/success-stories">
        <Swipe>
          {list.map((s, i) => {
            const text = s.story ? (s.story.length > 90 ? s.story.substring(0, 90) + "..." : s.story) : "Found their perfect match!";
            return (
              <Link className="sq" key={s.id || i} to="/success-stories">
                <i style={{ backgroundImage: `url(${s.photo_url || initialsAvatar(s.couple_names || "Happy Couple")})` }} />
                <div>
                  <p>&ldquo;{text}&rdquo;</p>
                  <small>– {s.couple_names || "Happy Couple"}</small>
                </div>
              </Link>
            );
          })}
        </Swipe>
      </Section>
    </div>
  );
}

const STEPS = [
  { t: "1. Register", d: "Create your profile", p: P_USER },
  { t: "2. Search", d: "Find your match", p: P_SEARCHDOC },
  { t: "3. Connect", d: "Express interest", p: P_CHATB },
  { t: "4. Get Married", d: "Start a new life", p: P_HEART },
];

export function PremiumSteps() {
  return (
    <div className="hv-in">
      <section className="hv-sec">
        <h2 className="hv-t">How it Works</h2>
        <div className="steps">
          {STEPS.map((s) => (
            <div className="step" key={s.t}>
              <i><Ic d={s.p} s={24} w={2} /></i>
              <b>{s.t}</b>
              <small>{s.d}</small>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function PremiumCta({ isLoggedIn, name }) {
  return (
    <div className="hv-in" style={{ paddingBottom: 30 }}>
      <section className="hv-sec">
        <div className="hv-cta">
          <svg className="rings" width="54" height="40" viewBox="0 0 54 40" fill="none" aria-hidden="true">
            <circle cx="18" cy="24" r="13" stroke="#F0D585" strokeWidth="3.5" />
            <circle cx="35" cy="24" r="13" stroke="#D9A93A" strokeWidth="3.5" />
            <path d="M14 6l4-4 4 4-4 5z" fill="#F7DF8C" />
          </svg>
          <div className="tx">
            <b>Your Perfect Match Awaits&hellip;</b>
            <em>Join {name || "us"} Today!</em>
          </div>
          <Link to={isLoggedIn ? "/search" : "/register"} className="btn">
            {isLoggedIn ? "Browse Profiles" : "Register Free"}<Ic d={P_ARROW} s={16} w={2.4} />
          </Link>
        </div>
      </section>
    </div>
  );
}

/* ---------------- FLOATING NOTICE (offer / event / message, set in Admin Settings → Homepage) ---------------- */
const FLOAT_ICON = { offer: "🎁", event: "📅", message: "📢" };

const floatKey = (st) => `vh_float_${st.home_float_type || "message"}_${(st.home_float_title || "") + (st.home_float_text || "") + (st.home_float_image || "")}`;

export function PremiumFloatNotice({ settings }) {
  const [hidden, setHidden] = useState(true);
  const st = settings || {};
  const key = floatKey(st);

  useEffect(() => {
    let closed = false;
    try { closed = localStorage.getItem(key) === "1"; } catch {}
    setHidden(closed);
  }, [key]);

  if (st.home_float_enabled !== "true" || hidden) return null;
  if (!st.home_float_title && !st.home_float_text) return null;

  const today = new Date().toISOString().slice(0, 10);
  if (st.home_float_start && today < st.home_float_start) return null;
  if (st.home_float_end && today > st.home_float_end) return null;

  const type = st.home_float_type || "message";
  const left = st.home_float_pos === "left";
  const link = st.home_float_link || "";
  const external = /^https?:\/\//i.test(link);

  const close = () => {
    setHidden(true);
    try { localStorage.setItem(key, "1"); } catch {}
  };

  const btn = link && st.home_float_btn ? (
    external ? (
      <a href={link} target="_blank" rel="noopener noreferrer" className="hp-fn-btn">{st.home_float_btn}</a>
    ) : (
      <Link to={link} className="hp-fn-btn">{st.home_float_btn}</Link>
    )
  ) : null;

  return (
    <div className="hp-fn" style={left ? { left: 16 } : { right: 16 }} role="status">
      <style>{`
.hp-fn { position: fixed; bottom: 20px; z-index: 60; width: min(340px, calc(100vw - 32px)); box-sizing: border-box; display: flex; gap: 12px; align-items: flex-start;
  padding: 14px 40px 14px 14px; border-radius: 18px; background-color: transparent; background-image: linear-gradient(rgba(255,252,246,.96), rgba(255,248,236,.96));
  border: 1px solid ${LINE}; box-shadow: 0 18px 44px -14px rgba(0,0,0,.35); animation: hpFnIn .5s ease both, hpFnBob 4s ease-in-out 1s infinite; color: ${INK}; }
.hp-fn .ic { width: 42px; height: 42px; flex: 0 0 auto; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 22px;
  background-color: transparent; background-image: ${BRAND}; }
.hp-fn .pic { width: 84px; height: 84px; flex: 0 0 auto; border-radius: 12px; object-fit: cover; }
.hp-fn strong { display: block; font-size: 15px; line-height: 1.3; color: ${ACC_DARK}; }
.hp-fn p { margin: 3px 0 0; font-size: 13px; line-height: 1.5; color: ${MUTED}; }
.hp-fn .when { display: inline-block; margin-top: 4px; font-size: 12px; font-weight: 700; color: ${GOLD}; }
.hp-fn-btn { display: inline-block; margin-top: 8px; padding: 7px 14px; border-radius: 999px; font-size: 13px; font-weight: 700; text-decoration: none; color: #fff;
  background-color: transparent; background-image: ${BRAND}; }
.hp-fn .x { position: absolute; top: 8px; right: 8px; width: 28px; height: 28px; border-radius: 50%; border: 0; cursor: pointer; font-size: 16px; line-height: 1;
  background-color: transparent; background-image: linear-gradient(rgba(0,0,0,.06), rgba(0,0,0,.06)); color: ${INK}; }
@keyframes hpFnIn { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: none; } }
@keyframes hpFnBob { 0%, 100% { translate: 0 0; } 50% { translate: 0 -6px; } }
@media (max-width: 640px) { .hp-fn { bottom: 76px; } }
@media (prefers-reduced-motion: reduce) { .hp-fn { animation: none; } }
      `}</style>
      {st.home_float_image ? (
        <img className="pic" src={st.home_float_image} alt="" loading="lazy" />
      ) : (
        <div className="ic">{FLOAT_ICON[type] || "📢"}</div>
      )}
      <div style={{ minWidth: 0 }}>
        {st.home_float_title && <strong>{st.home_float_title}</strong>}
        {st.home_float_text && <p>{st.home_float_text}</p>}
        {type === "event" && st.home_float_end && <span className="when">📅 {st.home_float_end}</span>}
        {btn}
      </div>
      <button type="button" className="x" onClick={close} aria-label="Close">×</button>
    </div>
  );
}
