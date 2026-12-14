import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { initialsAvatar } from "../utils/avatar";
import ProfileCard from "./ProfileCard";

// Home page: Blinkit-style flat layout (white, no boxes, swipe rows, bottom tab bar).
// Pure presentation: all data / handlers come from Home.js.

const GOLD = "var(--vg-gold, #B8862B)";
const INK = "var(--vg-text, #1C1C1C)";
const MUTED = "var(--vg-muted, #757575)";
const ACC_DARK = "var(--vg-accent-dark, #0A6A19)";
const BRAND = "var(--vg-brand, #0C831F)";
const LINE = "var(--vg-border, #F0F0F0)";

const CSS = `
.hv { overflow-x: hidden; font-family: 'Inter', system-ui, sans-serif; color: #1C1C1C; -webkit-font-smoothing: antialiased; }
.hv * { box-sizing: border-box; }
:where(.hv) a { text-decoration: none; color: inherit; }
.hv-in { max-width: 1100px; margin: 0 auto; }
.hv-pd { padding-left: 20px; padding-right: 20px; }

/* search row (under the site nav) */
.hv-sbar { position: sticky; top: 0; z-index: 40; padding: 10px 20px; border-bottom: 1px solid #F0F0F0; background-color: transparent; background-image: linear-gradient(#fff, #fff); }
.hv-sf { display: flex; flex-direction: row; align-items: center; gap: 8px; margin: 0; height: 44px; padding: 0 14px; border-radius: 12px; background-color: transparent; background-image: linear-gradient(#F4F6F8, #F4F6F8); }
.hv-sf svg { flex: 0 0 auto; color: #757575; }
.hv-sf input { flex: 1 1 0; display: block; width: auto; min-width: 0; height: 100%; margin: 0 !important; padding: 0; border: 0; outline: 0; box-shadow: none; border-radius: 0; text-align: left;
  -webkit-appearance: none; appearance: none; background: transparent; font-family: inherit; font-size: 14.5px; color: #1C1C1C; }
.hv-sf button { flex: 0 0 auto; width: auto; margin: 0; height: 32px; padding: 0 14px; border: 0; border-radius: 8px; cursor: pointer; font-family: inherit; font-size: 13px; font-weight: 600; color: #fff; background-color: transparent; background-image: linear-gradient(#0C831F, #0C831F); }

/* hero banner */
.hv-hero { position: relative; width: 100%; height: 380px; background-color: #fff; background-size: cover; background-position: 78% 12%; background-repeat: no-repeat; }
.hv-hero::after { content: ""; position: absolute; inset: 0; background: linear-gradient(to top, #fff 0%, rgba(255,255,255,.55) 42%, rgba(255,255,255,0) 100%); }
.hv-hc { position: absolute; left: 0; right: 0; bottom: 20px; z-index: 2; }
.hv-hc .hv-in { padding: 0 20px; }
.hv-eb { margin: 0 0 6px; font-size: 11px; letter-spacing: 2px; font-weight: 700; text-transform: uppercase; color: #0C831F; }
.hv .hv-h1 { margin: 0 0 8px; font-family: 'Inter', system-ui, sans-serif; font-size: 2.1rem !important; line-height: 1.18; font-weight: 700; letter-spacing: -.5px; color: #1C1C1C; }
.hv-sub { margin: 0 0 6px; font-size: .95rem; font-weight: 500; color: #757575; }
.hv-tamil { margin: 0 0 8px; font-size: .95rem; font-weight: 600; color: #1C1C1C; }
.hv-cta-row { display: flex; align-items: center; gap: 10px; margin-top: 10px; flex-wrap: wrap; }
.hv-btn { display: inline-flex; align-items: center; justify-content: center; width: auto; margin: 0; padding: 12px 24px; border: 0; border-radius: 8px; cursor: pointer; font-family: inherit; font-weight: 600; font-size: .95rem; color: #fff;
  background-color: transparent; background-image: linear-gradient(#0C831F, #0C831F); }
.hv-seg { display: inline-flex; gap: 6px; }
.hv-seg button { width: auto; margin: 0; height: 40px; padding: 0 16px; border: 0; border-radius: 20px; cursor: pointer; font-family: inherit; font-weight: 600; font-size: 13.5px; color: #757575;
  background-color: transparent; background-image: linear-gradient(#F4F6F8, #F4F6F8); }
.hv-seg button.on { color: #fff; background-image: linear-gradient(#0C831F, #0C831F); }

/* quick actions */
.hv-qa { display: flex; justify-content: space-around; padding: 20px 10px; border-bottom: 1px solid #F0F0F0; }
.hv-qa a { display: flex; flex-direction: column; align-items: center; gap: 8px; }
.hv-qa i { font-style: normal; font-size: 2rem; line-height: 1; }
.hv-qa span { font-size: .75rem; font-weight: 700; text-align: center; color: #0A6A19; }

/* stats */
.hv-stats { display: flex; justify-content: space-around; padding: 20px; border-bottom: 1px solid #F0F0F0; }
.hv-stats div { text-align: center; }
.hv-stats b { display: block; font-size: 1.3rem; font-weight: 700; color: #0C831F; }
.hv-stats span { display: block; margin-top: 2px; font-size: .7rem; font-weight: 600; text-transform: uppercase; color: #757575; }

/* age pills */
.hv-ages { display: flex; gap: 10px; overflow-x: auto; padding: 15px 20px; border-bottom: 1px solid #F0F0F0; scrollbar-width: none; }
.hv-ages::-webkit-scrollbar { display: none; }
.hv-ages a { flex: 0 0 auto; padding: 8px 16px; border-radius: 20px; font-size: .8rem; font-weight: 600; white-space: nowrap; color: #757575; background-color: transparent; background-image: linear-gradient(#F4F6F8, #F4F6F8); }
.hv-ages a.on { color: #fff; background-image: linear-gradient(#0C831F, #0C831F); }

/* sections */
.hv-sec { margin-bottom: 25px; padding-top: 15px; }
.hv .hv-t { display: flex; justify-content: space-between; align-items: center; margin: 0 0 12px; padding: 0 20px; font-family: 'Inter', system-ui, sans-serif; font-size: 1.15rem !important; font-weight: 800; color: #0A6A19; }
.hv-t a { font-size: .85rem; font-weight: 600; color: #0C831F; }
.sw-wrap { position: relative; }
.sw { display: flex; flex-direction: row; flex-wrap: nowrap; gap: 14px; overflow-x: auto; overflow-y: hidden; width: 100%; touch-action: pan-x pan-y; overscroll-behavior-x: contain; padding: 0 20px 6px; -webkit-overflow-scrolling: touch; scrollbar-width: none; }
.sw::-webkit-scrollbar { display: none; }
.sw > * { flex: 0 0 auto; }
.sw-btn { display: none; position: absolute; top: 40%; transform: translateY(-50%); width: 38px; height: 38px; border-radius: 50%; border: 1px solid #F0F0F0; cursor: pointer; z-index: 3;
  background-color: transparent; background-image: linear-gradient(#fff, #fff); color: #1C1C1C; box-shadow: 0 4px 14px rgba(0,0,0,.14); align-items: center; justify-content: center; }
.sw-btn.l { left: 8px; } .sw-btn.r { right: 8px; }


/* city (image only) */
.hv-ct { width: 130px; }
.hv-ct .im { display: block; width: 130px; height: 85px; margin-bottom: 8px; border-radius: 12px; overflow: hidden; }
.hv-ct .im svg { display: block; width: 100%; height: 100%; }
.hv-ct span.nm { display: block; text-align: center; font-size: .88rem; font-weight: 700; color: #0A6A19; }

/* profile items (flat, no box) */
.hv-pf { width: 140px; display: flex; flex-direction: column; }
.hv-pf .im { position: relative; display: block; width: 140px; height: 180px; margin-bottom: 8px; border-radius: 12px; overflow: hidden; background-color: #F4F6F8; }
.hv-pf .im em { display: block; width: 100%; height: 100%; background-size: cover; background-position: center top; }
.hv-pf .bd { position: absolute; top: 8px; padding: 3px 6px; border-radius: 6px; font-size: .6rem; font-weight: 700; }
.hv-pf .bd.v { left: 8px; color: #0C831F; background-color: transparent; background-image: linear-gradient(#E8F5E9, #E8F5E9); }
.hv-pf .bd.m { right: 8px; color: #000; background-color: transparent; background-image: linear-gradient(#F8CB46, #F8CB46); }
.hv-pf h4 { margin: 0 0 2px; font-size: .95rem; font-weight: 700; color: #1C1C1C; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.hv-pf p { margin: 0 0 5px; font-size: .75rem; font-weight: 500; color: #757575; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.hv-pf .cn { width: auto; margin: 0; padding: 0; border: 0; text-align: left; cursor: pointer; font-family: inherit; font-size: .8rem; font-weight: 700; color: #0C831F; background: transparent; }
.hv-pf .cn:disabled { color: #757575; cursor: default; }

/* real ProfileCard (same as Search page) */
.pf { width: min(172px, 46vw); }
.pf-btn { width: 100%; margin: 8px 0 0; height: 38px; padding: 0 8px; border: 0; border-radius: 11px; cursor: pointer; display: flex; align-items: center; justify-content: center; font-family: inherit; font-weight: 700; font-size: 13px; color: #fff; background-color: transparent; background-image: linear-gradient(#0C831F, #0C831F); }
.pf-btn:disabled { opacity: 1; cursor: default; }
.pf-btn.sent { color: #0C831F; border: 1.5px solid #0C831F; background-image: linear-gradient(#fff, #fff); }
@media (min-width: 900px) { .pf { width: 220px; } }

/* success stories (flat) */
.hv-sq { width: 250px; display: flex; gap: 12px; align-items: center; }
.hv-sq i { flex: 0 0 auto; width: 60px; height: 60px; border-radius: 50%; background-size: cover; background-position: center; background-color: #F4F6F8; }
.hv-sq p { margin: 0 0 4px; font-size: .8rem; font-style: italic; color: #757575; }
.hv-sq small { display: block; font-size: .75rem; font-weight: 600; color: #0C831F; }

/* trust row */
.hv-trust { display: flex; justify-content: space-around; padding: 20px; margin: 20px 0; background-color: transparent; background-image: linear-gradient(#F4F6F8, #F4F6F8); }
.hv-trust div { text-align: center; }
.hv-trust b { display: block; font-size: 1rem; font-weight: 700; color: #0C831F; }
.hv-trust span { display: block; font-size: .7rem; font-weight: 500; color: #757575; }

/* how it works */
.hv-how { display: flex; justify-content: space-between; padding: 0 20px; text-align: center; }
.hv-how div { flex: 1; }
.hv-how i { display: block; margin-bottom: 5px; font-style: normal; font-size: 1.8rem; }
.hv-how b { display: block; margin-bottom: 2px; font-size: .85rem; font-weight: 700; color: #0A6A19; }
.hv-how span { display: block; font-size: .7rem; font-weight: 500; color: #757575; }

/* cta banner */
.hv-cta { text-align: center; padding: 30px 20px; margin: 30px 20px; border-radius: 16px; background-color: transparent; background-image: linear-gradient(#E8F5E9, #E8F5E9); }
.hv-cta b { display: block; margin-bottom: 8px; font-size: 1.4rem; font-weight: 700; color: #0C831F; }
.hv-cta span { display: block; margin-bottom: 15px; font-size: .85rem; font-weight: 500; color: #757575; }
.hv-cta a { display: inline-block; padding: 10px 24px; border-radius: 8px; font-weight: 600; color: #fff; background-color: transparent; background-image: linear-gradient(#0C831F, #0C831F); }

/* bottom nav */
.hv-tabs { position: fixed; left: 0; right: 0; bottom: 0; z-index: 70; display: flex; justify-content: space-around; padding: 10px 0 calc(12px + env(safe-area-inset-bottom, 0px)); border-top: 1px solid #F0F0F0;
  background-color: transparent; background-image: linear-gradient(#fff, #fff); }
.hv-tabs a { display: flex; flex-direction: column; align-items: center; gap: 4px; font-size: .65rem; font-weight: 600; color: #757575; }
.hv-tabs a.on { color: #0C831F; }
.hv-tabs i { font-style: normal; font-size: 1.3rem; line-height: 1; }
.hv-pad { height: 74px; }
.hv .hp-fn { bottom: 80px !important; }

@media (min-width: 900px) {
  .hv-hero { height: 460px; background-position: 70% 20%; }
  .hv .hv-h1 { font-size: 3rem !important; }
  .hv-pd, .hv-hc .hv-in { padding-left: 20px; padding-right: 20px; }
  .hv-sec > .hv-t, .hv-sec > .sw-wrap { max-width: 1100px; margin-left: auto; margin-right: auto; }
  .hv-sec > .sw-wrap .sw { padding-left: 20px; }
  .hv-tabs, .hv-pad { display: none; }
  .hv .hp-fn { bottom: 20px !important; }
}

/* ===== Home-only (html.hv-on is set by Home.js): ignore the Admin Site Theme, plain white page ===== */
html.hv-on, html.hv-on body, html.hv-on #root { background-color: #fff !important; background-image: none !important; }
html.hv-on body::before, html.hv-on body::after { display: none !important; content: none !important; }
html.hv-on .vivaha-app, html.hv-on .vivaha-main { background: transparent !important; }
/* site nav + footer follow the Home look */
html.hv-on nav.vg-nav { background-color: #fff !important; background-image: none !important; -webkit-backdrop-filter: none !important; backdrop-filter: none !important;
  border: 0 !important; border-bottom: 1px solid #F0F0F0 !important; border-radius: 0 !important; box-shadow: none !important; width: 100% !important; max-width: none !important; margin: 0 !important; top: 0 !important; padding: 8px 16px !important; }
html.hv-on nav.vg-nav .vg-nav-circle { background-color: transparent !important; background-image: linear-gradient(#0C831F, #0C831F) !important; color: #fff !important; box-shadow: none !important; }
html.hv-on nav.vg-nav .vg-nav-circle + div > div:first-child { color: #0C831F !important; }
html.hv-on nav.vg-nav .vg-nav-sub { color: #757575 !important; }
html.hv-on nav.vg-nav button { color: #1C1C1C !important; }
html.hv-on .vg-strip { background-color: transparent !important; background-image: none !important; border: 0 !important; border-radius: 0 !important; box-shadow: none !important; margin: 10px auto 0 !important; padding: 6px 16px !important; }
html.hv-on .vg-strip .vg-strip-div { display: none !important; }
html.hv-on .vg-strip > div { gap: 4px 22px !important; }
html.hv-on .vg-strip span { color: #757575 !important; font-size: 12.5px !important; }
html.hv-on footer.vg-foot { background-color: transparent !important; background-image: linear-gradient(#F4F6F8, #F4F6F8) !important; border: 0 !important; border-top: 1px solid #F0F0F0 !important; border-radius: 0 !important; box-shadow: none !important;
  color: #1C1C1C !important; padding: 24px 20px 14px !important; margin: 0 auto !important; max-width: none !important; width: 100% !important; }
html.hv-on footer.vg-foot .vg-foot-cols { grid-template-columns: 1fr 1fr !important; gap: 16px 20px !important; margin-bottom: 14px !important; }
html.hv-on footer.vg-foot .vg-foot-cols > div:nth-child(1), html.hv-on footer.vg-foot .vg-foot-cols > div:nth-child(5) { grid-column: 1 / -1; }
html.hv-on footer.vg-foot .vg-foot-cols > div:nth-child(3) { display: none !important; }
html.hv-on footer.vg-foot .vg-foot-x { display: none !important; }
html.hv-on footer.vg-foot * { color: #1C1C1C !important; }
html.hv-on footer.vg-foot h4 { color: #0C831F !important; margin: 0 0 10px !important; }
html.hv-on footer.vg-foot a, html.hv-on footer.vg-foot button { margin-bottom: 6px !important; }
html.hv-on footer.vg-foot .vg-foot-cols > div > div:first-child { margin-bottom: 4px !important; }
html.hv-on footer.vg-foot .vg-foot-cols > div > div:first-child > div:first-child { background-color: transparent !important; background-image: linear-gradient(#0C831F, #0C831F) !important; }
html.hv-on footer.vg-foot .vg-foot-cols > div > div:first-child > div:first-child, html.hv-on footer.vg-foot .vg-foot-cols > div > div:first-child > div:first-child * { color: #fff !important; }
html.hv-on footer.vg-foot .vg-foot-bot { border-top-color: #E8E8E8 !important; padding-top: 12px !important; gap: 6px !important; }
@media (min-width: 900px) { html.hv-on footer.vg-foot .vg-foot-cols { grid-template-columns: 1.4fr 1fr 1fr 1.4fr !important; } html.hv-on footer.vg-foot .vg-foot-cols > div:nth-child(1), html.hv-on footer.vg-foot .vg-foot-cols > div:nth-child(5) { grid-column: auto; } }
@media (hover: hover) and (pointer: fine) { .sw-wrap.can .sw-btn { display: flex; } }
@media (prefers-reduced-motion: reduce) { .sw { scroll-behavior: auto; } }
`;

