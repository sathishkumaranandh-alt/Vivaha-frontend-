import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { initialsAvatar } from "../utils/avatar";

// Home page: clean white look (Option 12) + app-style bottom tab bar (Option 15).
// Pure presentation: all data / handlers come from Home.js.

const GOLD = "var(--vg-gold, #B8862B)";
const INK = "var(--vg-text, #14201A)";
const MUTED = "var(--vg-muted, #6B756F)";
const ACC_DARK = "var(--vg-accent-dark, #0A5C28)";
const BRAND = "var(--vg-brand, linear-gradient(135deg, #14903F, #0A5C28))";
const LINE = "var(--vg-border, #E4E9E5)";

const CSS = `
.hv { overflow-x: hidden; font-family: 'Inter', system-ui, sans-serif; color: #14201A; }
.hv * { box-sizing: border-box; }
:where(.hv) a { text-decoration: none; color: inherit; }
.hv-in { max-width: 1120px; margin: 0 auto; padding: 0 16px; }

/* hero */
.hv-top { padding: 22px 0 6px; }
.hv-eb { font-size: 12px; letter-spacing: 2px; font-weight: 700; color: #0E7A38; text-transform: uppercase; }
.hv .hv-h1 { margin: 8px 0 8px; font-family: 'Inter', system-ui, sans-serif; font-size: 33px !important; line-height: 1.1; font-weight: 800; letter-spacing: -1px; color: #14201A; }
.hv .hv-h1 b { color: #0E7A38; font-weight: 800; }
.hv-sub { margin: 0; font-size: 14px; line-height: 1.5; color: #6B756F; }
.hv-tamil { margin: 6px 0 0; font-size: 14px; font-weight: 600; color: #14201A; }
.hv-search { display: flex; flex-direction: column; margin: 18px 0 0; padding: 6px; border: 1.5px solid #E4E9E5; border-radius: 18px;
  background-color: transparent; background-image: linear-gradient(#fff, #fff); }
.hv-fld { display: flex; align-items: center; gap: 10px; padding: 0 12px; height: 50px; border-bottom: 1px solid #EEF1EE; color: #6B756F; }
.hv-fld svg { flex: 0 0 auto; color: #0E7A38; }
.hv-fld input, .hv-fld select { flex: 1 1 0; width: auto; min-width: 0; height: 100%; margin: 0 !important; padding: 0; border: 0; outline: 0; box-shadow: none; border-radius: 0; text-align: left;
  -webkit-appearance: none; appearance: none; background-color: transparent; background-image: none; font-family: inherit; font-size: 15px; color: #14201A; }
.hv-seg { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; padding: 8px 0 4px; }
.hv-seg button { width: auto; margin: 0; height: 44px; padding: 0 12px; border: 0; border-radius: 12px; cursor: pointer; font-family: inherit; font-weight: 600; font-size: 14.5px; color: #14201A;
  background-color: transparent; background-image: linear-gradient(#F3F6F3, #F3F6F3); }
.hv-seg button.on { color: #fff; background-image: linear-gradient(#0E7A38, #0E7A38); }
.hv-go { width: auto; margin: 6px 0 2px; height: 50px; padding: 0 12px; border: 0; border-radius: 14px; cursor: pointer; font-family: inherit; font-weight: 700; font-size: 15.5px; color: #fff;
  display: flex; align-items: center; justify-content: center; gap: 8px; background-color: transparent; background-image: linear-gradient(#14201A, #14201A); }

/* sections */
.hv-sec { margin-top: 26px; }
.hv .hv-t { display: flex; justify-content: space-between; align-items: baseline; margin: 0 0 12px; font-family: 'Inter', system-ui, sans-serif; font-size: 19px !important; font-weight: 700; color: #14201A; }
.hv-t .rt { display: flex; align-items: baseline; gap: 12px; }
.hv-t .rt > span, .hv-t a { font-size: 13px; font-weight: 600; color: #0E7A38; }
.hv-t .hint { color: #6B756F; }
.sw-wrap { position: relative; }
.sw { display: flex; gap: 10px; overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding-left: 16px; margin: 0 -16px; padding: 2px 16px 8px; -webkit-overflow-scrolling: touch; scrollbar-width: none; }
.sw::-webkit-scrollbar { display: none; }
.sw > * { flex: 0 0 auto; scroll-snap-align: start; }
.sw-btn { display: none; position: absolute; top: 50%; transform: translateY(-50%); width: 38px; height: 38px; border-radius: 50%; border: 1px solid #E4E9E5; cursor: pointer; z-index: 3;
  background-color: transparent; background-image: linear-gradient(#fff, #fff); color: #14201A; box-shadow: 0 6px 18px rgba(0,0,0,.12); align-items: center; justify-content: center; }
.sw-btn.l { left: -10px; } .sw-btn.r { right: -10px; }

/* chips */
.chip { display: inline-flex; align-items: center; height: 40px; padding: 0 17px; border-radius: 999px; font-size: 13.5px; font-weight: 600; white-space: nowrap; color: #14201A; border: 1.5px solid #E4E9E5;
  background-color: transparent; background-image: linear-gradient(#fff, #fff); }
.chip.on { color: #fff; border-color: #0E7A38; background-image: linear-gradient(#0E7A38, #0E7A38); }
.chip svg { margin-right: 6px; color: #0E7A38; }

/* community grid */
.cm { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px 6px; text-align: center; }
.cm a b { display: flex; width: 58px; height: 58px; margin: 0 auto 6px; border-radius: 50%; align-items: center; justify-content: center; font-family: Georgia, 'Times New Roman', serif; font-size: 22px; color: #0E7A38;
  background-color: transparent; background-image: linear-gradient(#EAF5EC, #EAF5EC); }
.cm a span { display: block; font-size: 12px; font-weight: 600; line-height: 1.25; color: #14201A; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: 0 2px; }

/* profile grid */
.g { display: grid; grid-template-columns: 1fr 1fr; gap: 14px 12px; }
.c { position: relative; min-width: 0; }
.c .ph { position: relative; height: 200px; border-radius: 16px; overflow: hidden; background-color: #EEF1EE; }
.c .ph em { display: block; width: 100%; height: 100%; background-size: cover; background-position: center top; }
.c .ph .tg { position: absolute; top: 8px; left: 8px; z-index: 2; display: inline-flex; align-items: center; gap: 3px; height: 22px; padding: 0 8px; border-radius: 999px; font-size: 10.5px; font-weight: 700; color: #0A5C28;
  background-color: transparent; background-image: linear-gradient(#fff, #fff); }
.c .ph .tg.m { color: #fff; background-image: linear-gradient(#0E7A38, #0E7A38); left: auto; right: 8px; }
.c .lk { position: absolute; inset: 0; z-index: 1; }
.c b { display: block; margin-top: 8px; font-size: 14.5px; font-weight: 700; color: #14201A; }
.c small { display: block; margin-top: 1px; font-size: 12.5px; color: #6B756F; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.c .ab { width: 100%; margin: 8px 0 0; height: 38px; padding: 0 8px; border: 1.5px solid #0E7A38; border-radius: 11px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px; font-family: inherit; font-weight: 700; font-size: 13px; color: #0E7A38;
  background-color: transparent; background-image: linear-gradient(#fff, #fff); }
.c .ab.pr { color: #fff; background-image: linear-gradient(#0E7A38, #0E7A38); }
.c .ab:disabled { opacity: .6; }
.g.rec .c:nth-child(n+5) { display: none; }

/* featured circles */
.st { width: 64px; text-align: center; }
.st i { display: block; width: 64px; height: 64px; border-radius: 50%; padding: 3px; background-color: transparent; background-image: linear-gradient(135deg, #CFE8D4, #0E7A38); }
.st i span { display: block; width: 100%; height: 100%; border-radius: 50%; border: 2px solid #fff; overflow: hidden; background-color: #EEF1EE; }
.st em { display: block; width: 100%; height: 100%; background-size: cover; background-position: center top; }

/* members strip */
.hv-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; text-align: center; margin-top: 20px; padding: 14px 0; border-top: 1px solid #E4E9E5; border-bottom: 1px solid #E4E9E5; }
.hv-stats b { display: block; font-size: 18px; font-weight: 800; color: #0E7A38; }
.hv-stats span { display: block; margin-top: 2px; font-size: 10.5px; font-weight: 600; color: #6B756F; }

/* photo banner (crisp, no overlay) */
.hv-photo { position: relative; margin-top: 16px; height: 230px; border-radius: 20px; overflow: hidden; background-color: #EEF1EE; background-size: cover; background-position: 78% 18%; }
.hv-photo span { position: absolute; left: 12px; bottom: 12px; display: inline-flex; align-items: center; gap: 6px; height: 32px; padding: 0 14px; border-radius: 999px; font-size: 12.5px; font-weight: 700; color: #0A5C28;
  background-color: transparent; background-image: linear-gradient(#fff, #fff); box-shadow: 0 6px 16px -8px rgba(0,0,0,.4); }

/* promo row */
.pcard { position: relative; width: min(282px, 78vw); display: flex; align-items: center; gap: 12px; padding: 14px; border-radius: 18px; }
.pcard.g1 { color: #fff; background-color: transparent; background-image: linear-gradient(135deg, #0E7A38, #0A5C28); }
.pcard.g2 { color: #14201A; border: 1.5px solid #E4E9E5; background-color: transparent; background-image: linear-gradient(#fff, #fff); }
.pcard .ic { flex: 0 0 auto; width: 46px; height: 46px; border-radius: 14px; display: flex; align-items: center; justify-content: center; }
.pcard.g1 .ic { background-color: transparent; background-image: linear-gradient(rgba(255,255,255,.18), rgba(255,255,255,.18)); }
.pcard.g2 .ic { color: #0E7A38; background-color: transparent; background-image: linear-gradient(#EAF5EC, #EAF5EC); }
.pcard b { display: block; font-size: 15px; font-weight: 700; line-height: 1.25; }
.pcard small { display: block; margin-top: 2px; font-size: 12.5px; opacity: .85; }
.pcard .go { margin-left: auto; flex: 0 0 auto; opacity: .9; }

/* stats */
.stat { display: flex; padding: 18px 0; text-align: center; border-top: 1px solid #E4E9E5; border-bottom: 1px solid #E4E9E5; }
.stat div { flex: 1; min-width: 0; }
.stat b { display: block; font-size: 18px; font-weight: 800; color: #0E7A38; }
.stat small { display: block; margin-top: 2px; font-size: 11.5px; color: #6B756F; }

/* stories */
.sq { width: min(310px, 82vw); display: flex; gap: 12px; align-items: center; padding: 12px; border-radius: 18px; border: 1.5px solid #E4E9E5; color: #14201A;
  background-color: transparent; background-image: linear-gradient(#fff, #fff); }
.sq i { flex: 0 0 auto; width: 76px; height: 76px; border-radius: 14px; background-size: cover; background-position: center; background-color: #EEF1EE; }
.sq p { margin: 0; font-size: 13.5px; line-height: 1.5; font-style: italic; }
.sq small { display: block; margin-top: 6px; font-size: 12px; font-weight: 600; color: #6B756F; font-style: normal; }

/* steps */
.steps { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; text-align: center; }
.step i { display: flex; width: 48px; height: 48px; margin: 0 auto 8px; border-radius: 50%; align-items: center; justify-content: center; color: #0E7A38; background-color: transparent; background-image: linear-gradient(#EAF5EC, #EAF5EC); }
.step b { display: block; font-size: 12.5px; color: #14201A; }
.step small { display: block; margin-top: 2px; font-size: 11px; line-height: 1.3; color: #6B756F; }

/* cta */
.hv-cta { display: flex; flex-direction: column; align-items: flex-start; padding: 22px; border-radius: 20px; color: #fff; background-color: transparent; background-image: linear-gradient(135deg, #0E7A38, #0A5C28); }
.hv-cta b { font-size: 21px; line-height: 1.2; font-weight: 800; }
.hv-cta em { display: block; margin-top: 4px; font-style: normal; font-size: 14px; opacity: .9; }
.hv-cta .btn { display: inline-flex; align-items: center; gap: 6px; margin-top: 14px; min-height: 44px; padding: 0 22px; border-radius: 12px; font-weight: 700; font-size: 14.5px; color: #0E7A38;
  background-color: transparent; background-image: linear-gradient(#fff, #fff); }

/* bottom tab bar (phones/tablets only) */
.hv-tabs { position: fixed; left: 0; right: 0; bottom: 0; z-index: 70; height: 62px; display: flex; padding-bottom: env(safe-area-inset-bottom, 0); border-top: 1px solid #E4E9E5;
  background-color: transparent; background-image: linear-gradient(#fff, #fff); }
.hv-tabs a { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; font-size: 10.5px; font-weight: 600; color: #8A938C; }
.hv-tabs a.on { color: #0E7A38; }
.hv-tabs a.on svg { stroke-width: 2.4; }
.hv-pad { height: 74px; }
.hv .hp-fn { bottom: 76px !important; }

@media (min-width: 900px) {
  .hv-top { padding: 52px 0 10px; text-align: center; }
  .hv .hv-h1 { font-size: 54px !important; }
  .hv-sub { font-size: 16px; }
  .hv-search { max-width: 760px; margin-left: auto; margin-right: auto; flex-direction: row; flex-wrap: wrap; align-items: center; text-align: left; }
  .hv-fld { flex: 1 1 200px; border-bottom: 0; border-right: 1px solid #EEF1EE; }
  .hv-seg { flex: 1 1 220px; padding: 0 8px; }
  .hv-go { flex: 0 0 auto; padding: 0 28px; margin: 0; }
  .sw { margin: 0; padding: 2px 0 8px; scroll-padding-left: 0; }
  .cm { grid-template-columns: repeat(8, 1fr); }
  .g { grid-template-columns: repeat(4, 1fr); }
  .c .ph { height: 250px; }
  .g.rec .c:nth-child(n+5) { display: block; }
  .steps { max-width: 760px; margin: 0 auto; }
  .hv-tabs, .hv-pad { display: none; }
  .hv .hp-fn { bottom: 20px !important; }
  .hv-t .hint { display: none; }
  .hv-photo { height: 340px; max-width: 760px; margin-left: auto; margin-right: auto; background-position: 70% 22%; }
  .hv-stats b { font-size: 24px; } .hv-stats span { font-size: 12px; }
}
@media (max-width: 899px) { .hv .hp-fn { max-width: calc(100vw - 32px); } }

/* ===== Home-only (html.hv-on is set by Home.js): ignore the Admin Site Theme, plain white page ===== */
html.hv-on, html.hv-on body, html.hv-on #root { background-color: #fff !important; background-image: none !important; }
html.hv-on body::before, html.hv-on body::after { display: none !important; content: none !important; }
html.hv-on .vivaha-app, html.hv-on .vivaha-main { background: transparent !important; }
/* site nav + footer follow the Home look */
html.hv-on nav.vg-nav { background-color: #fff !important; background-image: none !important; -webkit-backdrop-filter: none !important; backdrop-filter: none !important;
  border: 0 !important; border-bottom: 1px solid #E4E9E5 !important; border-radius: 0 !important; box-shadow: none !important; width: 100% !important; max-width: none !important; margin: 0 !important; top: 0 !important; padding: 8px 16px !important; }
html.hv-on nav.vg-nav .vg-nav-circle { background-color: transparent !important; background-image: linear-gradient(135deg, #0E7A38, #0A5C28) !important; color: #fff !important; box-shadow: none !important; }
html.hv-on nav.vg-nav .vg-nav-circle + div > div:first-child { color: #14201A !important; }
html.hv-on nav.vg-nav .vg-nav-sub { color: #0E7A38 !important; }
html.hv-on nav.vg-nav button { color: #14201A !important; }
html.hv-on .vg-strip { background-color: transparent !important; background-image: none !important; border: 0 !important; border-radius: 0 !important; box-shadow: none !important; margin: 18px auto 0 !important; padding: 6px 16px !important; }
html.hv-on .vg-strip .vg-strip-div { display: none !important; }
html.hv-on .vg-strip > div { gap: 4px 22px !important; }
html.hv-on .vg-strip span { color: #6B756F !important; font-size: 13px !important; }
html.hv-on footer.vg-foot { background-color: transparent !important; background-image: linear-gradient(#F3F6F3, #F3F6F3) !important; border: 1px solid #E4E9E5 !important; border-radius: 20px !important; box-shadow: none !important;
  color: #14201A !important; padding: 20px 18px 14px !important; margin: 8px auto 14px !important; }
html.hv-on footer.vg-foot .vg-foot-cols { grid-template-columns: 1fr 1fr !important; gap: 16px 20px !important; margin-bottom: 14px !important; }
html.hv-on footer.vg-foot .vg-foot-cols > div:nth-child(1), html.hv-on footer.vg-foot .vg-foot-cols > div:nth-child(5) { grid-column: 1 / -1; }
html.hv-on footer.vg-foot .vg-foot-cols > div:nth-child(3) { display: none !important; }
html.hv-on footer.vg-foot .vg-foot-x { display: none !important; }
html.hv-on footer.vg-foot * { color: #14201A !important; }
html.hv-on footer.vg-foot h4 { color: #0E7A38 !important; margin: 0 0 10px !important; }
html.hv-on footer.vg-foot a, html.hv-on footer.vg-foot button { margin-bottom: 6px !important; }
html.hv-on footer.vg-foot .vg-foot-cols > div > div:first-child { margin-bottom: 4px !important; }
html.hv-on footer.vg-foot .vg-foot-cols > div > div:first-child > div:first-child { background-color: transparent !important; background-image: linear-gradient(135deg, #0E7A38, #0A5C28) !important; }
html.hv-on footer.vg-foot .vg-foot-cols > div > div:first-child > div:first-child, html.hv-on footer.vg-foot .vg-foot-cols > div > div:first-child > div:first-child * { color: #fff !important; }
html.hv-on footer.vg-foot .vg-foot-bot { border-top-color: #E4E9E5 !important; padding-top: 12px !important; gap: 6px !important; }
@media (min-width: 900px) { html.hv-on footer.vg-foot .vg-foot-cols { grid-template-columns: 1.4fr 1fr 1fr 1.4fr !important; } html.hv-on footer.vg-foot .vg-foot-cols > div:nth-child(1), html.hv-on footer.vg-foot .vg-foot-cols > div:nth-child(5) { grid-column: auto; } }
@media (hover: hover) and (pointer: fine) { .sw-wrap.can .sw-btn { display: flex; } }
@media (prefers-reduced-motion: reduce) { .sw { scroll-behavior: auto; } }
`;

