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
.hv .hv-h1 { margin: 0; font-size: 30px !important; font-family: ${SERIF}; line-height: 1.12; font-weight: 700; color: #14522A; letter-spacing: -.3px; }
.hv .hv-h1 em { display: block; font-style: normal; color: #B8862B; font-size: 36px; }
.hv-tamil { margin: 12px 0 0; font-family: ${SERIF}; font-size: 15px; line-height: 1.5; font-weight: 600; color: #1B3A26; min-height: 44px; }
.hv-heart { display: flex; align-items: center; gap: 6px; margin-top: 10px; color: #B8862B; }
.hv-heart i { display: block; height: 1px; width: 38px; background-color: transparent; background-image: linear-gradient(#C9A24D, #C9A24D); }
.hv-search { display: flex; flex-direction: row; flex-wrap: nowrap; align-items: center; gap: 8px; margin-top: 22px; height: 58px; padding: 0 6px 0 18px; border-radius: 999px; color: #5B6B5F;
  background-color: transparent; background-image: linear-gradient(#fff, #fff); border: 1px solid #DCE7D3; box-shadow: 0 12px 30px -14px rgba(14,80,36,.35); }
.hv-search > svg { flex: 0 0 auto; color: #12803A; }
.hv-search button svg { color: #fff; }
.hv-search input { display: block; flex: 1 1 0; margin: 0 !important; width: auto; min-width: 0; height: 100%; margin: 0; padding: 0; border: 0; outline: 0; box-shadow: none; border-radius: 0; text-align: left;
  -webkit-appearance: none; appearance: none; background: transparent; font-family: inherit; font-size: 15px; color: #12301F; }
.hv-search button { flex: 0 0 auto; width: 46px; min-width: 0; margin: 0; height: 46px; padding: 0; border: 0; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; color: #fff; box-shadow: none;
  background-color: transparent; background-image: linear-gradient(135deg, #14903F, #0A5C28); }
.hv-seg { display: grid; grid-template-columns: 1fr 1fr; width: 280px; max-width: 100%; margin: 14px auto 0; padding: 4px; border-radius: 999px;
  background-color: transparent; background-image: linear-gradient(#fff, #fff); border: 1px solid #DCE7D3; box-shadow: 0 8px 22px -14px rgba(14,80,36,.4); }
.hv-seg button { width: auto; margin: 0; height: 42px; padding: 0 16px; border: 0; border-radius: 999px; cursor: pointer; font-family: inherit; font-weight: 600; font-size: 15px; color: #1B3A26; background: transparent; }
.hv-seg button.on { color: #fff; background-color: transparent; background-image: linear-gradient(135deg, #14903F, #0A5C28); }

/* age select inside the hero search pill */
.hv-search .hv-age { flex: 0 0 auto; height: 38px; padding: 0 10px; border: 0; border-left: 1px solid #DCE7D3; outline: 0; background: transparent;
  font-family: inherit; font-size: 13.5px; font-weight: 600; color: #1B3A26; appearance: none; -webkit-appearance: none; cursor: pointer; }

/* stats counter */
.hv-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; text-align: center; margin-top: 18px; }
.hv-stats b { display: block; font-family: ${SERIF}; font-size: 20px; font-weight: 700; color: #0A5C28; }
.hv-stats span { display: block; margin-top: 2px; font-size: 10.5px; font-weight: 600; color: #5B6B5F; }
@media (min-width: 900px) { .hv-stats b { font-size: 26px; } .hv-stats span { font-size: 12px; } }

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

/* recommended (poster) cards */
.mc { position: relative; width: min(166px, 44vw); border-radius: 16px; overflow: hidden; border: 1px solid #DCE7D3; background-color: #E7EFE2;
  box-shadow: 0 10px 22px -14px rgba(14,80,36,.45); }
.mc-ph { position: relative; aspect-ratio: 3 / 4; overflow: hidden; }
.mc-ph em { display: block; width: 100%; height: 100%; background-size: cover; background-position: center top; }
.mc-grad { position: absolute; inset: 0; background: linear-gradient(to top, rgba(6,30,14,.92) 0%, rgba(6,30,14,.25) 45%, rgba(6,30,14,0) 70%); pointer-events: none; }
.mc-link { position: absolute; inset: 0; z-index: 1; }
.mc-badge { position: absolute; top: 8px; left: 8px; z-index: 2; display: inline-flex; align-items: center; height: 20px; padding: 0 8px; border-radius: 999px; font-size: 10px; font-weight: 800; color: #fff;
  background-color: transparent; background-image: linear-gradient(135deg, #2FA25A, #0A5C28); box-shadow: 0 3px 8px rgba(0,0,0,.25); }
.mc-cap { position: absolute; left: 10px; right: 10px; bottom: 8px; z-index: 2; color: #fff; pointer-events: none; }
.mc-cap b { display: block; font-family: ${SERIF}; font-size: 15px; font-weight: 700; text-shadow: 0 2px 6px rgba(0,0,0,.6); line-height: 1.15; }
.mc-cap small { display: flex; align-items: center; gap: 4px; margin-top: 3px; font-size: 10.5px; opacity: .95; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mc-cap small svg { flex: 0 0 auto; color: #F0D585; }
.mc-btn { position: relative; z-index: 2; width: calc(100% - 16px); margin: 8px; height: 34px; border: 0; border-radius: 10px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px; font-family: inherit; font-weight: 700; font-size: 12.5px; color: #fff;
  background-color: transparent; background-image: linear-gradient(135deg, #14903F, #0A5C28); }


/* portrait match card */
.mx { width: min(172px, 46vw); }
.mx-ph { position: relative; height: 222px; border-radius: 18px; overflow: hidden; background-color: #E7EFE2; box-shadow: 0 10px 24px -16px rgba(14,80,36,.55); }
.mx-ph em { display: block; width: 100%; height: 100%; background-size: cover; background-position: center top; }
.mx-ph::after { content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 46%; pointer-events: none; background: linear-gradient(180deg, rgba(0,0,0,0), rgba(6,30,14,.78)); }
.mx-v { position: absolute; top: 8px; left: 8px; z-index: 2; display: inline-flex; align-items: center; gap: 3px; height: 22px; padding: 0 8px; border-radius: 999px; font-size: 10.5px; font-weight: 700; color: #0A5C28;
  background-color: transparent; background-image: linear-gradient(#fff, #fff); }
.mx-cap { position: absolute; left: 10px; right: 10px; bottom: 9px; z-index: 2; color: #fff; pointer-events: none; }
.mx-cap b { display: block; font-size: 15px; font-weight: 700; text-shadow: 0 1px 6px rgba(0,0,0,.4); }
.mx-cap small { display: flex; align-items: center; gap: 4px; margin-top: 2px; font-size: 12px; opacity: .95; }
.mx-btn { width: 100%; margin: 8px 0 0; height: 38px; border: 0; border-radius: 12px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px; font-family: inherit; font-weight: 700; font-size: 13px; color: #fff;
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
  .hv .hv-h1 { font-size: 52px !important; max-width: 50%; } .hv .hv-h1 em { font-size: 60px; }
  .hv-tamil { font-size: 20px; max-width: 46%; }
  .hv-search { max-width: 640px; }
  .hv-seg { margin-left: 0; }
  .sw { margin: 0; padding: 2px 0 8px; scroll-padding-left: 0; }
  .tile, .tile .pic { width: 150px; } .tile .pic { height: 92px; }
  .pcard { width: 380px; height: 110px; }
  .mc { width: 196px; }
  .mx { width: 200px; } .mx-ph { height: 250px; }
  .sq { width: 380px; }
  .trust { grid-template-columns: repeat(4, 1fr); }
  .steps { max-width: 760px; margin: 0 auto; }
  .hv-t .hint { display: none; }
}

/* ===== Home-only: site nav + footer follow the Home look (html.hv-page is set by Home.js) ===== */
/* Home ignores the Admin "Site Theme": no themed gradient / orbs behind the page, fixed colours only */
html.hv-page, html.hv-page body, html.hv-page #root, html.hv-page .vivaha-app, html.hv-page .vivaha-main { background-color: #F6F8EC !important; background-image: none !important; }
html.hv-page body::before, html.hv-page body::after { display: none !important; content: none !important; }
html.hv-page .vivaha-app, html.hv-page .vivaha-main { background: transparent !important; }
html.hv-page nav.vg-nav { background-color: #F3F8E8 !important; background-image: none !important; -webkit-backdrop-filter: none !important; backdrop-filter: none !important;
  border: 0 !important; border-bottom: 1px solid #DCE7D3 !important; border-radius: 0 !important; box-shadow: none !important; width: 100% !important; max-width: none !important; margin: 0 !important; top: 0 !important; padding: 8px 16px !important; }
html.hv-page nav.vg-nav .vg-nav-circle { background-color: transparent !important; background-image: linear-gradient(135deg, #14903F, #0A5C28) !important; color: #fff !important; box-shadow: 0 4px 10px rgba(14,80,36,.25) !important; }
html.hv-page nav.vg-nav .vg-nav-circle + div > div:first-child { color: #14522A !important; }
html.hv-page nav.vg-nav .vg-nav-sub { color: #B8862B !important; }
html.hv-page nav.vg-nav button { color: #0A5C28 !important; }
html.hv-page .vg-strip { background-color: transparent !important; background-image: none !important; border: 0 !important; border-radius: 0 !important; box-shadow: none !important; margin: 18px auto 0 !important; padding: 6px 16px !important; }
html.hv-page .vg-strip .vg-strip-div { display: none !important; }
html.hv-page .vg-strip > div { gap: 4px 22px !important; }
html.hv-page .vg-strip span { color: #14522A !important; font-size: 13px !important; }
html.hv-page footer.vg-foot { background-color: transparent !important; background-image: linear-gradient(#EAF3DD, #EAF3DD) !important; border: 1px solid #D5E6CB !important; border-radius: 20px !important; box-shadow: none !important;
  color: #12301F !important; padding: 20px 18px 14px !important; margin: 8px auto 14px !important; }
html.hv-page footer.vg-foot .vg-foot-cols { grid-template-columns: 1fr 1fr !important; gap: 16px 20px !important; margin-bottom: 14px !important; }
html.hv-page footer.vg-foot .vg-foot-cols > div:nth-child(1), html.hv-page footer.vg-foot .vg-foot-cols > div:nth-child(5) { grid-column: 1 / -1; }
html.hv-page footer.vg-foot .vg-foot-cols > div:nth-child(3) { display: none !important; }
html.hv-page footer.vg-foot .vg-foot-x { display: none !important; }
html.hv-page footer.vg-foot * { color: #1B3A26 !important; }
html.hv-page footer.vg-foot h4 { color: #B8862B !important; margin: 0 0 10px !important; }
html.hv-page footer.vg-foot a, html.hv-page footer.vg-foot button { margin-bottom: 6px !important; }
html.hv-page footer.vg-foot .vg-foot-cols > div > div:first-child { margin-bottom: 4px !important; }
html.hv-page footer.vg-foot .vg-foot-cols > div > div:first-child > div:first-child { background-color: transparent !important; background-image: linear-gradient(135deg, #14903F, #0A5C28) !important; }
html.hv-page footer.vg-foot .vg-foot-cols > div > div:first-child > div:first-child, html.hv-page footer.vg-foot .vg-foot-cols > div > div:first-child > div:first-child * { color: #fff !important; }
html.hv-page footer.vg-foot .vg-foot-bot { border-top-color: #D5E6CB !important; padding-top: 12px !important; gap: 6px !important; }
@media (min-width: 900px) { html.hv-page footer.vg-foot .vg-foot-cols { grid-template-columns: 1.4fr 1fr 1fr 1.4fr !important; } html.hv-page footer.vg-foot .vg-foot-cols > div:nth-child(1), html.hv-page footer.vg-foot .vg-foot-cols > div:nth-child(5) { grid-column: auto; } }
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
          <select
            className="hv-age"
            aria-label="Age range"
            value={heroSearch.age || ""}
            onChange={(e) => set({ age: e.target.value })}
          >
            <option value="">Any Age</option>
            <option value="18-25">18 - 25</option>
            <option value="26-30">26 - 30</option>
            <option value="31-35">31 - 35</option>
            <option value="36-40">36 - 40</option>
            <option value="41-50">41 - 50</option>
            <option value="50-70">50+</option>
          </select>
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

/* ---------------- STATS COUNTER (members, marriages, rating, years) ---------------- */
const STATS = [
  { n: "50,000+", l: "Members" },
  { n: "12,000+", l: "Success Marriages" },
  { n: "4.8★", l: "App Rating" },
  { n: "15+", l: "Years Trusted" },
];

export function PremiumStats() {
  return (
    <div className="hv-in">
      <div className="hv-stats">
        {STATS.map((s) => (
          <div key={s.l}><b>{s.n}</b><span>{s.l}</span></div>
        ))}
      </div>
    </div>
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
                <span className="pic"><Emblem name={c.name} i={i} /></span>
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
              <span className="pic"><CityArt name={c} /></span>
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
                  <div className="mc-grad" />
                  <Link to={`/profile/${p.id}`} className="mc-link" aria-label={`Open ${firstName(p.name)}'s profile`} />
                  {score !== null ? <span className="mc-badge">{score}% Match</span> : null}
                  <div className="mc-cap">
                    <b>{firstName(p.name)}{p.age ? `, ${p.age}` : ""}</b>
                    {p.location ? <small><Ic d={P_PIN} s={11} w={2.4} />{p.location}</small> : null}
                    {p.occupation || p.education ? <small><Ic d={P_BAG} s={11} w={2.4} />{p.occupation || p.education}</small> : null}
                  </div>
                </div>
                <Link to={`/profile/${p.id}`} className="mc-btn">View profile</Link>
              </div>
            );
          })}
        </Swipe>
      </Section>
    </div>
  );
}

/* ---------------- MATCHES FOR YOU (portrait cards) ---------------- */
export function PremiumMatches({ profiles, onLike, busy, isLoggedIn, gender }) {
  const list = (profiles || []).filter((p) => p && p.id && !p.hidden_by_owner).slice(0, 12);
  if (list.length === 0) return null;
  return (
    <div className="hv-in">
      <Section title="Matches for you" to={searchUrl(gender)}>
        <Swipe>
          {list.map((p) => (
            <div className="mx" key={p.id}>
              <div className="mx-ph">
                <em style={{ backgroundImage: `url(${photoOf(p)})`, filter: isBlur(p) ? "blur(12px)" : "none", transform: isBlur(p) ? "scale(1.1)" : "none" }} />
                <Link to={`/profile/${p.id}`} className="mc-link" aria-label={`Open ${firstName(p.name)}'s profile`} />
                {p.is_verified ? <span className="mx-v"><Ic d={P_CHK} s={11} w={3.2} />Verified</span> : null}
                <div className="mx-cap">
                  <b>{firstName(p.name)}{p.age ? `, ${p.age}` : ""}</b>
                  {p.location ? <small><Ic d={P_PIN} s={12} w={2.2} />{p.location}</small> : null}
                </div>
              </div>
              <button type="button" className="mx-btn" disabled={busy} onClick={() => onLike(p)}>
                <Ic d={P_HEART} s={14} w={2.4} />{isLoggedIn ? "Send Interest" : "Login to connect"}
              </button>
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