const Ic = ({ d, s = 22, w = 1.9 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);
const P_SEARCH = <><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></>;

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

/* featured row: random order, drifts by itself, pauses while touched */
function AutoSwipe({ children }) {
  const ref = useRef(null);
  const hold = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) return undefined;
    let dir = 1;
    let pos = 0;
    const id = setInterval(() => {
      if (hold.current) {
        pos = el.scrollLeft;
        return;
      }
      const max = el.scrollWidth - el.clientWidth;
      if (max <= 4) return;
      pos += dir * 0.7;
      if (pos >= max) { pos = max; dir = -1; }
      if (pos <= 0) { pos = 0; dir = 1; }
      el.scrollLeft = pos;
    }, 16);
    return () => clearInterval(id);
  }, [children]);
  const on = () => { hold.current = true; };
  const off = () => { setTimeout(() => { hold.current = false; }, 1800); };
  return (
    <div className="sw-wrap">
      <div className="sw" ref={ref} onTouchStart={on} onTouchEnd={off} onMouseEnter={on} onMouseLeave={off} onWheel={on}>{children}</div>
    </div>
  );
}

function Section({ title, to, children }) {
  return (
    <section className="hv-sec">
      <h2 className="hv-t">{title}{to ? <Link to={to}>See All &rarr;</Link> : null}</h2>
      {children}
    </section>
  );
}