const Ic = ({ d, s = 22, w = 1.9 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);
const P_CHK = <path d="M5 12l4 4 10-10" />;
const P_HEART = <path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z" />;
const P_SHIELD = <><path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z" /><path d="M9 12l2 2 4-4" /></>;
const P_WHEEL = <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="3" /><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4" /></>;
const P_PIN = <><path d="M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></>;
const P_SEARCH = <><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></>;
const P_USER = <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8" /></>;
const P_ARROW = <path d="M5 12h14M13 6l6 6-6 6" />;
const P_CAL = <><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M9 3v4M15 3v4" /></>;
const P_CHAT = <path d="M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12z" />;
const P_HOME = <><path d="M4 11l8-7 8 7" /><path d="M6 10v10h12V10" /></>;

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

function Section({ title, to, swipe, children }) {
  return (
    <section className="hv-sec">
      <h2 className="hv-t">
        {title}
        <span className="rt">
          {to ? <Link to={to}>See all →</Link> : null}
          {swipe ? <span className="hint">Swipe →</span> : null}
        </span>
      </h2>
      {children}
    </section>
  );
}

const AGE_OPTIONS = [
  { v: "", l: "Any age" },
  { v: "18-25", l: "18 – 25" },
  { v: "26-30", l: "26 – 30" },
  { v: "31-35", l: "31 – 35" },
  { v: "36-40", l: "36 – 40" },
  { v: "41-60", l: "41 – 60" },
];

/* ---------------- HEADER (heading + search card) ---------------- */
export function PremiumHeader({ settings, heroImage, heroSearch, setHeroSearch, onSearch }) {
  const set = (patch) => setHeroSearch({ ...heroSearch, ...patch });
  const tamil = settings.home_show_tamil !== "false" ? settings.home_tamil_subtitle : "";
  const words = String(settings.home_title || "Find Your Perfect Life Partner").trim().split(/\s+/);
  const head = words.length > 2 ? words.slice(0, -2).join(" ") : words.join(" ");
  const tail = words.length > 2 ? words.slice(-2).join(" ") : "";
  return (
    <header className="hv-top">
      <style>{CSS}</style>
      <div className="hv-in">
        <div className="hv-eb">{settings.site_name || "Deltawedds Matrimony"}</div>
        <h1 className="hv-h1">{head}{tail ? <> <b>{tail}</b></> : null}</h1>
        <p className="hv-sub">Verified profiles. Porutham matching. Made for Tamil families.</p>
        {tamil ? <p className="hv-tamil">{tamil}</p> : null}
        <form className="hv-search" onSubmit={onSearch}>
          <label className="hv-fld">
            <Ic d={P_PIN} s={20} w={2} />
            <input type="text" aria-label="City" placeholder="City, e.g. Chennai" value={heroSearch.location} onChange={(e) => set({ location: e.target.value })} />
          </label>
          <label className="hv-fld">
            <Ic d={P_CAL} s={20} w={2} />
            <select aria-label="Age" value={heroSearch.age} onChange={(e) => set({ age: e.target.value })}>
              {AGE_OPTIONS.map((a) => <option key={a.v} value={a.v}>{a.l}</option>)}
            </select>
          </label>
          <div className="hv-seg" role="group" aria-label="Looking for">
            <button type="button" className={heroSearch.lookingFor === "female" ? "on" : ""} onClick={() => set({ lookingFor: "female" })}>Bride</button>
            <button type="button" className={heroSearch.lookingFor === "male" ? "on" : ""} onClick={() => set({ lookingFor: "male" })}>Groom</button>
          </div>
          <button type="submit" className="hv-go"><Ic d={P_SEARCH} s={18} w={2.4} />Search profiles</button>
        </form>
        {heroImage ? (
          <div className="hv-photo" role="img" aria-label="Happy couple" style={{ backgroundImage: `url(${heroImage})` }}>
            <span><Ic d={P_HEART} s={14} w={2.4} />Find your perfect match</span>
          </div>
        ) : null}
      </div>
    </header>
  );
}

export function PremiumStats() {
  return (
    <div className="hv-in">
      <div className="hv-stats">
        {[["50,000+", "Members"], ["12,000+", "Success Marriages"], ["4.8★", "App Rating"], ["15+", "Years Trusted"]].map(([n, l]) => (
          <div key={l}><b>{n}</b><span>{l}</span></div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- QUICK CARDS + AGE CHIPS ---------------- */
const AGES = [
  { l: "18 – 25", min: "18", max: "25" },
  { l: "26 – 30", min: "26", max: "30" },
  { l: "31 – 35", min: "31", max: "35" },
  { l: "36 – 40", min: "36", max: "40" },
  { l: "40+", min: "40", max: "70" },
];

export function PremiumBanners({ isLoggedIn, gender }) {
  return (
    <div className="hv-in">
      <Section title="Age" swipe>
        <Swipe>
          <Link to={searchUrl(gender)} className="chip on">All</Link>
          {AGES.map((a) => (
            <Link key={a.l} to={searchUrl(gender, { age_min: a.min, age_max: a.max })} className="chip">{a.l}</Link>
          ))}
        </Swipe>
      </Section>
      <section className="hv-sec">
        <Swipe>
          <Link to={isLoggedIn ? "/profile" : "/register"} className="pcard g1">
            <span className="ic"><Ic d={P_USER} s={24} w={1.8} /></span>
            <span><b>{isLoggedIn ? "Complete your profile" : "Create your profile"}</b><small>Get better matches</small></span>
            <span className="go"><Ic d={P_ARROW} s={18} w={2.2} /></span>
          </Link>
          <Link to={isLoggedIn ? "/profile" : "/register"} className="pcard g2">
            <span className="ic"><Ic d={P_WHEEL} s={24} w={1.6} /></span>
            <span><b>Know your 10 Porutham</b><small>Check compatibility</small></span>
            <span className="go"><Ic d={P_ARROW} s={18} w={2.2} /></span>
          </Link>
          <Link to="/subscription" className="pcard g2">
            <span className="ic"><Ic d={P_SHIELD} s={24} w={1.8} /></span>
            <span><b>Go Premium</b><small>Contact details and horoscope</small></span>
            <span className="go"><Ic d={P_ARROW} s={18} w={2.2} /></span>
          </Link>
        </Swipe>
      </section>
    </div>
  );
}

/* ---------------- BROWSE: community grid + city chips ---------------- */
export function PremiumBrowse({ communities, settings, gender }) {
  const cities = (settings.home_cities || "").split(",").map((c) => c.trim()).filter(Boolean);
  const cityList = cities.length > 0 ? cities.slice(0, 14) : DEFAULT_CITIES;
  const comms = (communities || []).slice(0, 8);
  return (
    <div className="hv-in">
      {comms.length > 0 && (
        <Section title="Community" to={searchUrl(gender)}>
          <div className="cm">
            {comms.map((c) => (
              <Link key={c.slug} to={searchUrl(gender, { community: c.slug })}>
                <b>{String(c.name || "?").trim().charAt(0).toUpperCase()}</b>
                <span>{c.name}</span>
              </Link>
            ))}
          </div>
        </Section>
      )}
      <Section title="City" to={searchUrl(gender)} swipe>
        <Swipe>
          {cityList.map((c) => (
            <Link key={c} className="chip" to={searchUrl(gender, { location: c })}>
              <Ic d={P_PIN} s={15} w={2.2} />{c}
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
      <Section title="Featured members" swipe>
        <Swipe>
          {list.map((p) => (
            <Link key={p.id} className="st" to={`/profile/${p.id}`} aria-label={`${firstName(p.name)}'s profile`}>
              <i><span><em style={{ backgroundImage: `url(${photoOf(p)})`, filter: isBlur(p) ? "blur(6px)" : "none" }} /></span></i>
            </Link>
          ))}
        </Swipe>
      </Section>
    </div>
  );
}

/* ---------------- RECOMMENDED FOR YOU (2-column grid) ---------------- */
export function PremiumRecommended({ profiles }) {
  const list = (profiles || []).filter((p) => p && p.id && !p.hidden_by_owner).slice(0, 8);
  if (list.length === 0) return null;
  return (
    <div className="hv-in">
      <Section title="Recommended for you" to="/recommendations">
        <div className="g rec">
          {list.map((p) => {
            const score = p.match_score ? Math.round(p.match_score) : null;
            return (
              <div className="c" key={p.id}>
                <div className="ph">
                  <em style={{ backgroundImage: `url(${photoOf(p)})`, filter: isBlur(p) ? "blur(12px)" : "none", transform: isBlur(p) ? "scale(1.1)" : "none" }} />
                  <Link to={`/profile/${p.id}`} className="lk" aria-label={`Open ${firstName(p.name)}'s profile`} />
                  {score !== null ? <span className="tg m">{score}% match</span> : null}
                </div>
                <b>{firstName(p.name)}{p.age ? `, ${p.age}` : ""}</b>
                <small>{[p.location, p.occupation || p.education].filter(Boolean).join(" · ")}</small>
                <Link to={`/profile/${p.id}`} className="ab">View profile</Link>
              </div>
            );
          })}
        </div>
      </Section>
    </div>
  );
}

/* ---------------- MATCHES FOR YOU (2-column grid) ---------------- */
export function PremiumMatches({ profiles, onLike, busy, isLoggedIn, gender }) {
  const list = (profiles || []).filter((p) => p && p.id && !p.hidden_by_owner).slice(0, 8);
  if (list.length === 0) return null;
  return (
    <div className="hv-in">
      <Section title="Matches for you" to={searchUrl(gender)}>
        <div className="g">
          {list.map((p) => (
            <div className="c" key={p.id}>
              <div className="ph">
                <em style={{ backgroundImage: `url(${photoOf(p)})`, filter: isBlur(p) ? "blur(12px)" : "none", transform: isBlur(p) ? "scale(1.1)" : "none" }} />
                <Link to={`/profile/${p.id}`} className="lk" aria-label={`Open ${firstName(p.name)}'s profile`} />
                {p.is_verified ? <span className="tg"><Ic d={P_CHK} s={11} w={3.2} />Verified</span> : null}
              </div>
              <b>{firstName(p.name)}{p.age ? `, ${p.age}` : ""}</b>
              <small>{[p.location, p.occupation || p.education].filter(Boolean).join(" · ")}</small>
              <button type="button" className="ab pr" disabled={busy} onClick={() => onLike(p)}>
                <Ic d={P_HEART} s={14} w={2.4} />{isLoggedIn ? "Send interest" : "Login to connect"}
              </button>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}

/* ---------------- STATS / STORIES / STEPS / CTA ---------------- */
export function PremiumWhy() {
  return (
    <div className="hv-in">
      <section className="hv-sec">
        <div className="stat">
          <div><b>Verified</b><small>profiles</small></div>
          <div><b>10</b><small>Porutham matching</small></div>
          <div><b>Private</b><small>and secure</small></div>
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
      <Section title="Success stories" to="/success-stories" swipe>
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
  { t: "Register", d: "Create your profile", p: P_USER },
  { t: "Search", d: "Find your match", p: P_SEARCH },
  { t: "Connect", d: "Express interest", p: P_CHAT },
  { t: "Get married", d: "Start a new life", p: P_HEART },
];

export function PremiumSteps() {
  return (
    <div className="hv-in">
      <section className="hv-sec">
        <h2 className="hv-t">How it works</h2>
        <div className="steps">
          {STEPS.map((s) => (
            <div className="step" key={s.t}>
              <i><Ic d={s.p} s={22} w={2} /></i>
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
    <div className="hv-in">
      <section className="hv-sec">
        <div className="hv-cta">
          <b>Your perfect match awaits</b>
          <em>Join {name || "us"} today</em>
          <Link to={isLoggedIn ? "/search" : "/register"} className="btn">
            {isLoggedIn ? "Browse profiles" : "Register free"}<Ic d={P_ARROW} s={16} w={2.4} />
          </Link>
        </div>
      </section>
      <div className="hv-pad" />
    </div>
  );
}

/* ---------------- BOTTOM TAB BAR (phones / tablets) ---------------- */
export function PremiumTabBar({ isLoggedIn }) {
  const items = [
    { to: "/", l: "Home", p: P_HOME, on: true },
    { to: "/search", l: "Search", p: P_SEARCH },
    { to: isLoggedIn ? "/interests" : "/login", l: "Interests", p: P_HEART },
    { to: isLoggedIn ? "/messages" : "/login", l: "Chat", p: P_CHAT },
    { to: isLoggedIn ? "/dashboard" : "/login", l: isLoggedIn ? "Profile" : "Login", p: P_USER },
  ];
  return (
    <nav className="hv-tabs" aria-label="Quick navigation">
      {items.map((it) => (
        <Link key={it.l} to={it.to} className={it.on ? "on" : ""} aria-current={it.on ? "page" : undefined}>
          <Ic d={it.p} s={22} w={2} />
          {it.l}
        </Link>
      ))}
    </nav>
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
