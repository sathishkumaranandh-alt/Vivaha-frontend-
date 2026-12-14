import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { initialsAvatar } from "../utils/avatar";
import ProfileCard from "./ProfileCard";

// Home page: Ivory & Emerald — Flat Blinkit style + South Indian Community Photos + Bento Footer.

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Catamaran:wght@600;700;800&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap');

:root {
  --hv-bg: #FAF8F5;
  --hv-surface: #FFFFFF;
  --hv-brand: #0B7A3B;
  --hv-brand-dark: #064E24;
  --hv-brand-soft: #E6F4EA;
  --hv-gold: #C89B3C;
  --hv-gold-light: #F3D37A;
  --hv-gold-soft: #FBF3E2;
  --hv-ink: #1A1D1A;
  --hv-muted: #6E756F;
  --hv-line: #ECEAE4;
}

.hv { overflow-x: hidden; font-family: 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif; color: var(--hv-ink); background: var(--hv-bg); -webkit-font-smoothing: antialiased; }
.hv * { box-sizing: border-box; }
:where(.hv) a { text-decoration: none; color: inherit; }
.hv-in { max-width: 1100px; margin: 0 auto; }
.hv-pd { padding-left: 20px; padding-right: 20px; }

/* ===== SEARCH ROW ===== */
.hv-sbar { position: sticky; top: 0; z-index: 40; padding: 12px 16px 8px; background: rgba(250, 248, 245, 0.92); -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); }
.hv-sf { display: flex; flex-direction: row; align-items: center; gap: 8px; max-width: 720px; margin: 0 auto; height: 46px; padding: 0 6px 0 16px; border-radius: 999px; background: #FFFFFF; border: 1px solid var(--hv-line); box-shadow: 0 6px 20px rgba(0,0,0,0.04); }
.hv-sf svg { flex: 0 0 auto; color: var(--hv-muted); }
.hv-sf input { flex: 1 1 0; display: block; width: auto; min-width: 0; height: 100%; margin: 0 !important; padding: 0; border: 0; outline: 0; box-shadow: none; border-radius: 0; text-align: left; -webkit-appearance: none; appearance: none; background: transparent; font-family: inherit; font-size: 14px; color: var(--hv-ink); }
.hv-sf button { flex: 0 0 auto; width: auto; margin: 0; height: 34px; padding: 0 18px; border: 0; border-radius: 999px; cursor: pointer; font-family: inherit; font-size: 13px; font-weight: 700; color: #fff; background: var(--hv-brand); transition: transform .15s ease, background .2s ease; }
.hv-sf button:active { transform: scale(0.97); }

/* ===== HERO BANNER ===== */
.hv-hero { position: relative; width: calc(100% - 32px); max-width: 1068px; height: 330px; margin: 8px auto 0; border-radius: 24px; overflow: hidden; background-color: #1A1D1A; background-size: cover; background-position: 50% 22%; background-repeat: no-repeat; box-shadow: 0 12px 30px rgba(11, 122, 59, 0.10); }
.hv-hero::after { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(10,18,12,0.08) 0%, rgba(10,18,12,0.55) 48%, rgba(10,18,12,0.90) 100%); }
.hv-hc { position: absolute; left: 0; right: 0; bottom: 20px; z-index: 2; }
.hv-hc .hv-in { padding: 0 20px; }
.hv-eb { margin: 0 0 6px; font-size: 10.5px; letter-spacing: 2px; font-weight: 800; text-transform: uppercase; color: #F3D37A; }
.hv .hv-h1 { margin: 0 0 6px; font-family: inherit; font-size: 1.75rem !important; line-height: 1.15; font-weight: 800; letter-spacing: -0.4px; color: #FFFFFF; text-shadow: 0 2px 10px rgba(0,0,0,0.35); }
.hv-sub { margin: 0 0 4px; font-size: 0.84rem; font-weight: 500; color: #E5E7EB; }
.hv-tamil { margin: 0 0 10px; font-size: 0.82rem; font-weight: 700; color: #FDE68A; }
.hv-cta-row { display: flex; align-items: center; gap: 10px; margin-top: 8px; flex-wrap: wrap; }
.hv-btn { display: inline-flex; align-items: center; justify-content: center; width: auto; margin: 0; padding: 10px 20px; border-radius: 999px; cursor: pointer; font-family: inherit; font-weight: 700; font-size: 0.82rem; color: #fff; background: var(--hv-brand); box-shadow: 0 6px 16px rgba(11, 122, 59, 0.35); }
.hv-seg { display: inline-flex; padding: 3px; border-radius: 999px; background: rgba(255,255,255,0.18); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); border: 1px solid rgba(255,255,255,0.28); }
.hv-seg button { width: auto; margin: 0; height: 32px; padding: 0 14px; border: 0; border-radius: 999px; cursor: pointer; font-family: inherit; font-weight: 700; font-size: 12.5px; color: #fff; background: transparent; }
.hv-seg button.on { color: var(--hv-ink); background: #FFFFFF; }

/* ===== QUICK ACTIONS ===== */
.hv-qa { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; padding: 16px 16px 14px; }
.hv-qa a { display: flex; flex-direction: column; align-items: center; gap: 7px; padding: 10px 4px; border-radius: 16px; background: var(--hv-surface); border: 1px solid var(--hv-line); transition: transform .15s ease; }
.hv-qa a:active { transform: scale(0.97); }
.hv-qa .qi { width: 38px; height: 38px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 0; }
.hv-qa span { font-size: 0.68rem; font-weight: 700; text-align: center; color: var(--hv-ink); line-height: 1.2; }

/* ===== STATS ===== */
.hv-stats { display: flex; justify-content: space-around; padding: 12px 20px 16px; }
.hv-stats div { text-align: center; }
.hv-stats b { display: block; font-size: 1.25rem; font-weight: 800; color: var(--hv-brand); }
.hv-stats span { display: block; margin-top: 2px; font-size: 0.66rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: var(--hv-muted); }

/* ===== AGE PILLS ===== */
.hv-ages { display: flex; gap: 8px; overflow-x: auto; padding: 4px 16px 12px; scrollbar-width: none; }
.hv-ages::-webkit-scrollbar { display: none; }
.hv-ages a { flex: 0 0 auto; padding: 7px 14px; border-radius: 999px; font-size: 0.76rem; font-weight: 700; white-space: nowrap; color: var(--hv-muted); background: var(--hv-surface); border: 1px solid var(--hv-line); }
.hv-ages a.on { color: #fff; background: var(--hv-brand); border-color: var(--hv-brand); }

/* ===== SECTIONS ===== */
.hv-sec { margin-bottom: 22px; padding-top: 8px; }
.hv .hv-t { display: flex; justify-content: space-between; align-items: baseline; margin: 0 0 10px; padding: 0 16px; font-family: 'Catamaran', 'Plus Jakarta Sans', sans-serif; font-size: 1.15rem !important; font-weight: 800; color: var(--hv-ink); letter-spacing: -0.2px; }
.hv-t a { font-family: 'Plus Jakarta Sans', sans-serif; font-size: 0.78rem; font-weight: 700; color: var(--hv-brand); }
.sw-wrap { position: relative; }
.sw { display: flex; flex-direction: row; flex-wrap: nowrap; gap: 13px; overflow-x: auto; overflow-y: hidden; width: 100%; touch-action: pan-x pan-y; overscroll-behavior-x: contain; padding: 4px 16px 10px; -webkit-overflow-scrolling: touch; scrollbar-width: none; scroll-snap-type: x mandatory;
  -webkit-mask-image: linear-gradient(to right, transparent 0%, black 2%, black 96%, transparent 100%); mask-image: linear-gradient(to right, transparent 0%, black 2%, black 96%, transparent 100%); }
.sw::-webkit-scrollbar { display: none; }
.sw > * { flex: 0 0 auto; scroll-snap-align: start; }
.sw-btn { display: none; position: absolute; top: 42%; transform: translateY(-50%); width: 36px; height: 36px; border-radius: 50%; border: 1px solid var(--hv-line); cursor: pointer; z-index: 3; background: #fff; color: var(--hv-ink); box-shadow: 0 6px 16px rgba(0,0,0,0.12); align-items: center; justify-content: center; }
.sw-btn.l { left: 6px; } .sw-btn.r { right: 6px; }

/* ===== STORY RINGS ===== */
.hv-stories { display: flex; gap: 12px; overflow-x: auto; padding: 4px 16px 10px; scrollbar-width: none; }
.hv-stories::-webkit-scrollbar { display: none; }
.hv-ring { flex: 0 0 62px; text-align: center; }
.hv-ring .ra { width: 58px; height: 58px; margin: 0 auto 5px; padding: 2.5px; border-radius: 50%; background: linear-gradient(45deg, var(--hv-brand), var(--hv-gold)); }
.hv-ring .ra span { display: block; width: 100%; height: 100%; border-radius: 50%; border: 2px solid var(--hv-bg); background-size: cover; background-position: center; }
.hv-ring p { margin: 0; font-size: 0.64rem; font-weight: 700; color: var(--hv-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

/* ===== COMMUNITY & CITY CARDS (SAME TEMPLATE) ===== */
.hv-ct { width: 132px; display: block; text-decoration: none; transition: transform .2s ease; }
.hv-ct:active { transform: scale(0.97); }
.hv-ct .im { position: relative; display: block; width: 132px; height: 92px; border-radius: 18px; overflow: hidden; box-shadow: 0 6px 16px rgba(0,0,0,0.08); background: #1A1D1A; }
.hv-ct .im img { width: 100%; height: 100%; object-fit: cover; object-position: center 25%; display: block; transition: transform .35s ease; }
.hv-ct:hover .im img { transform: scale(1.08); }
.hv-ct .im::after { content: ""; position: absolute; inset: 0; background: linear-gradient(to top, rgba(8,14,10,0.88) 0%, rgba(8,14,10,0.25) 55%, transparent 100%); }
.hv-ct .nm { position: absolute; bottom: 8px; left: 10px; right: 10px; z-index: 2; color: #FFFFFF; font-size: 0.78rem; font-weight: 800; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; text-shadow: 0 2px 6px rgba(0,0,0,0.75); }
.hv-ct .bd { position: absolute; top: 8px; right: 8px; z-index: 2; background: rgba(255,255,255,0.92); -webkit-backdrop-filter: blur(4px); backdrop-filter: blur(4px); color: var(--hv-brand); font-size: 0.6rem; font-weight: 800; padding: 2px 7px; border-radius: 999px; box-shadow: 0 2px 6px rgba(0,0,0,0.15); }
.hv-ct .bd.gold { background: linear-gradient(135deg, #FBE29A, #C89B3C); color: #064E24; }

/* ===== PROFILE CARDS ===== */
.pf { width: min(162px, 43vw); display: flex; flex-direction: column; background: transparent !important; border: 0 !important; box-shadow: none !important; padding: 0 !important; }
.pf > div, .pf .profile-card, .pf article { background: transparent !important; border: 0 !important; box-shadow: none !important; padding: 0 !important; margin: 0 !important; }
.pf img { width: 100% !important; height: 188px !important; object-fit: cover !important; border-radius: 18px !important; display: block; box-shadow: 0 6px 16px rgba(0,0,0,0.06); }
.pf-btn { width: 100%; margin: 8px 0 0; height: 34px; padding: 0 8px; border: 1.5px solid var(--hv-brand); border-radius: 999px; cursor: pointer; display: flex; align-items: center; justify-content: center; font-family: inherit; font-weight: 700; font-size: 12px; color: var(--hv-brand); background: transparent; transition: all .2s ease; }
.pf-btn:hover { background: var(--hv-brand); color: #fff; }
.pf-btn:disabled { opacity: 0.85; cursor: default; }
.pf-btn.sent { color: var(--hv-brand); border-color: var(--hv-brand-soft); background: var(--hv-brand-soft); }
@media (min-width: 900px) { .pf { width: 205px; } .pf img { height: 240px !important; } }

/* ===== SUCCESS STORIES ===== */
.hv-sq { width: 250px; display: flex; gap: 11px; align-items: center; padding: 12px; border-radius: 18px; background: var(--hv-surface); border: 1px solid var(--hv-line); }
.hv-sq i { flex: 0 0 auto; width: 48px; height: 48px; border-radius: 50%; background-size: cover; background-position: center; background-color: var(--hv-brand-soft); border: 2px solid var(--hv-gold); }
.hv-sq p { margin: 0 0 4px; font-size: 0.72rem; font-style: italic; color: var(--hv-muted); line-height: 1.35; }
.hv-sq small { display: block; font-size: 0.72rem; font-weight: 800; color: var(--hv-brand); }

/* ===== TRUST ROW ===== */
.hv-trust { display: flex; justify-content: space-around; padding: 18px 16px; margin: 10px 16px 20px; border-radius: 20px; background: var(--hv-surface); border: 1px solid var(--hv-line); }
.hv-trust div { text-align: center; }
.hv-trust b { display: block; font-size: 0.95rem; font-weight: 800; color: var(--hv-brand); }
.hv-trust span { display: block; margin-top: 2px; font-size: 0.68rem; font-weight: 600; color: var(--hv-muted); }

/* ===== HOW IT WORKS ===== */
.hv-how { display: flex; justify-content: space-between; padding: 4px 20px 12px; text-align: center; position: relative; }
.hv-how div { flex: 1; }
.hv-how .hi { width: 44px; height: 44px; margin: 0 auto 7px; border-radius: 50%; background: var(--hv-surface); border: 1px solid var(--hv-line); color: var(--hv-brand); display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 10px rgba(0,0,0,0.03); }
.hv-how b { display: block; margin-bottom: 2px; font-size: 0.78rem; font-weight: 800; color: var(--hv-ink); }
.hv-how span { display: block; font-size: 0.66rem; font-weight: 500; color: var(--hv-muted); }

/* ===== CTA BANNER ===== */
.hv-cta { text-align: center; padding: 26px 20px; margin: 14px 16px 22px; border-radius: 24px; background: linear-gradient(135deg, #E6F4EA 0%, #FBF3E2 100%); border: 1px solid #E2ECE5; }
.hv-cta b { display: block; margin-bottom: 6px; font-size: 1.25rem; font-weight: 800; color: var(--hv-brand); }
.hv-cta span { display: block; margin-bottom: 15px; font-size: 0.82rem; font-weight: 500; color: var(--hv-muted); }
.hv-cta a { display: inline-block; padding: 10px 24px; border-radius: 999px; font-weight: 700; font-size: 0.82rem; color: #fff; background: var(--hv-brand); box-shadow: 0 6px 16px rgba(11, 122, 59, 0.25); }

/* ===== BENTO LUXURY FOOTER ===== */
.bf-wrap { margin-top: 30px; background: #FFFFFF; border-top: 1px solid var(--hv-line); border-radius: 36px 36px 0 0; position: relative; overflow: hidden; box-shadow: 0 -12px 40px rgba(6, 78, 36, 0.05); font-family: 'Plus Jakarta Sans', sans-serif; }
.bf-wrap::before { content: ""; position: absolute; right: -80px; top: -80px; width: 300px; height: 300px; border-radius: 50%; border: 2px dashed rgba(200, 155, 60, 0.14); box-shadow: 0 0 0 28px rgba(200,155,60,0.04), 0 0 0 56px rgba(200,155,60,0.03); pointer-events: none; }
.bf-strip { background: linear-gradient(90deg, #064E24, #0B7A3B, #064E24); color: #F3D37A; padding: 9px 16px; font-size: 0.72rem; font-weight: 800; letter-spacing: 0.5px; text-align: center; display: flex; justify-content: center; gap: 14px; flex-wrap: wrap; }
.bf-strip i { color: #fff; opacity: 0.45; font-style: normal; }
.bf-in { max-width: 1080px; margin: 0 auto; padding: 22px 16px 16px; position: relative; z-index: 2; }
.bf-grid { display: grid; grid-template-columns: repeat(12, 1fr); gap: 14px; }
.bf-card { border-radius: 22px; padding: 18px; border: 1px solid var(--hv-line); background: #FCFBF9; position: relative; overflow: hidden; }
.bf-brand { grid-column: span 5; background: #FFFFFF; }
.bf-brand-top { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
.bf-dot { width: 36px; height: 36px; border-radius: 50%; background: linear-gradient(135deg, #0B7A3B, #064E24); color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 0.95rem; box-shadow: 0 4px 10px rgba(11,122,59,0.25); flex-shrink: 0; }
.bf-brand h3 { font-family: 'Catamaran', sans-serif; font-size: 1.25rem; font-weight: 800; color: var(--hv-brand-dark); line-height: 1.1; margin: 0; }
.bf-brand p { font-size: 0.78rem; color: var(--hv-muted); line-height: 1.5; margin: 0 0 12px; font-weight: 500; }
.bf-trust { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 14px; }
.bf-trust span { font-size: 0.66rem; font-weight: 800; color: var(--hv-brand); background: var(--hv-brand-soft); padding: 4px 9px; border-radius: 999px; }
.bf-socials { display: flex; gap: 8px; }
.bf-soc { width: 34px; height: 34px; border-radius: 10px; background: #FAF8F5; border: 1px solid var(--hv-line); color: var(--hv-brand-dark); text-decoration: none; display: flex; align-items: center; justify-content: center; font-size: 0.7rem; font-weight: 800; transition: 0.2s; }
.bf-soc:hover { background: var(--hv-brand); color: #fff; border-color: var(--hv-brand); }

.bf-porutham { grid-column: span 4; background: linear-gradient(145deg, #FBF3E2 0%, #F5E6C8 100%); border-color: #E8D3A7; display: flex; flex-direction: column; justify-content: space-between; }
.bf-pill { display: inline-block; font-size: 0.6rem; font-weight: 800; color: #854D0E; background: rgba(255,255,255,0.75); padding: 3px 9px; border-radius: 999px; margin-bottom: 8px; width: fit-content; border: 1px solid rgba(200,155,60,0.35); }
.bf-porutham h4 { font-family: 'Catamaran', sans-serif; font-size: 1.08rem; font-weight: 800; color: #4A3208; margin: 0 0 4px; }
.bf-porutham p { font-size: 0.74rem; color: #7C622B; line-height: 1.4; margin: 0 0 12px; }
.bf-p-btn { display: inline-flex; align-items: center; gap: 6px; background: var(--hv-brand-dark); color: #F3D37A; font-size: 0.74rem; font-weight: 800; padding: 8px 14px; border-radius: 999px; text-decoration: none; width: fit-content; }

.bf-wa { grid-column: span 3; background: linear-gradient(145deg, #064E24 0%, #0B7A3B 100%); color: #fff; border-color: #064E24; display: flex; flex-direction: column; justify-content: space-between; }
.bf-wa h4 { font-family: 'Catamaran', sans-serif; font-size: 1.05rem; font-weight: 800; margin: 0 0 4px; color: #fff; }
.bf-wa p { font-size: 0.72rem; color: #D1FAE5; line-height: 1.4; margin: 0 0 12px; }
.bf-wa-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; background: #F3D37A; color: #064E24; font-weight: 800; font-size: 0.74rem; padding: 8px 12px; border-radius: 12px; text-decoration: none; }

.bf-col4 { grid-column: span 4; }
.bf-col4 h5 { font-family: 'Catamaran', sans-serif; font-size: 0.95rem; font-weight: 800; color: var(--hv-brand-dark); margin: 0 0 10px; }
.bf-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.bf-chip { font-size: 0.68rem; font-weight: 700; color: var(--hv-ink); background: #FFFFFF; padding: 5px 10px; border-radius: 999px; border: 1px solid var(--hv-line); text-decoration: none; transition: 0.2s; }
.bf-chip:hover { background: var(--hv-brand-soft); color: var(--hv-brand); border-color: #B7E4C7; }
.bf-links { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 12px; }
.bf-links a { font-size: 0.75rem; font-weight: 600; color: var(--hv-muted); text-decoration: none; }
.bf-links a:hover { color: var(--hv-brand); }
.bf-bottom { margin-top: 16px; padding-top: 14px; border-top: 1px solid var(--hv-line); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; font-size: 0.72rem; color: var(--hv-muted); font-weight: 600; }
.bf-bottom div { display: flex; gap: 14px; }
.bf-bottom a { color: var(--hv-muted); text-decoration: none; }
.bf-bottom a:hover { color: var(--hv-brand); }

@media (max-width: 820px) {
  .bf-brand, .bf-porutham, .bf-wa, .bf-col4 { grid-column: span 12; }
  .bf-grid { gap: 12px; }
}

/* ===== FLOATING CAPSULE DOCK ===== */
.hv-tabs { position: fixed; left: 50%; transform: translateX(-50%); bottom: 14px; z-index: 70; width: calc(100% - 28px); max-width: 410px; display: flex; justify-content: space-around; align-items: center; padding: 9px 12px calc(9px + env(safe-area-inset-bottom, 0px)); border-radius: 36px; background: rgba(20, 25, 22, 0.94); -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px); box-shadow: 0 12px 30px rgba(0,0,0,0.22); }
.hv-tabs a { display: flex; flex-direction: column; align-items: center; gap: 2px; font-size: 0.58rem; font-weight: 700; color: #9CA3AF; }
.hv-tabs a.on { color: #FFFFFF; }
.hv-tabs a.on svg { color: #4ADE80; }
.hv-tabs i { font-style: normal; font-size: 1.1rem; line-height: 1; }
.hv-pad { height: 86px; }
.hv .hp-fn { bottom: 86px !important; }

@media (min-width: 900px) {
  .hv-hero { height: 410px; }
  .hv .hv-h1 { font-size: 2.35rem !important; }
  .hv-sec > .hv-t, .hv-sec > .sw-wrap { max-width: 1100px; margin-left: auto; margin-right: auto; }
  .hv-sec > .sw-wrap .sw { padding-left: 16px; padding-right: 16px; }
  .hv-tabs, .hv-pad { display: none; }
  .hv .hp-fn { bottom: 20px !important; }
}

/* ===== Home-only page theme reset ===== */
html.hv-on, html.hv-on body, html.hv-on #root { background-color: #FAF8F5 !important; background-image: none !important; }
html.hv-on body::before, html.hv-on body::after { display: none !important; content: none !important; }
html.hv-on .vivaha-app, html.hv-on .vivaha-main { background: transparent !important; }
html.hv-on nav.vg-nav { background-color: rgba(250, 248, 245, 0.94) !important; background-image: none !important; -webkit-backdrop-filter: blur(10px) !important; backdrop-filter: blur(10px) !important; border: 0 !important; border-bottom: 1px solid #ECEAE4 !important; border-radius: 0 !important; box-shadow: none !important; width: 100% !important; max-width: none !important; margin: 0 !important; top: 0 !important; padding: 8px 16px !important; }
html.hv-on nav.vg-nav .vg-nav-circle { background: #0B7A3B !important; color: #fff !important; box-shadow: none !important; }
html.hv-on nav.vg-nav .vg-nav-circle + div > div:first-child { color: #0B7A3B !important; }
html.hv-on nav.vg-nav .vg-nav-sub { color: #6E756F !important; }
html.hv-on nav.vg-nav button { color: #1A1D1A !important; }
html.hv-on .vg-strip { background: transparent !important; border: 0 !important; box-shadow: none !important; margin: 8px auto 0 !important; padding: 4px 16px !important; }
html.hv-on .vg-strip .vg-strip-div { display: none !important; }
html.hv-on footer.vg-foot { display: none !important; }
@media (hover: hover) and (pointer: fine) { .sw-wrap.can .sw-btn { display: flex; } }
@media (prefers-reduced-motion: reduce) { .sw { scroll-behavior: auto; } }
`;

const Ic = ({ d, s = 20, w = 2 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);

const P_SEARCH = <><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></>;
const P_USER_PLUS = <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><line x1="19" y1="8" x2="19" y2="14" /><line x1="22" y1="11" x2="16" y2="11" /></>;
const P_SPARK = <><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" /><path d="M5 19l.9 2.1L8 22l-2.1.9L5 25l-.9-2.1L2 22l2.1-.9L5 19z" opacity=".7"/></>;
const P_CROWN = <><path d="M3 18h18l-2-10-4.5 4L12 6l-2.5 6L5 8l-2 10z" /></>;
const P_SHIELD = <><path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z" /><path d="M9 12l2 2 4-4" /></>;
const P_HOME = <><path d="M3 10.5L12 3l9 7.5" /><path d="M5 9.5V21h14V9.5" /></>;
const P_CHAT = <><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></>;
const P_PROFILE = <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>;
const P_EDIT = <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" /></>;
const P_RING = <><circle cx="12" cy="14" r="6" /><path d="M9 6l3-3 3 3" /></>;

/* =========================================================
   SOUTH INDIAN COMMUNITY PHOTOS & 20 TAMIL NADU CITIES
   ========================================================= */
const COMMUNITY_ITEMS = [
  { name: "Vanniyar", slug: "vanniyar", badge: "V", img: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=400&q=80" },
  { name: "Naidu", slug: "naidu", badge: "N", img: "https://images.unsplash.com/photo-1610173826608-bd1f53a02d29?w=400&q=80" },
  { name: "Kallar", slug: "kallar", badge: "K", img: "https://images.unsplash.com/photo-1600080972464-8e5f35f63d08?w=400&q=80" },
  { name: "Thevar", slug: "thevar", badge: "T", img: "https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?w=400&q=80" },
  { name: "Mudaliyar", slug: "mudaliyar", badge: "M", img: "https://images.unsplash.com/photo-1620766165457-a8025baa82e0?w=400&q=80" },
  { name: "Pillai", slug: "pillai", badge: "P", img: "https://images.unsplash.com/photo-1618641986557-1ecd230959aa?w=400&q=80" },
  { name: "Brahmin", slug: "brahmin", badge: "B", img: "https://images.unsplash.com/photo-1600100397608-f010f4c12911?w=400&q=80" },
  { name: "Chettiar", slug: "chettiar", badge: "C", img: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=400&q=80" },
  { name: "Gounder", slug: "gounder", badge: "G", img: "https://images.unsplash.com/photo-1599839619722-39751411ea63?w=400&q=80" },
  { name: "Nadar", slug: "nadar", badge: "N", img: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400&q=80" },
  { name: "Kongu Vellalar", slug: "kongu-vellalar", badge: "KV", img: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&q=80" },
  { name: "Vettuva Gounder", slug: "vettuva-gounder", badge: "VG", img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80" },
  { name: "Reddiar", slug: "reddiar", badge: "R", img: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&q=80" },
  { name: "Iyer / Iyengar", slug: "iyer-iyengar", badge: "I", img: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=400&q=80" },
  { name: "Devendra Vellalar", slug: "devendra-vellalar", badge: "D", img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&q=80" },
  { name: "Agamudayar", slug: "agamudayar", badge: "A", img: "https://images.unsplash.com/photo-1609357605129-26f69add5d6e?w=400&q=80" },
  { name: "Maravar", slug: "maravar", badge: "MR", img: "https://images.unsplash.com/photo-1587271407850-8d438ca9fdf2?w=400&q=80" },
  { name: "Vishwakarma", slug: "vishwakarma", badge: "VS", img: "https://images.unsplash.com/photo-1567157577867-05ccb1388e66?w=400&q=80" },
];

const DEFAULT_CITIES = [
  "Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Tirunelveli",
  "Erode", "Vellore", "Thanjavur", "Kanyakumari", "Ooty", "Rameswaram",
  "Thoothukudi", "Dindigul", "Kanchipuram", "Nagercoil", "Karur", "Tiruppur", "Hosur", "Cuddalore"
];

const CITY_PHOTOS = {
  chennai: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=400&q=80",
  coimbatore: "https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?w=400&q=80",
  madurai: "https://images.unsplash.com/photo-1600080972464-8e5f35f63d08?w=400&q=80",
  tiruchirappalli: "https://images.unsplash.com/photo-1620766165457-a8025baa82e0?w=400&q=80",
  trichy: "https://images.unsplash.com/photo-1620766165457-a8025baa82e0?w=400&q=80",
  salem: "https://images.unsplash.com/photo-1599839619722-39751411ea63?w=400&q=80",
  tirunelveli: "https://images.unsplash.com/photo-1621252179027-94459d278660?w=400&q=80",
  erode: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&q=80",
  vellore: "https://images.unsplash.com/photo-1600100397608-f010f4c12911?w=400&q=80",
  thanjavur: "https://images.unsplash.com/photo-1567157577867-05ccb1388e66?w=400&q=80",
  kanyakumari: "https://images.unsplash.com/photo-1594736797933-d0501ba2fe65?w=400&q=80",
  ooty: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=400&q=80",
  rameswaram: "https://images.unsplash.com/photo-1514222134-b57cbb8ce073?w=400&q=80",
  thoothukudi: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&q=80",
  dindigul: "https://images.unsplash.com/photo-1580881647059-923632b8fd75?w=400&q=80",
  kanchipuram: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=400&q=80",
  nagercoil: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=400&q=80",
  karur: "https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?w=400&q=80",
  tiruppur: "https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=400&q=80",
  hosur: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=400&q=80",
  cuddalore: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&q=80",
  default: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=400&q=80"
};

const getCityPhoto = (name) => {
  const key = Object.keys(CITY_PHOTOS).find((k) => k !== "default" && name.toLowerCase().includes(k));
  return CITY_PHOTOS[key] || CITY_PHOTOS.default;
};

const searchUrl = (gender, extra = {}) => {
  const q = new URLSearchParams();
  if (gender) q.set("gender", gender);
  const e = { age_min: "18", age_max: "60", ...extra };
  Object.keys(e).forEach((k) => { if (e[k]) q.set(k, e[k]); });
  if (!e.community) q.set("allCommunities", "true");
  return `/search?${q.toString()}`;
};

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
    return () => { window.removeEventListener("resize", check); clearTimeout(t); };
  }, [children]);
  const go = (d) => {
    if (ref.current) ref.current.scrollBy({ left: d * ref.current.clientWidth * 0.8, behavior: "smooth" });
  };
  return (
    <div className={`sw-wrap${can ? " can" : ""}`}>
      <div className="sw" ref={ref}>{children}</div>
      <button type="button" className="sw-btn l" onClick={() => go(-1)} aria-label="Previous"><Ic d={<path d="M15 6l-6 6 6 6" />} s={18} w={2.4} /></button>
      <button type="button" className="sw-btn r" onClick={() => go(1)} aria-label="Next"><Ic d={<path d="M9 6l6 6-6 6" />} s={18} w={2.4} /></button>
    </div>
  );
}

function AutoSwipe({ children }) {
  const ref = useRef(null);
  const hold = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) return undefined;
    let dir = 1, pos = 0;
    const id = setInterval(() => {
      if (hold.current) { pos = el.scrollLeft; return; }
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
      <div className="hv-hero" style={{ backgroundImage: heroImage ? `url(${heroImage})` : "linear-gradient(135deg, #0B7A3B, #064E24)" }}>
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
    { icon: <Ic d={P_USER_PLUS} s={19} w={2.1} />, bg: "#E6F4EA", fg: "#0B7A3B", t: "Create Profile", to: isLoggedIn ? "/profile" : "/register" },
    { icon: <Ic d={P_SPARK} s={19} w={2.1} />, bg: "#F3E8FF", fg: "#7E22CE", t: "Porutham", to: isLoggedIn ? "/profile" : "/register" },
    { icon: <Ic d={P_CROWN} s={19} w={2.1} />, bg: "#FEF3C7", fg: "#B45309", t: "Premium", to: "/subscription" },
    { icon: <Ic d={P_SHIELD} s={19} w={2.1} />, bg: "#E0F2FE", fg: "#0369A1", t: "Verified", to: searchUrl(gender) },
  ];
  return (
    <div className="hv-in">
      <div className="hv-qa">
        {items.map((it) => (
          <Link key={it.t} to={it.to}>
            <span className="qi" style={{ background: it.bg, color: it.fg }}>{it.icon}</span>
            <span>{it.t}</span>
          </Link>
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

/* ---------------- BROWSE: community + city (SAME TEMPLATE) ---------------- */
export function PremiumBrowse({ communities, settings, gender }) {
  const cities = (settings.home_cities || "").split(",").map((c) => c.trim()).filter(Boolean);
  const cityList = cities.length > 0 ? cities.slice(0, 20) : DEFAULT_CITIES;

  const comms = communities && communities.length > 0
    ? communities.map((c, i) => {
        const fb = COMMUNITY_ITEMS[i % COMMUNITY_ITEMS.length];
        return {
          name: c.name,
          slug: c.slug,
          badge: String(c.name || "?").trim().charAt(0).toUpperCase(),
          img: fb?.img || COMMUNITY_ITEMS[0].img,
        };
      })
    : COMMUNITY_ITEMS;

  return (
    <>
      <Section title="Community" to={searchUrl(gender)}>
        <Swipe>
          {comms.map((c, i) => (
            <Link key={c.slug || i} className="hv-ct" to={searchUrl(gender, { community: c.slug })}>
              <span className="im">
                <img src={c.img} alt={c.name} loading="lazy" />
                <span className="bd">{c.badge}</span>
                <span className="nm">{c.name}</span>
              </span>
            </Link>
          ))}
        </Swipe>
      </Section>

      <Section title="City" to={searchUrl(gender)}>
        <Swipe>
          {cityList.map((c) => (
            <Link key={c} className="hv-ct" to={searchUrl(gender, { location: c })}>
              <span className="im">
                <img src={getCityPhoto(c)} alt={c} loading="lazy" />
                <span className="bd gold">★</span>
                <span className="nm">{c}</span>
              </span>
            </Link>
          ))}
        </Swipe>
      </Section>
    </>
  );
}

/* ---------------- PROFILES ---------------- */
const visible = (profiles) => (profiles || []).filter((p) => p && p.id && !p.hidden_by_owner).slice(0, 12);
const photoOf = (p) => p?.photo_url || p?.photo || p?.image || p?.avatar_url || initialsAvatar(p?.name || p?.full_name || "User");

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
    <>
      <section className="hv-sec" style={{ paddingTop: 4 }}>
        <h2 className="hv-t">Active Today<Link to={searchUrl(gender)}>View All</Link></h2>
        <div className="hv-stories">
          {list.slice(0, 8).map((p) => {
            const nm = p.name || p.full_name || "Member";
            const first = nm.split(" ")[0];
            return (
              <Link key={p.id} className="hv-ring" to={`/profile/${p.id}`}>
                <div className="ra"><span style={{ backgroundImage: `url(${photoOf(p)})` }} /></div>
                <p>{first}{p.age ? `, ${p.age}` : ""}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <Section title="Featured Profiles" to={searchUrl(gender)}>
        <AutoSwipe>{list.map((p) => <div className="pf" key={p.id}><ProfileCard user={p} isMobile /></div>)}</AutoSwipe>
      </Section>
    </>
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
      <div><b>10 Porutham</b><span>Matching</span></div>
      <div><b>Private</b><span>& Secure</span></div>
    </div>
  );
}

export function PremiumSteps() {
  const steps = [
    { icon: <Ic d={P_EDIT} s={19} w={2.1} />, t: "Register", d: "Create profile" },
    { icon: <Ic d={P_SEARCH} s={19} w={2.1} />, t: "Search", d: "Find match" },
    { icon: <Ic d={P_CHAT} s={19} w={2.1} />, t: "Connect", d: "Interest" },
    { icon: <Ic d={P_RING} s={19} w={2.1} />, t: "Marry", d: "New life" },
  ];
  return (
    <section className="hv-sec" style={{ marginTop: 16 }}>
      <h2 className="hv-t" style={{ justifyContent: "center" }}>How it Works</h2>
      <div className="hv-how">
        {steps.map((st) => (
          <div key={st.t}>
            <span className="hi">{st.icon}</span>
            <b>{st.t}</b>
            <span>{st.d}</span>
          </div>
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

/* ---------------- BENTO LUXURY FOOTER ---------------- */
export function PremiumFooter({ isLoggedIn }) {
  const communities = ["Vanniyar", "Naidu", "Kallar", "Thevar", "Mudaliyar", "Pillai", "Gounder", "Nadar", "Brahmin", "Chettiar"];
  const cities = ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Tirunelveli", "Erode", "Vellore", "Thanjavur", "Kanyakumari"];

  return (
    <footer className="bf-wrap">
      <div className="bf-strip">
        <span>✦ 100% Verified Tamil Profiles</span>
        <i>•</i>
        <span>✦ 10 Porutham Matching</span>
        <i>•</i>
        <span>✦ Private & Family Safe</span>
      </div>

      <div className="bf-in">
        <div className="bf-grid">
          {/* Brand Card */}
          <div className="bf-card bf-brand">
            <div className="bf-brand-top">
              <div className="bf-dot">D</div>
              <div>
                <h3>Delaweededs Matrimony</h3>
                <small style={{ fontSize: "0.52rem", letterSpacing: "1.5px", color: "#8A6D2F", fontWeight: 800 }}>
                  TRADITION • TRUST • TOGETHER
                </small>
              </div>
            </div>
            <p>
              தமிழ் குடும்பங்களுக்கான நம்பிக்கையான திருமண தளம். சரிபார்க்கப்பட்ட ப்ரொஃபைல்கள், 10 பொருத்தம் மற்றும் முழுமையான தனியுரிமை.
            </p>
            <div className="bf-trust">
              <span>✔ ID Verified</span>
              <span>🔒 Privacy First</span>
              <span>✨ 50K+ Families</span>
            </div>
            <div className="bf-socials">
              <a href="#instagram" className="bf-soc" aria-label="Instagram">IG</a>
              <a href="#youtube" className="bf-soc" aria-label="YouTube">YT</a>
              <a href="https://wa.me/919000000000" className="bf-soc" aria-label="WhatsApp">WA</a>
              <a href="#facebook" className="bf-soc" aria-label="Facebook">FB</a>
            </div>
          </div>

          {/* 10 Porutham Widget */}
          <div className="bf-card bf-porutham">
            <div>
              <span className="bf-pill">🔮 FREE JATHAGAM CHECK</span>
              <h4>10 பொருத்தம் பார்க்கலாமா?</h4>
              <p>உங்கள் ஜாதகத்திற்கு பொருந்தும் வரன்களை உடனே கண்டறியுங்கள்.</p>
            </div>
            <Link to={isLoggedIn ? "/profile" : "/register"} className="bf-p-btn">Porutham Check →</Link>
          </div>

          {/* WhatsApp Support */}
          <div className="bf-card bf-wa">
            <div>
              <h4>Family Support</h4>
              <p>பெற்றோர் உதவிக்கு நேரடி WhatsApp ஆதரவு (9 AM – 7 PM).</p>
            </div>
            <a href="https://wa.me/919000000000" target="_blank" rel="noreferrer" className="bf-wa-btn">
              💬 Chat on WhatsApp
            </a>
          </div>

          {/* Communities */}
          <div className="bf-card bf-col4">
            <h5>Popular Communities</h5>
            <div className="bf-chips">
              {communities.map((c) => (
                <Link key={c} to={`/search?community=${c.toLowerCase()}`} className="bf-chip">{c}</Link>
              ))}
            </div>
          </div>

          {/* Cities */}
          <div className="bf-card bf-col4">
            <h5>Top Cities</h5>
            <div className="bf-chips">
              {cities.map((c) => (
                <Link key={c} to={`/search?location=${c}`} className="bf-chip">{c}</Link>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="bf-card bf-col4">
            <h5>Quick Links</h5>
            <div className="bf-links">
              <Link to="/search">→ Browse Profiles</Link>
              <Link to="/subscription">→ Premium Plans</Link>
              <Link to="/success-stories">→ Success Stories</Link>
              <Link to={isLoggedIn ? "/search" : "/register"}>→ Register Free</Link>
              <Link to="/messages">→ Messages</Link>
              <Link to="/privacy">→ Privacy Policy</Link>
            </div>
          </div>
        </div>

        <div className="bf-bottom">
          <span>© 2026 Delaweededs Matrimony. All rights reserved.</span>
          <div>
            <Link to="/privacy">Privacy</Link>
            <Link to="/terms">Terms</Link>
            <Link to="/sitemap">Sitemap</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ---------------- FLOATING CAPSULE DOCK ---------------- */
export function PremiumTabBar({ isLoggedIn }) {
  const items = [
    { to: "/", l: "Home", icon: <Ic d={P_HOME} s={19} w={2.1} />, on: true },
    { to: "/search", l: "Search", icon: <Ic d={P_SEARCH} s={19} w={2.1} /> },
    { to: isLoggedIn ? "/messages" : "/login", l: "Chats", icon: <Ic d={P_CHAT} s={19} w={2.1} /> },
    { to: isLoggedIn ? "/dashboard" : "/login", l: isLoggedIn ? "Profile" : "Login", icon: <Ic d={P_PROFILE} s={19} w={2.1} /> },
  ];
  return (
    <nav className="hv-tabs" aria-label="Quick navigation">
      {items.map((it) => (
        <Link key={it.l} to={it.to} className={it.on ? "on" : ""} aria-current={it.on ? "page" : undefined}>
          <i>{it.icon}</i>
          {it.l}
        </Link>
      ))}
    </nav>
  );
}

/* ---------------- FLOATING NOTICE ---------------- */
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
  padding: 14px 40px 14px 14px; border-radius: 18px; background: #FFFFFF; border: 1px solid #ECEAE4; box-shadow: 0 18px 44px -14px rgba(0,0,0,.25); animation: hpFnIn .45s ease both; color: #1A1D1A; }
.hp-fn .ic { width: 42px; height: 42px; flex: 0 0 auto; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 21px; background: #E6F4EA; }
.hp-fn .pic { width: 76px; height: 76px; flex: 0 0 auto; border-radius: 12px; object-fit: cover; }
.hp-fn strong { display: block; font-size: 14.5px; line-height: 1.3; color: #0B7A3B; font-weight: 800; }
.hp-fn p { margin: 3px 0 0; font-size: 12.5px; line-height: 1.45; color: #6E756F; }
.hp-fn .when { display: inline-block; margin-top: 4px; font-size: 11.5px; font-weight: 700; color: #C89B3C; }
.hp-fn-btn { display: inline-block; margin-top: 8px; padding: 7px 14px; border-radius: 999px; font-size: 12.5px; font-weight: 700; text-decoration: none; color: #fff; background: #0B7A3B; }
.hp-fn .x { position: absolute; top: 8px; right: 8px; width: 28px; height: 28px; border-radius: 50%; border: 0; cursor: pointer; font-size: 16px; line-height: 1; background: rgba(0,0,0,.06); color: #1A1D1A; }
@keyframes hpFnIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: none; } }
@media (max-width: 640px) { .hp-fn { bottom: 82px; } }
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