/* ---------- tile art (vector, always sharp) ----------
   City tiles = a small illustration of that city's landmark (matched by city name).
   Community tiles = a mandala badge with the community's first letter (never a place picture). */
const SKY = {
  warm: ["#FFD9A0", "#FFF3DA"], blue: ["#8EC5F0", "#E8F4FF"], rose: ["#F6B9A0", "#FFE7D6"],
  mint: ["#BFE3C0", "#F1FAE9"], dusk: ["#C9B6F0", "#FDE9F3"],
};

// stacked-tier gopuram: cx = centre x, y = base line, w = base width, n = tiers, th = tier height
function Gop({ cx, y, w, n, th, fill }) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const bw = w * (1 - i * (0.78 / n));
    const tw = bw * 0.84;
    const y0 = y - i * th;
    out.push(<polygon key={i} points={`${cx - bw / 2},${y0} ${cx + bw / 2},${y0} ${cx + tw / 2},${y0 - th} ${cx - tw / 2},${y0 - th}`} fill={fill} opacity={i % 2 ? 0.88 : 1} />);
  }
  const top = y - n * th;
  out.push(<ellipse key="k" cx={cx} cy={top - 2} rx={w * 0.08 + 1.5} ry="2.6" fill={fill} />);
  out.push(<rect key="s" x={cx - 0.7} y={top - 8} width="1.4" height="6" fill={fill} />);
  return <g>{out}</g>;
}

const CITY_RULES = [
  [/chennai|madras/, "chennai"], [/madurai/, "madurai"], [/coimbatore|kovai/, "coimbatore"],
  [/trichy|tiruchi|trichirap|tiruchirap/, "trichy"], [/salem/, "salem"], [/tirunelveli|nellai/, "tirunelveli"],
  [/erode/, "erode"], [/vellore/, "vellore"], [/thanjavur|tanjore/, "thanjavur"],
  [/kanchi/, "kanchi"], [/pondi|puducherry/, "pondy"],
];
const cityKey = (name) => {
  const n = String(name || "").toLowerCase();
  const r = CITY_RULES.find(([re]) => re.test(n));
  return r ? r[1] : "default";
};

function CityScene({ kind }) {
  const T = "#8A4B2A";
  const D = "#6B3A20";
  switch (kind) {
    case "chennai": // Marina lighthouse + Kapaleeshwarar gopuram + sea
      return (
        <>
          <Sky t="blue" />
          <rect x="0" y="52" width="120" height="22" fill="#3C8FD0" />
          <path d="M0 58q10-4 20 0t20 0t20 0t20 0t20 0t20 0" stroke="#fff" strokeWidth="1.6" fill="none" opacity=".7" />
          <path d="M0 66q10-4 20 0t20 0t20 0t20 0t20 0t20 0" stroke="#fff" strokeWidth="1.6" fill="none" opacity=".5" />
          <Gop cx={34} y={52} w={34} n={5} th={7} fill={T} />
          <polygon points="82,52 90,52 88,16 84,16" fill="#fff" />
          <rect x="84.6" y="26" width="3.4" height="5" fill="#D94B3B" />
          <rect x="84.8" y="38" width="3" height="5" fill="#D94B3B" />
          <rect x="83" y="12" width="6" height="5" fill="#FFD25A" />
          <polygon points="82.5,12 89.5,12 86,7" fill={D} />
        </>
      );
    case "madurai": // Meenakshi: many tall gopurams
      return (
        <>
          <Sky t="warm" />
          <rect x="0" y="62" width="120" height="12" fill={D} opacity=".35" />
          <Gop cx={30} y={62} w={26} n={5} th={7} fill="#B0613A" />
          <Gop cx={90} y={62} w={26} n={5} th={7} fill="#B0613A" />
          <Gop cx={60} y={62} w={40} n={8} th={6.4} fill={T} />
        </>
      );
    case "coimbatore": // Western Ghats hills + wind turbines
      return (
        <>
          <Sky t="mint" />
          <polygon points="0,50 22,24 44,46 66,20 92,48 120,30 120,74 0,74" fill="#5E9E5C" />
          <polygon points="0,60 30,40 58,58 86,38 120,56 120,74 0,74" fill="#3F7D45" />
          {[26, 62, 98].map((x, i) => (
            <g key={x} stroke="#fff" strokeWidth="1.4" strokeLinecap="round">
              <line x1={x} y1="62" x2={x} y2={30 + i * 3} />
              <line x1={x} y1={30 + i * 3} x2={x + 7} y2={24 + i * 3} />
              <line x1={x} y1={30 + i * 3} x2={x - 6} y2={26 + i * 3} />
              <line x1={x} y1={30 + i * 3} x2={x - 1} y2={39 + i * 3} />
            </g>
          ))}
        </>
      );
    case "trichy": // Rockfort: rock with temple on top
      return (
        <>
          <Sky t="warm" />
          <path d="M0 74V60q4-4 10-2l12-4 8-18q4-8 12-6l10 6 16 4 10 18 14 2 28 6v8z" fill="#8F7A66" />
          <path d="M30 36l14 10 8 22" stroke="#6F5C4A" strokeWidth="1.4" fill="none" />
          <rect x="52" y="22" width="14" height="9" fill="#C9B79C" />
          <polygon points="50,22 68,22 59,14" fill={T} />
          <rect x="58.4" y="8" width="1.4" height="6" fill={T} />
          <rect x="0" y="66" width="120" height="8" fill="#4E9AD6" />
        </>
      );
    case "salem": // hills + winding road
      return (
        <>
          <Sky t="mint" />
          <polygon points="0,48 26,22 50,44 78,16 120,50 120,74 0,74" fill="#4F8F55" />
          <path d="M70 74q-18-8 0-14t-4-14t8-12" stroke="#F4E9C8" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          {[12, 24, 100, 108].map((x, i) => <circle key={x} cx={x} cy={58 - (i % 2) * 4} r="5" fill="#2F6B3A" />)}
        </>
      );
    case "tirunelveli": // twin gopuram + river
      return (
        <>
          <Sky t="rose" />
          <rect x="0" y="60" width="120" height="14" fill="#5BA9D6" />
          <path d="M0 66q10-3 20 0t20 0t20 0t20 0t20 0t20 0" stroke="#fff" strokeWidth="1.4" fill="none" opacity=".6" />
          <Gop cx={42} y={60} w={30} n={6} th={6.4} fill="#8C4A3A" />
          <Gop cx={80} y={60} w={30} n={6} th={6.4} fill="#8C4A3A" />
        </>
      );
    case "erode": // river + bridge
      return (
        <>
          <Sky t="warm" />
          <circle cx="92" cy="22" r="9" fill="#FFB84D" opacity=".85" />
          <rect x="0" y="56" width="120" height="18" fill="#4E9AD6" />
          <rect x="0" y="44" width="120" height="5" fill="#7A6A5A" />
          {[10, 40, 70, 100].map((x) => <path key={x} d={`M${x} 49v7a10 10 0 0 0 20 0v-7z`} fill="#6A5A4A" />)}
          <path d="M0 64q10-3 20 0t20 0t20 0t20 0t20 0t20 0" stroke="#fff" strokeWidth="1.4" fill="none" opacity=".6" />
        </>
      );
    case "vellore": // fort walls + moat
      return (
        <>
          <Sky t="dusk" />
          <rect x="6" y="34" width="108" height="26" fill="#9C8468" />
          {Array.from({ length: 13 }).map((_, i) => <rect key={i} x={6 + i * 8.5} y="30" width="5" height="5" fill="#9C8468" />)}
          {[14, 60, 106].map((x) => (
            <g key={x}>
              <rect x={x - 7} y="22" width="14" height="38" fill="#85704F" />
              {[0, 1, 2].map((i) => <rect key={i} x={x - 7 + i * 5.2} y="18" width="3.6" height="5" fill="#85704F" />)}
            </g>
          ))}
          <rect x="52" y="44" width="16" height="16" rx="8" fill="#4A3A28" />
          <rect x="0" y="60" width="120" height="14" fill="#4E9AD6" />
        </>
      );
    case "thanjavur": // Brihadeeswarar vimana
      return (
        <>
          <Sky t="warm" />
          <rect x="0" y="64" width="120" height="10" fill={D} opacity=".35" />
          <rect x="36" y="56" width="48" height="8" fill="#A5693F" />
          <Gop cx={60} y={56} w={40} n={8} th={5.6} fill={T} />
          <ellipse cx="60" cy="11" rx="6" ry="4" fill={D} />
        </>
      );
    case "kanchi": // gopuram + silk stripes
      return (
        <>
          <Sky t="rose" />
          <Gop cx={60} y={52} w={44} n={6} th={6.6} fill="#8C4A3A" />
          {["#C2185B", "#F4B400", "#0A7A3C", "#C2185B", "#F4B400", "#0A7A3C", "#C2185B", "#F4B400"].map((c, i) => <rect key={i} x={i * 15} y="56" width="15" height="18" fill={c} />)}
          <path d="M0 62h120M0 68h120" stroke="#fff" strokeWidth=".8" opacity=".55" />
        </>
      );
    case "pondy": // yellow houses + palm
      return (
        <>
          <Sky t="blue" />
          <rect x="0" y="56" width="120" height="18" fill="#4E9AD6" />
          {[8, 40, 72].map((x, i) => (
            <g key={x}>
              <rect x={x} y={36 - i * 2} width="28" height={22 + i * 2} fill="#F7D56A" />
              <rect x={x + 4} y={42 - i * 2} width="6" height="9" fill="#fff" />
              <rect x={x + 16} y={42 - i * 2} width="6" height="9" fill="#fff" />
            </g>
          ))}
          <rect x="107" y="28" width="2" height="30" fill="#6B4A2A" />
          <path d="M108 28q-10-8-16-2M108 28q10-8 16-2M108 28q-6-12-14-12M108 28q6-12 14-12" stroke="#2F7A3A" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        </>
      );
    default: // generic city skyline
      return (
        <>
          <Sky t="blue" />
          <circle cx="94" cy="18" r="8" fill="#fff" opacity=".7" />
          {[[8, 30, 14], [24, 20, 16], [42, 34, 12], [56, 14, 18], [76, 26, 14], [92, 36, 12], [106, 24, 10]].map(([x, h, w], i) => (
            <rect key={i} x={x} y={62 - h} width={w} height={h} fill={i % 2 ? "#5E7BA0" : "#46628A"} />
          ))}
          <rect x="0" y="62" width="120" height="12" fill="#2F4A6E" opacity=".55" />
        </>
      );
  }
}

function Sky({ t }) {
  const [a, b] = SKY[t] || SKY.warm;
  const id = `sk${t}`;
  return (
    <>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <rect width="120" height="74" fill={`url(#${id})`} />
    </>
  );
}

function CityArt({ name }) {
  return (
    <svg viewBox="0 0 120 74" preserveAspectRatio="xMidYMid slice" role="img" aria-label={name}>
      <CityScene kind={cityKey(name)} />
    </svg>
  );
}


const EMBLEM = [
  ["#7A1F3D", "#B8456B"], ["#0E6B2F", "#2FA25A"], ["#1F3A6E", "#4A74C4"],
  ["#5B2A86", "#9B5CCB"], ["#0F6E75", "#35AAB2"], ["#8A4B12", "#D68A32"],
];

function Emblem({ name, i }) {
  const [a, b] = EMBLEM[i % EMBLEM.length];
  const id = `em${i}`;
  const letter = String(name || "?").trim().charAt(0).toUpperCase();
  return (
    <svg viewBox="0 0 120 74" preserveAspectRatio="xMidYMid slice" role="img" aria-label={name}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <rect width="120" height="74" fill={`url(#${id})`} />
      <g transform="translate(60 37)" fill="none" stroke="#F7DF8C" strokeWidth="1" opacity=".75">
        {Array.from({ length: 12 }).map((_, k) => <ellipse key={k} rx="5" ry="22" transform={`rotate(${k * 30})`} />)}
        <circle r="26" />
        <circle r="31" strokeDasharray="2 3" />
      </g>
      <circle cx="60" cy="37" r="15" fill="#fff" opacity=".95" />
      <text x="60" y="43.5" textAnchor="middle" fontSize="19" fontWeight="700" fill={a} fontFamily="Georgia, serif">{letter}</text>
    </svg>
  );
}

/* ---------------- SEARCH ROW + HERO BANNER ---------------- */
export function PremiumHeader({ settings, heroImage, heroSearch, setHeroSearch, onSearch }) {
  const set = (patch) => setHeroSearch({ ...heroSearch, ...patch });
  const tamil = settings.home_show_tamil !== "false" ? settings.home_tamil_subtitle : "";
  const words = String(settings.home_title || "Find Your Perfect Life Partner").trim().split(/\s+/);
  const cut = Math.ceil(words.length / 2);
  const l1 = words.slice(0, cut).join(" ");
  const l2 = words.slice(cut).join(" ");
  return (
    <header>
      <style>{CSS}</style>
      {settings.home_show_search !== "false" ? (
        <div className="hv-sbar">
          <form className="hv-sf" onSubmit={onSearch}>
            <Ic d={P_SEARCH} s={18} w={2.2} />
            <input type="text" aria-label="Search city" placeholder="Search community, city..." value={heroSearch.location} onChange={(e) => set({ location: e.target.value })} />
            <button type="submit">Search</button>
          </form>
        </div>
      ) : null}
      <div className="hv-hero" style={{ backgroundImage: heroImage ? `url(${heroImage})` : "none" }}>
        <div className="hv-hc">
          <div className="hv-in">
            {settings.home_show_eyebrow !== "false" && settings.home_eyebrow ? <div className="hv-eb">{settings.home_eyebrow}</div> : null}
            <h1 className="hv-h1">{l1}{l2 ? <><br />{l2}</> : null}</h1>
            {settings.home_show_subtitle !== "false" ? <p className="hv-sub">{settings.home_subtitle || "Verified profiles & Porutham matching."}</p> : null}
            {tamil ? <p className="hv-tamil">{tamil}</p> : null}
            <div className="hv-cta-row">
              <Link to={searchUrl(heroSearch.lookingFor)} className="hv-btn">Explore Matches</Link>
              <div className="hv-seg" role="group" aria-label="Looking for">
                <button type="button" className={heroSearch.lookingFor === "female" ? "on" : ""} onClick={() => set({ lookingFor: "female" })}>Bride</button>
                <button type="button" className={heroSearch.lookingFor === "male" ? "on" : ""} onClick={() => set({ lookingFor: "male" })}>Groom</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

/* ---------------- QUICK ACTIONS ---------------- */
export function PremiumBanners({ isLoggedIn, gender }) {
  const items = [
    { e: "👤", t: "Create Profile", to: isLoggedIn ? "/profile" : "/register" },
    { e: "🔮", t: "Porutham", to: isLoggedIn ? "/profile" : "/register" },
    { e: "⭐", t: "Premium", to: "/subscription" },
    { e: "✅", t: "Verified", to: searchUrl(gender) },
  ];
  return (
    <div className="hv-in">
      <div className="hv-qa">
        {items.map((it) => (
          <Link key={it.t} to={it.to}><i>{it.e}</i><span>{it.t}</span></Link>
        ))}
      </div>
    </div>
  );
}

export function PremiumStats() {
  return (
    <div className="hv-in">
      <div className="hv-stats">
        {[["50K+", "Members"], ["12K+", "Marriages"], ["4.8★", "Rating"], ["15+", "Years"]].map(([n, l]) => (
          <div key={l}><b>{n}</b><span>{l}</span></div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- AGE FILTERS ---------------- */
const AGES = [
  { l: "18 - 25", min: "18", max: "25" },
  { l: "26 - 30", min: "26", max: "30" },
  { l: "31 - 35", min: "31", max: "35" },
  { l: "36 - 40", min: "36", max: "40" },
  { l: "40+", min: "40", max: "70" },
];

export function PremiumAges({ gender }) {
  return (
    <div className="hv-in">
      <div className="hv-ages">
        <Link to={searchUrl(gender)} className="on">All Ages</Link>
        {AGES.map((a) => (
          <Link key={a.l} to={searchUrl(gender, { age_min: a.min, age_max: a.max })}>{a.l}</Link>
        ))}
      </div>
    </div>
  );
}

/* ---------------- BROWSE: community (text) + city (image) ---------------- */
export function PremiumBrowse({ communities, settings, gender }) {
  const cities = (settings.home_cities || "").split(",").map((c) => c.trim()).filter(Boolean);
  const cityList = cities.length > 0 ? cities.slice(0, 20) : DEFAULT_CITIES;
  const comms = (communities || []).slice(0, 24);
  return (
    <>
      {comms.length > 0 && (
        <Section title="Community" to={searchUrl(gender)}>
          <Swipe>
            {comms.map((c, i) => (
              <Link key={c.slug} className="hv-ct" to={searchUrl(gender, { community: c.slug })}>
                <span className="im"><Emblem name={c.name} i={i} /></span>
                <span className="nm">{c.name}</span>
              </Link>
            ))}
          </Swipe>
        </Section>
      )}
      <Section title="City" to={searchUrl(gender)}>
        <Swipe>
          {cityList.map((c) => (
            <Link key={c} className="hv-ct" to={searchUrl(gender, { location: c })}>
              <span className="im"><CityArt name={c} /></span>
              <span className="nm">{c}</span>
            </Link>
          ))}
        </Swipe>
      </Section>
    </>
  );
}


/* ---------------- NEW TODAY / RECOMMENDED / MATCHES: real ProfileCard, swipe rows ---------------- */
const visible = (profiles) => (profiles || []).filter((p) => p && p.id && !p.hidden_by_owner).slice(0, 12);

export function PremiumFeatured({ profiles, gender }) {
  const [list, setList] = useState([]);
  useEffect(() => {
    const base = visible(profiles);
    const a = base.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    setList(a);
  }, [profiles]);
  if (list.length === 0) return null;
  return (
    <Section title="Featured Profiles" to={searchUrl(gender)}>
      <AutoSwipe>{list.map((p) => <div className="pf" key={p.id}><ProfileCard user={p} isMobile /></div>)}</AutoSwipe>
    </Section>
  );
}

export function PremiumRecommended({ profiles }) {
  const list = visible(profiles);
  if (list.length === 0) return null;
  return (
    <Section title="Recommended" to="/recommendations">
      <Swipe>{list.map((p) => <div className="pf" key={p.id}><ProfileCard user={p} isMobile /></div>)}</Swipe>
    </Section>
  );
}

export function PremiumMatches({ profiles, onLike, busyId, sentIds = [], isLoggedIn, gender }) {
  const list = visible(profiles);
  if (list.length === 0) return null;
  return (
    <Section title="Matches" to={searchUrl(gender)}>
      <Swipe>
        {list.map((p) => {
          const sent = sentIds.includes(p.id);
          const sending = busyId === p.id;
          return (
            <div className="pf" key={p.id}>
              <ProfileCard user={p} isMobile />
              <button type="button" className={`pf-btn${sent ? " sent" : ""}`} disabled={sent || sending} onClick={() => onLike(p)}>
                {sent ? "Interest sent ✓" : sending ? "Sending..." : isLoggedIn ? "Send interest" : "Login to connect"}
              </button>
            </div>
          );
        })}
      </Swipe>
    </Section>
  );
}

/* ---------------- STORIES / TRUST / HOW IT WORKS / CTA ---------------- */
export function PremiumStories({ stories }) {
  const list = (stories || []).slice(0, 8);
  if (list.length === 0) return null;
  return (
    <Section title="Success Stories" to="/success-stories">
      <Swipe>
        {list.map((s, i) => {
          const text = s.story ? (s.story.length > 90 ? s.story.substring(0, 90) + "..." : s.story) : "Found their perfect match!";
          return (
            <Link className="hv-sq" key={s.id || i} to="/success-stories">
              <i style={{ backgroundImage: `url(${s.photo_url || initialsAvatar(s.couple_names || "Happy Couple")})` }} />
              <div>
                <p>&ldquo;{text}&rdquo;</p>
                <small>- {s.couple_names || "Happy Couple"}</small>
              </div>
            </Link>
          );
        })}
      </Swipe>
    </Section>
  );
}

export function PremiumWhy() {
  return (
    <div className="hv-trust">
      <div><b>Verified</b><span>Profiles</span></div>
      <div><b>10</b><span>Porutham</span></div>
      <div><b>Private</b><span>& Secure</span></div>
    </div>
  );
}

export function PremiumSteps() {
  const steps = [["📝", "Register", "Create profile"], ["🔍", "Search", "Find match"], ["💬", "Connect", "Interest"], ["💍", "Marry", "New life"]];
  return (
    <section className="hv-sec" style={{ marginTop: 30 }}>
      <h2 className="hv-t" style={{ justifyContent: "center" }}>How it Works</h2>
      <div className="hv-how">
        {steps.map(([e, t, d]) => (
          <div key={t}><i>{e}</i><b>{t}</b><span>{d}</span></div>
        ))}
      </div>
    </section>
  );
}

export function PremiumCta({ isLoggedIn }) {
  return (
    <>
      <div className="hv-cta">
        <b>Your Perfect Match Awaits</b>
        <span>Join us today and find your soulmate.</span>
        <Link to={isLoggedIn ? "/search" : "/register"}>{isLoggedIn ? "Browse Profiles →" : "Register Free →"}</Link>
      </div>
      <div className="hv-pad" />
    </>
  );
}

/* ---------------- BOTTOM NAV (phones / tablets) ---------------- */
export function PremiumTabBar({ isLoggedIn }) {
  const items = [
    { to: "/", l: "Home", e: "🏠", on: true },
    { to: "/search", l: "Search", e: "🔍" },
    { to: isLoggedIn ? "/messages" : "/login", l: "Chats", e: "💬" },
    { to: isLoggedIn ? "/dashboard" : "/login", l: isLoggedIn ? "Profile" : "Login", e: "👤" },
  ];
  return (
    <nav className="hv-tabs" aria-label="Quick navigation">
      {items.map((it) => (
        <Link key={it.l} to={it.to} className={it.on ? "on" : ""} aria-current={it.on ? "page" : undefined}>
          <i>{it.e}</i>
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
  padding: 14px 40px 14px 14px; border-radius: 18px; background-color: transparent; background-image: linear-gradient(#fff, #fff);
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
