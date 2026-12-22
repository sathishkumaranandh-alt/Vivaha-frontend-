import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { initialsAvatar } from "../utils/avatar";
import ProfileCard from "./ProfileCard";

// Home page sections. Everything here is presentation only.
// Data (profiles, stories, stats, porutham …) comes from Home.js and is REAL — nothing on this page is made up.
// Colours / sizes / alignment / boxes come from Admin → Homepage (settings keys home_t_*). If the admin never
// touches a setting, the original design is used unchanged.


const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Catamaran:wght@600;700;800&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap');

:root {
  --hv-bg: #FFFFFF;
  --hv-surface: #FFFFFF;
  --hv-brand: #0A6B34;
  --hv-brand-dark: #05451F;
  --hv-brand-soft: #E8F5EE;
  --hv-brand-rgb: 10,107,52;
  --hv-gold: #B8862B;
  --hv-gold-light: #F5D98E;
  --hv-gold-soft: #FBF4E4;
  --hv-gold-rgb: 232,201,122;
  --hv-ink: #161816;
  --hv-muted: #6B7169;
  --hv-line: #EAE7DF;
}

.hv { overflow-x: hidden; font-family: 'Plus Jakarta Sans', 'Inter', system-ui, sans-serif; color: var(--hv-ink); background: var(--hv-bg); -webkit-font-smoothing: antialiased; }
.hv * { box-sizing: border-box; }
:where(.hv) a { text-decoration: none; color: inherit; }
.hv-in { max-width: 1100px; margin: 0 auto; }
.hv-pd { padding-left: 20px; padding-right: 20px; }

/* ============ SEARCH ROW ============ */
.hv-sbar { position: sticky; top: 0; z-index: 40; padding: 12px 16px 8px; background: rgba(251,249,244,.94); -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); }
.hv-sf { display: flex; align-items: center; gap: 8px; max-width: 720px; margin: 0 auto; height: 46px; padding: 0 6px 0 16px; border-radius: 999px; background: #FFFFFF; border: 1px solid var(--hv-line); box-shadow: 0 6px 20px rgba(0,0,0,.04); }
.hv-sf svg { flex: 0 0 auto; color: var(--hv-muted); }
.hv-sf input { flex: 1 1 0; display: block; min-width: 0; height: 100%; margin: 0 !important; padding: 0; border: 0; outline: 0; background: transparent; font-family: inherit; font-size: 14px; color: var(--hv-ink); }
.hv-sf button { flex: 0 0 auto; width: auto; margin: 0; height: 34px; padding: 0 18px; border: 0; border-radius: 999px; cursor: pointer; font-family: inherit; font-size: 13px; font-weight: 700; color: #fff; background: var(--hv-brand); }

/* ============ STORY IMMERSIVE HERO ============ */
.hv-find { position: relative; z-index: 6; max-width: 680px; margin: -36px 30px 0; padding: 14px; border-radius: 22px; background: var(--hv-card, #FFFFFF); border: 1px solid var(--hv-line); box-shadow: 0 16px 36px rgba(0,0,0,.12); }
.hv-find-seg { display: flex; gap: 6px; padding: 4px; margin-bottom: 10px; border-radius: 999px; background: #F1F5F1; }
.hv-find-seg button { flex: 1 1 0; height: 38px; border: 0; border-radius: 999px; background: transparent; color: var(--hv-muted); font-family: inherit; font-size: 13px; font-weight: 800; cursor: pointer; }
.hv-find-seg button.on { color: #fff; background: var(--hv-brand); box-shadow: 0 6px 14px rgba(var(--hv-brand-rgb),.35); }
.hv-find .hv-sf { box-shadow: none; }
@media (min-width: 900px) { .hv-find { margin-left: auto; margin-right: auto; } }
.hv-hero-story { position: relative; height: 480px; margin: 0 16px; border-radius: 26px; overflow: hidden; box-shadow: 0 20px 50px rgba(0,0,0,.35); background: #1A1D1A; }
.hv-hero-story .image { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: center 20%; display: block; }
.hv-hero-story::after { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(6,18,10,.55) 0%, rgba(6,18,10,0) 22%, rgba(6,18,10,0) 55%, rgba(6,18,10,.92) 100%); z-index: 2; }

.hero-progress { position: absolute; top: 12px; left: 12px; right: 12px; display: flex; gap: 4px; z-index: 4; }
.hero-progress span { flex: 1; height: 2.5px; background: rgba(255,255,255,.35); border-radius: 2px; }
.hero-progress span.active { background: #fff; }

.logo-pill-glass { display: inline-flex; align-items: center; gap: 8px; padding: 6px 12px 6px 6px; border-radius: 999px; background: rgba(255,255,255,.14); -webkit-backdrop-filter: blur(18px) saturate(180%); backdrop-filter: blur(18px) saturate(180%); border: 1px solid rgba(255,255,255,.28); box-shadow: 0 8px 24px rgba(0,0,0,.25), inset 0 1px 0 rgba(255,255,255,.35); }
.logo-pill-glass .mark { width: 28px; height: 28px; border-radius: 50%; flex-shrink: 0; display: flex; align-items: center; justify-content: center; font-family: 'Catamaran', sans-serif; font-weight: 800; font-size: 13px; color: #fff; background: linear-gradient(135deg, var(--hv-brand), var(--hv-brand-dark)); border: 1.2px solid rgba(var(--hv-gold-rgb),.6); box-shadow: inset 0 1px 0 rgba(255,255,255,.25); }
.logo-pill-glass .txt { display: flex; flex-direction: column; line-height: 1; }
.logo-pill-glass .name { font-family: 'Catamaran', sans-serif; font-size: .8rem; font-weight: 800; color: #fff; }
.logo-pill-glass .sub { font-size: .44rem; font-weight: 800; letter-spacing: 1.2px; text-transform: uppercase; color: var(--hv-gold-light); margin-top: 1px; }

.hero-top { position: absolute; top: 26px; left: 14px; right: 14px; display: flex; justify-content: space-between; align-items: center; z-index: 4; }
.live-tag { display: inline-flex; align-items: center; gap: 6px; font-size: .54rem; font-weight: 800; color: var(--hv-gold-light); text-transform: uppercase; letter-spacing: 1.4px; }
.live-tag .dot { width: 6px; height: 6px; border-radius: 50%; background: var(--hv-gold-light); box-shadow: 0 0 8px rgba(var(--hv-gold-rgb),.9); animation: hvPulse 1.5s infinite; }

.hero-content { position: absolute; left: 20px; right: 20px; bottom: 56px; z-index: 4; }
.hero-eyebrow { display: inline-flex; align-items: center; gap: 5px; padding: 4px 9px 4px 7px; border-radius: 999px; font-size: .54rem; font-weight: 800; letter-spacing: 1.2px; text-transform: uppercase; color: var(--hv-gold-light); background: rgba(var(--hv-gold-rgb),.14); border: 1px solid rgba(var(--hv-gold-rgb),.35); -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); margin-bottom: 12px; }
.hero-title { font-family: 'Catamaran', sans-serif; font-size: 2rem; font-weight: 800; line-height: 1.02; color: #fff; margin-bottom: 8px; text-shadow: 0 2px 14px rgba(0,0,0,.6); }
.hero-title .accent { background: linear-gradient(135deg, var(--hv-gold-light), #F5D98E); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
.hero-sub { font-size: .78rem; color: #E5E7EB; margin-bottom: 4px; }
.hero-tamil { font-size: .74rem; font-weight: 700; color: var(--hv-gold-light); margin-bottom: 14px; }
.hero-cta-row { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; margin-bottom: 12px; }
.cta-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; padding: 10px 18px; border-radius: 999px; font-weight: 800; font-size: .78rem; color: #fff; background: linear-gradient(135deg, var(--hv-brand), var(--hv-brand-dark)); box-shadow: 0 8px 20px rgba(var(--hv-brand-rgb),.5), inset 0 1px 0 rgba(255,255,255,.15); text-decoration: none; position: relative; overflow: hidden; transition: transform .2s ease; }
.cta-btn:hover { transform: translateY(-1px); }
.cta-btn::after { content: ""; position: absolute; top: 0; left: -100%; width: 100%; height: 100%; background: linear-gradient(90deg, transparent, rgba(255,255,255,.3), transparent); animation: hvShine 2.8s infinite; }
@keyframes hvShine { 0% { left: -100%; } 60%, 100% { left: 100%; } }

.seg-glass { display: inline-flex; padding: 3px; border-radius: 999px; background: rgba(255,255,255,.14); -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px); border: 1px solid rgba(255,255,255,.24); }
.seg-glass button { padding: 0 13px; height: 30px; border: 0; border-radius: 999px; background: transparent; color: #fff; font-weight: 700; font-size: 11.5px; cursor: pointer; font-family: inherit; }
.seg-glass button.on { color: var(--hv-brand-dark); background: #fff; }

.swipe-hint { display: flex; align-items: center; gap: 6px; font-size: .54rem; font-weight: 800; color: rgba(255,255,255,.55); text-transform: uppercase; letter-spacing: 1.4px; justify-content: center; margin-top: 6px; }
.swipe-hint .arrow { display: inline-block; animation: hvBob 1.5s infinite; }
@keyframes hvBob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }

/* ============ LIVE TICKER ============ */
.hv-ticker { display: flex; align-items: center; background: linear-gradient(90deg, var(--hv-brand-dark) 0%, var(--hv-brand) 50%, var(--hv-brand-dark) 100%); color: #fff; border-radius: 14px; padding: 9px 13px; margin: 14px 16px 16px; overflow: hidden; box-shadow: 0 8px 20px rgba(var(--hv-brand-rgb),.3); }
.hv-ticker-live { display: flex; align-items: center; gap: 6px; flex-shrink: 0; padding-right: 11px; border-right: 1px solid rgba(255,255,255,.22); font-size: .6rem; font-weight: 800; color: var(--hv-gold-light); }
.hv-live-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--hv-gold-light); animation: hvPulse 1.5s infinite; }
@keyframes hvPulse { 0%, 100% { box-shadow: 0 0 0 0 rgba(var(--hv-gold-rgb),.7); } 50% { box-shadow: 0 0 0 8px rgba(var(--hv-gold-rgb),0); } }
.hv-ticker-track { flex: 1; overflow: hidden; margin-left: 11px; }
.hv-ticker-list { display: flex; gap: 32px; animation: hvScrollTick 28s linear infinite; white-space: nowrap; }
@keyframes hvScrollTick { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
.hv-ticker-item { font-size: .68rem; font-weight: 600; color: #E5E7EB; }
.hv-ticker-item b { color: var(--hv-gold-light); font-weight: 800; }

/* ============ QUICK ACTIONS ============ */
.hv-qa { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; padding: 16px 16px 14px; }
.hv-qa a { display: flex; flex-direction: column; align-items: center; gap: 7px; padding: 10px 4px; border-radius: 16px; background: var(--hv-surface); border: 1px solid var(--hv-line); transition: transform .2s ease; }
.hv-qa a:hover { transform: translateY(-2px); }
.hv-qa .qi { width: 36px; height: 36px; border-radius: 11px; display: flex; align-items: center; justify-content: center; }
.hv-qa span { font-size: .64rem; font-weight: 700; text-align: center; color: var(--hv-ink); line-height: 1.2; }

/* ============ STATS ============ */
.hv-stats { display: flex; justify-content: space-around; margin: 0 16px 16px; padding: 18px 20px; background: linear-gradient(135deg, var(--hv-gold-soft) 0%, #F5F0E4 100%); border: 1px solid var(--hv-line); border-radius: 20px; }
.hv-stats div { text-align: center; position: relative; flex: 1; }
.hv-stats div + div::before { content: ""; position: absolute; left: 0; top: 20%; bottom: 20%; width: 1px; background: var(--hv-line); }
.hv-stats b { display: block; font-family: 'Catamaran', sans-serif; font-size: 1.5rem; font-weight: 800; background: linear-gradient(135deg, var(--hv-brand), var(--hv-gold)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; line-height: 1.1; }
.hv-stats span { display: block; margin-top: 2px; font-size: .6rem; font-weight: 700; text-transform: uppercase; color: var(--hv-muted); letter-spacing: .5px; }

/* ============ MUHURTHAM ============ */
.hv-muhurtham { margin: 0 16px 16px; padding: 16px 18px; background: linear-gradient(135deg, var(--hv-gold-soft) 0%, #F5E6C8 100%); border: 1px solid #E8D3A7; border-radius: 22px; position: relative; overflow: hidden; }
.hv-muhurtham::before { content: ""; position: absolute; right: -30px; top: -30px; width: 120px; height: 120px; border-radius: 50%; border: 16px solid rgba(200,155,60,.14); pointer-events: none; }
.hv-mh-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; position: relative; z-index: 2; }
.hv-mh-label { font-size: .6rem; font-weight: 800; text-transform: uppercase; letter-spacing: 1.2px; color: #854D0E; }
.hv-mh-date { font-family: 'Catamaran', sans-serif; font-size: .8rem; font-weight: 800; color: #4A3208; }
.hv-mh-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; position: relative; z-index: 2; }
.hv-mh-cell { background: rgba(255,255,255,.65); border-radius: 12px; padding: 8px 6px; text-align: center; border: 1px solid rgba(200,155,60,.28); }
.hv-mh-cell small { display: block; font-size: .56rem; font-weight: 800; text-transform: uppercase; color: #854D0E; margin-bottom: 2px; }
.hv-mh-cell b { font-family: 'Catamaran', sans-serif; font-size: .82rem; font-weight: 800; color: #4A3208; }

/* ============ AGE PILLS ============ */
.hv-ages { display: flex; gap: 8px; overflow-x: auto; -webkit-overflow-scrolling: touch; overscroll-behavior-x: contain; padding: 4px 16px 12px; scrollbar-width: none; }
.hv-ages::-webkit-scrollbar { display: none; }
.hv-ages a { flex: 0 0 auto; padding: 7px 14px; border-radius: 999px; font-size: .76rem; font-weight: 700; white-space: nowrap; color: var(--hv-muted); background: var(--hv-surface); border: 1px solid var(--hv-line); }
.hv-ages a.on { color: #fff; background: var(--hv-brand); border-color: var(--hv-brand); }

/* ============ SECTIONS ============ */
.hv-sec { margin-bottom: 22px; padding-top: 8px; }
.hv .hv-t { display: flex; justify-content: space-between; align-items: baseline; margin: 0 0 10px; padding: 0 16px 0 20px; font-family: 'Catamaran', 'Plus Jakarta Sans', sans-serif; font-size: 1.15rem !important; font-weight: 800; color: var(--hv-ink); position: relative; }
.hv-t::before { content: ""; position: absolute; left: 8px; top: .3em; width: 4px; height: 1em; background: linear-gradient(180deg, var(--hv-gold), var(--hv-gold-light)); border-radius: 2px; }
.hv-t a { font-size: .78rem; font-weight: 700; color: var(--hv-brand); }
.sw-wrap { position: relative; }
.sw { display: flex; flex-wrap: nowrap; gap: 13px; overflow-x: auto; padding: 4px 16px 10px; scrollbar-width: none; scroll-snap-type: x proximity; scroll-padding-left: 16px; -webkit-overflow-scrolling: touch; overscroll-behavior-x: contain; scroll-behavior: smooth; -webkit-mask-image: linear-gradient(to right, transparent 0%, black 2%, black 96%, transparent 100%); mask-image: linear-gradient(to right, transparent 0%, black 2%, black 96%, transparent 100%); }
.sw::-webkit-scrollbar { display: none; }
.sw > * { flex: 0 0 auto; scroll-snap-align: start; }
.sw-btn { display: none; position: absolute; top: 42%; transform: translateY(-50%); width: 36px; height: 36px; border-radius: 50%; border: 1px solid var(--hv-line); cursor: pointer; z-index: 3; background: #fff; color: var(--hv-ink); box-shadow: 0 6px 16px rgba(0,0,0,.12); align-items: center; justify-content: center; }
.sw-btn.l { left: 6px; }
.sw-btn.r { right: 6px; }


/* ============ SMOOTH MOTION ============ */
.sw > *, .hv-ct, .hv-qa a, .hv-ages a { transition: transform .18s ease, box-shadow .18s ease; -webkit-tap-highlight-color: transparent; }
.sw > *:active, .hv-ct:active, .hv-qa a:active, .hv-ages a:active { transform: scale(.97); }
.hv-rv { opacity: 0; transform: translateY(18px); transition: opacity .55s ease, transform .55s cubic-bezier(.2,.7,.2,1); }
.hv-rv.on { opacity: 1; transform: none; }
@media (prefers-reduced-motion: reduce) {
  .hv-rv { opacity: 1; transform: none; transition: none; }
  .sw { scroll-behavior: auto; }
  .sw > *, .hv-ct, .hv-qa a, .hv-ages a { transition: none; }
}

/* ============ COMMUNITY & CITY CARDS ============ */
.hv-ct { width: 132px; display: block; }
.hv-ct .im { position: relative; display: block; width: 132px; height: 92px; border-radius: 18px; overflow: hidden; box-shadow: 0 6px 16px rgba(0,0,0,.08); background: #1A1D1A; }
.hv-ct .im img { width: 100%; height: 100%; object-fit: cover; object-position: center 25%; display: block; }
.hv-ct .im::after { content: ""; position: absolute; inset: 0; background: linear-gradient(to top, rgba(8,14,10,.88) 0%, rgba(8,14,10,.25) 55%, transparent 100%); }
.hv-ct .nm { position: absolute; bottom: 8px; left: 10px; right: 10px; z-index: 2; color: #FFFFFF; font-size: .76rem; font-weight: 800; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; text-shadow: 0 2px 6px rgba(0,0,0,.75); }
.hv-ct .bd { position: absolute; top: 8px; right: 8px; z-index: 2; background: rgba(255,255,255,.92); color: var(--hv-brand); font-size: .58rem; font-weight: 800; padding: 2px 7px; border-radius: 999px; }
.hv-ct .bd.gold { background: linear-gradient(135deg, var(--hv-gold-light), var(--hv-gold)); color: var(--hv-brand-dark); }

/* ============ 12 RASI CARDS (UNIFIED) ============ */
.hv-rasi { position: relative; width: 118px; border-radius: 22px; padding: 14px 10px 12px; text-align: center; overflow: hidden; color: #fff; background: linear-gradient(145deg, var(--hv-brand) 0%, var(--hv-brand-dark) 100%); box-shadow: 0 8px 20px rgba(var(--hv-brand-rgb),.22); transition: transform .25s ease, box-shadow .25s ease; }
.hv-rasi:hover { transform: translateY(-3px); box-shadow: 0 12px 28px rgba(var(--hv-brand-rgb),.32); }
.hv-rasi::before { content: ""; position: absolute; top: 12px; right: 12px; width: 8px; height: 8px; border-radius: 50%; background: var(--hv-gold-light); opacity: .9; pointer-events: none; }
.hv-rasi::after { content: ""; position: absolute; top: -18px; right: -18px; width: 68px; height: 68px; border-radius: 50%; background: rgba(255,255,255,.14); pointer-events: none; }
.hv-rasi-el { position: absolute; top: 8px; left: 8px; display: inline-flex; background: rgba(0,0,0,.28); color: #fff; font-size: .52rem; font-weight: 800; padding: 2px 7px; border-radius: 999px; z-index: 2; }
.hv-rasi-sym { position: relative; width: 46px; height: 46px; margin: 4px auto 8px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: rgba(255,255,255,.18); border: 1.5px solid rgba(255,255,255,.4); z-index: 2; font-size: 1.4rem; }
.hv-rasi.hv-r-aries .hv-rasi-sym { background: #FF6B6B; }
.hv-rasi.hv-r-taurus .hv-rasi-sym { background: #22C55E; }
.hv-rasi.hv-r-gemini .hv-rasi-sym { background: #FACC15; }
.hv-rasi.hv-r-cancer .hv-rasi-sym { background: #60A5FA; }
.hv-rasi.hv-r-leo .hv-rasi-sym { background: #FF9A3C; }
.hv-rasi.hv-r-virgo .hv-rasi-sym { background: #10B981; }
.hv-rasi.hv-r-libra .hv-rasi-sym { background: #38BDF8; }
.hv-rasi.hv-r-scorpio .hv-rasi-sym { background: #7C3AED; }
.hv-rasi.hv-r-sag .hv-rasi-sym { background: #F59E0B; }
.hv-rasi.hv-r-cap .hv-rasi-sym { background: #78716C; }
.hv-rasi.hv-r-aqua .hv-rasi-sym { background: #A78BFA; }
.hv-rasi.hv-r-pisces .hv-rasi-sym { background: #06B6D4; }
.hv-rasi-ta { font-family: 'Catamaran', sans-serif; font-size: .92rem; font-weight: 800; line-height: 1.05; margin-bottom: 2px; position: relative; z-index: 2; }
.hv-rasi-en { font-size: .54rem; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; opacity: .75; margin-bottom: 6px; position: relative; z-index: 2; }
.hv-rasi-cnt { display: inline-flex; background: rgba(255,255,255,.22); color: #fff; font-size: .56rem; font-weight: 800; padding: 3px 9px; border-radius: 999px; position: relative; z-index: 2; border: 1px solid rgba(255,255,255,.28); }

/* ============ THERMOMETER ============ */
.hv-thermo { max-width: 1068px; margin: 16px auto; background: #fff; border: 1px solid var(--hv-line); border-radius: 24px; padding: 18px; box-shadow: 0 12px 28px rgba(var(--hv-brand-rgb),.08); }
.hv-th-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
.hv-th-hl { display: flex; align-items: center; gap: 10px; }
.hv-th-icon { width: 40px; height: 40px; border-radius: 12px; background: linear-gradient(135deg, #FEE2E2, #FCA5A5); display: flex; align-items: center; justify-content: center; font-size: 1.2rem; }
.hv-th-head h3 { font-family: 'Catamaran', sans-serif; font-size: 1.02rem; font-weight: 800; color: var(--hv-brand-dark); }
.hv-th-head small { display: block; font-size: .62rem; color: var(--hv-muted); font-weight: 600; }
.hv-th-badge { background: var(--hv-brand); color: #fff; padding: 6px 12px; border-radius: 999px; font-family: 'Catamaran', sans-serif; font-weight: 800; font-size: .82rem; }
.hv-th-body { display: flex; gap: 20px; align-items: center; }
.hv-th-viz { position: relative; width: 44px; height: 195px; flex-shrink: 0; }
.hv-th-tube { position: absolute; left: 50%; top: 0; transform: translateX(-50%); width: 16px; height: 155px; background: #E5E7EB; border-radius: 999px; overflow: hidden; }
.hv-th-fill { position: absolute; bottom: 0; left: 0; right: 0; height: 85%; background: linear-gradient(to top, var(--hv-brand-dark) 0%, var(--hv-brand) 40%, var(--hv-gold-light) 80%, #EF4444 100%); border-radius: 999px; }
.hv-th-bulb { position: absolute; left: 50%; bottom: 0; transform: translateX(-50%); width: 44px; height: 44px; border-radius: 50%; background: linear-gradient(145deg, #EF4444, #B91C1C); box-shadow: 0 4px 12px rgba(220,38,38,.4); }
.hv-th-ticks { position: absolute; left: 34px; top: 0; height: 155px; display: flex; flex-direction: column; justify-content: space-between; }
.hv-th-ticks span { font-size: .52rem; font-weight: 800; color: var(--hv-muted); }
.hv-th-breakdown { flex: 1; }
.hv-th-row { display: flex; justify-content: space-between; align-items: center; padding: 7px 0; border-bottom: 1px dashed var(--hv-line); font-size: .72rem; }
.hv-th-row:last-child { border-bottom: none; }
.hv-th-row .lbl { display: flex; align-items: center; gap: 6px; color: var(--hv-ink); font-weight: 700; }
.hv-th-row .dot { width: 6px; height: 6px; border-radius: 50%; background: var(--hv-brand); }
.hv-th-row .dot.miss { background: #EF4444; }
.hv-th-row .val { display: flex; align-items: center; gap: 4px; font-weight: 800; color: var(--hv-brand); }
.hv-th-row .val.miss { color: #EF4444; }

/* ============ RASI SUMMARY ============ */
.hv-rs { max-width: 1068px; margin: 16px auto; background: linear-gradient(145deg, #FFFFFF 0%, #FBF9F4 100%); border: 1px solid var(--hv-line); border-radius: 24px; padding: 18px; box-shadow: 0 12px 28px rgba(var(--hv-brand-rgb),.06); position: relative; overflow: hidden; }
.hv-rs::before { content: "🌙"; position: absolute; right: 16px; top: 12px; font-size: 4rem; opacity: .06; }
.hv-rs-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; position: relative; z-index: 2; }
.hv-rs-hl { display: flex; align-items: center; gap: 10px; }
.hv-rs-icon { width: 42px; height: 42px; border-radius: 12px; background: linear-gradient(135deg, var(--hv-gold-soft), #F5E6C8); border: 1px solid #E8D3A7; display: flex; align-items: center; justify-content: center; font-size: 1.2rem; }
.hv-rs-head h3 { font-family: 'Catamaran', sans-serif; font-size: 1.02rem; font-weight: 800; color: var(--hv-brand-dark); }
.hv-rs-head small { display: block; font-size: .62rem; color: var(--hv-muted); font-weight: 600; }
.hv-rs-badge { font-size: .56rem; font-weight: 800; background: var(--hv-brand-soft); color: var(--hv-brand); padding: 4px 9px; border-radius: 999px; border: 1px solid #B7E4C7; }
.hv-rs-body { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; position: relative; z-index: 2; }
@media (min-width: 600px) { .hv-rs-body { grid-template-columns: repeat(4, 1fr); } }
.hv-rs-item { background: var(--hv-bg); border: 1px solid var(--hv-line); border-radius: 14px; padding: 12px 10px; text-align: center; }
.hv-rs-item .ic { width: 32px; height: 32px; border-radius: 50%; background: var(--hv-brand-soft); display: flex; align-items: center; justify-content: center; margin: 0 auto 6px; font-size: 1rem; }
.hv-rs-item.gold .ic { background: var(--hv-gold-soft); }
.hv-rs-item .lbl { font-size: .58rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.6px; color: var(--hv-muted); margin-bottom: 3px; }
.hv-rs-item .val { font-family: 'Catamaran', sans-serif; font-size: .86rem; font-weight: 800; color: var(--hv-brand-dark); }
.hv-rs-item .sub { font-size: .56rem; font-weight: 700; color: var(--hv-muted); margin-top: 1px; }
.hv-rs-cta { display: flex; gap: 8px; margin-top: 12px; position: relative; z-index: 2; }
.hv-rs-p { flex: 1; padding: 10px 16px; background: var(--hv-brand); color: #fff; border-radius: 12px; font-family: inherit; font-weight: 800; font-size: .74rem; text-align: center; box-shadow: 0 6px 16px rgba(var(--hv-brand-rgb),.25); }
.hv-rs-s { padding: 10px 16px; background: #fff; color: var(--hv-brand); border: 1.5px solid var(--hv-brand); border-radius: 12px; font-family: inherit; font-weight: 800; font-size: .74rem; display: inline-flex; align-items: center; }

/* ============ PORUTHAM CALCULATOR ============ */
.hv-calc { max-width: 1068px; margin: 16px auto; background: #fff; border: 1px solid var(--hv-line); border-radius: 24px; padding: 18px; box-shadow: 0 12px 28px rgba(var(--hv-brand-rgb),.08); }
.hv-ca-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
.hv-ca-hl { display: flex; align-items: center; gap: 10px; }
.hv-ca-icon { width: 44px; height: 44px; border-radius: 12px; background: linear-gradient(135deg, var(--hv-gold-soft), #F5E6C8); border: 1px solid #E8D3A7; display: flex; align-items: center; justify-content: center; font-size: 1.3rem; }
.hv-ca-head h3 { font-family: 'Catamaran', sans-serif; font-size: 1.02rem; font-weight: 800; color: var(--hv-brand-dark); }
.hv-ca-head small { display: block; font-size: .62rem; color: var(--hv-muted); font-weight: 600; }
.hv-ca-badge { font-size: .56rem; font-weight: 800; background: var(--hv-brand-soft); color: var(--hv-brand); padding: 4px 9px; border-radius: 999px; border: 1px solid #B7E4C7; }
.hv-ca-form { display: grid; grid-template-columns: 1fr; gap: 10px; }
.hv-ca-field { background: var(--hv-bg); border: 1px solid var(--hv-line); border-radius: 14px; padding: 10px; }
.hv-ca-label { display: flex; align-items: center; gap: 6px; font-size: .64rem; font-weight: 800; text-transform: uppercase; color: var(--hv-brand-dark); margin-bottom: 7px; }
.hv-ca-label .dot { width: 7px; height: 7px; border-radius: 50%; background: var(--hv-brand); }
.hv-ca-label .dot.pink { background: #EC4899; }
.hv-ca-label .dot.blue { background: #3B82F6; }
.hv-ca-chips { display: flex; gap: 5px; overflow-x: auto; scrollbar-width: none; padding-bottom: 3px; }
.hv-ca-chips::-webkit-scrollbar { display: none; }
.hv-ca-chip { flex: 0 0 auto; padding: 5px 10px; border-radius: 8px; background: #fff; border: 1px solid var(--hv-line); font-size: .66rem; font-weight: 700; color: var(--hv-ink); cursor: pointer; font-family: inherit; }
.hv-ca-chip.on { background: var(--hv-brand); color: #fff; border-color: var(--hv-brand); }
.hv-ca-result { grid-column: 1 / -1; background: linear-gradient(135deg, var(--hv-gold-soft) 0%, #F5E6C8 100%); border: 1px solid #E8D3A7; border-radius: 14px; padding: 12px 14px; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.hv-ca-result small { display: block; font-size: .58rem; font-weight: 800; text-transform: uppercase; color: #854D0E; margin-bottom: 2px; }
.hv-ca-result b { font-family: 'Catamaran', sans-serif; font-size: .82rem; font-weight: 800; color: #4A3208; }
.hv-ca-btn { background: var(--hv-brand-dark); color: var(--hv-gold-light); border: none; cursor: pointer; font-family: inherit; font-size: .74rem; font-weight: 800; padding: 10px 18px; border-radius: 999px; display: inline-flex; align-items: center; gap: 6px; }

/* ============ VOICE INTRO ============ */
.hv-voice { width: 165px; background: #fff; border: 1px solid var(--hv-line); border-radius: 22px; padding: 12px; box-shadow: 0 8px 20px rgba(0,0,0,.06); }
.hv-voice-im { position: relative; width: 100%; height: 130px; border-radius: 16px; overflow: hidden; margin-bottom: 10px; }
.hv-voice-im img { width: 100%; height: 100%; object-fit: cover; }
.hv-voice-im::after { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, transparent 40%, rgba(0,0,0,.75) 100%); }
.hv-voice-v { position: absolute; top: 8px; left: 8px; background: rgba(255,255,255,.95); color: var(--hv-brand); font-size: .56rem; font-weight: 800; padding: 2px 7px; border-radius: 999px; z-index: 2; }
.hv-voice-t { position: absolute; bottom: 8px; right: 8px; background: rgba(0,0,0,.65); color: #fff; font-size: .56rem; font-weight: 800; padding: 2px 6px; border-radius: 6px; z-index: 2; }
.hv-voice-info { margin-bottom: 10px; }
.hv-voice-name { font-family: 'Catamaran', sans-serif; font-size: .9rem; font-weight: 800; color: var(--hv-ink); margin-bottom: 2px; }
.hv-voice-loc { font-size: .64rem; color: var(--hv-muted); font-weight: 600; }
.hv-voice-player { display: flex; align-items: center; gap: 8px; background: var(--hv-brand-soft); border-radius: 999px; padding: 6px; border: 1px solid #B7E4C7; }
.hv-voice-play { width: 30px; height: 30px; border-radius: 50%; background: var(--hv-brand); color: #fff; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.hv-voice-play svg { width: 12px; height: 12px; fill: #fff; margin-left: 1px; }
.hv-voice-wave { flex: 1; display: flex; align-items: center; gap: 2px; height: 20px; overflow: hidden; }
.hv-voice-wave span { flex: 1; background: var(--hv-brand); border-radius: 2px; opacity: 0.5; }
.hv-voice-wave span:nth-child(1) { height: 40%; }
.hv-voice-wave span:nth-child(2) { height: 70%; }
.hv-voice-wave span:nth-child(3) { height: 90%; }
.hv-voice-wave span:nth-child(4) { height: 60%; }
.hv-voice-wave span:nth-child(5) { height: 85%; }
.hv-voice-wave span:nth-child(6) { height: 45%; }
.hv-voice-wave span:nth-child(7) { height: 75%; }

/* ============ SUCCESS REELS ============ */
.hv-reel { position: relative; width: 158px; height: 275px; border-radius: 20px; overflow: hidden; background: #1A1D1A; box-shadow: 0 10px 24px rgba(0,0,0,.15); }
.hv-reel img { width: 100%; height: 100%; object-fit: cover; display: block; }
.hv-reel::after { content: ""; position: absolute; inset: 0; background: linear-gradient(to top, rgba(0,0,0,.92) 0%, rgba(0,0,0,.2) 45%, rgba(0,0,0,.35) 100%); }
.hv-reel-top { position: absolute; top: 10px; left: 10px; right: 10px; display: flex; justify-content: space-between; align-items: center; z-index: 2; }
.hv-reel-pill { background: rgba(0,0,0,.55); color: #fff; font-size: .56rem; font-weight: 800; padding: 3px 8px; border-radius: 999px; }
.hv-reel-dur { background: rgba(0,0,0,.55); color: #fff; font-size: .56rem; font-weight: 800; padding: 3px 7px; border-radius: 999px; }
.hv-reel-play { position: absolute; left: 50%; top: 50%; transform: translate(-50%,-50%); z-index: 2; width: 48px; height: 48px; border-radius: 50%; background: rgba(255,255,255,.95); display: flex; align-items: center; justify-content: center; }
.hv-reel-play svg { width: 20px; height: 20px; fill: var(--hv-brand-dark); margin-left: 3px; }
.hv-reel-info { position: absolute; bottom: 10px; left: 10px; right: 10px; z-index: 2; color: #fff; }
.hv-reel-v { display: inline-flex; background: rgba(232,201,122,.95); color: var(--hv-brand-dark); font-size: .54rem; font-weight: 800; padding: 3px 8px; border-radius: 999px; margin-bottom: 5px; }
.hv-reel-nm { font-family: 'Catamaran', sans-serif; font-size: .88rem; font-weight: 800; line-height: 1.15; margin-bottom: 2px; }
.hv-reel-cap { font-size: .62rem; color: #D1FAE5; line-height: 1.35; }
.hv-reel-views { font-size: .56rem; font-weight: 800; color: var(--hv-gold-light); margin-top: 4px; display: inline-block; }

/* ============ MATCH OF THE DAY — LIGHT GLASS ============ */
.hv-motd {
  max-width: 1068px; margin: 16px auto; padding: 20px; border-radius: 26px;
  position: relative; overflow: hidden; color: var(--hv-ink);
  background: #FFFFFF;
  border: 1px solid var(--hv-line);
  box-shadow: 0 12px 34px rgba(0,0,0,.06);
}
.hv-motd::before { content: ""; position: absolute; right: -40px; top: -40px; width: 220px; height: 220px; border-radius: 50%; border: 2px dashed rgba(200,155,60,.28); pointer-events: none; }
.hv-motd-badge { display: inline-flex; background: linear-gradient(135deg, rgba(var(--hv-brand-rgb),.14), rgba(var(--hv-gold-rgb),.22)); color: var(--hv-brand-dark); font-size: .58rem; font-weight: 800; padding: 5px 11px; border-radius: 999px; border: 1px solid rgba(var(--hv-brand-rgb),.28); margin-bottom: 12px; position: relative; z-index: 2; box-shadow: 0 4px 12px rgba(var(--hv-brand-rgb),.1), inset 0 1px 0 rgba(255,255,255,.9); }
.hv-motd-top { display: flex; gap: 16px; align-items: center; position: relative; z-index: 2; margin-bottom: 12px; }
.hv-motd-pair { position: relative; display: flex; flex-shrink: 0; }
.hv-motd-av { width: 74px; height: 74px; border-radius: 50%; overflow: hidden; border: 3px solid var(--hv-gold-light); box-shadow: 0 8px 20px rgba(var(--hv-brand-rgb),.25), 0 0 0 3px rgba(var(--hv-gold-rgb),.35); background: #1A1D1A; }
.hv-motd-av img { width: 100%; height: 100%; object-fit: cover; }
.hv-motd-av.b { margin-left: -18px; }
.hv-motd-heart { position: absolute; left: 50%; top: 50%; transform: translate(-50%,-50%); width: 32px; height: 32px; border-radius: 50%; background: linear-gradient(135deg, #EF4444, #DC2626); display: flex; align-items: center; justify-content: center; color: #fff; font-size: .92rem; border: 2.5px solid #fff; z-index: 2; box-shadow: 0 6px 16px rgba(239,68,68,.45); }
.hv-motd-compat { flex: 1; text-align: center; }
.hv-motd-ring { position: relative; width: 74px; height: 74px; margin: 0 auto; }
.hv-motd-ring svg { transform: rotate(-90deg); }
.hv-motd-ring-bg { stroke: rgba(var(--hv-brand-rgb),.15); stroke-width: 6; fill: none; }
.hv-motd-ring-fg { stroke: var(--hv-brand); stroke-width: 6; fill: none; stroke-linecap: round; stroke-dasharray: 178; stroke-dashoffset: 18; }
.hv-motd-ring-val { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; font-family: 'Catamaran', sans-serif; font-weight: 800; line-height: 1; }
.hv-motd-ring-val b { font-size: 1.25rem; color: var(--hv-brand-dark); }
.hv-motd-ring-val small { font-size: .46rem; color: var(--hv-muted); margin-top: 2px; }
.hv-motd-lbl { font-size: .6rem; font-weight: 800; color: var(--hv-gold); margin-top: 5px; text-transform: uppercase; }
.hv-motd-info { position: relative; z-index: 2; }
.hv-motd-names { font-family: 'Catamaran', sans-serif; font-size: 1.3rem; font-weight: 800; margin-bottom: 4px; line-height: 1.15; color: var(--hv-ink); }
.hv-motd-names span { color: var(--hv-brand); font-size: 0.85em; }
.hv-motd-meta { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }
.hv-motd-meta span { font-size: .64rem; font-weight: 700; background: rgba(var(--hv-brand-rgb),.1); padding: 3px 9px; border-radius: 999px; color: var(--hv-brand-dark); border: 1px solid rgba(var(--hv-brand-rgb),.22); box-shadow: inset 0 1px 0 rgba(255,255,255,.7); }
.hv-motd-quote { font-size: .76rem; line-height: 1.5; color: #3A3F3A; font-style: italic; padding-left: 12px; border-left: 3px solid var(--hv-gold-light); margin-bottom: 12px; }
.hv-motd-cta { display: flex; gap: 8px; flex-wrap: wrap; position: relative; z-index: 2; }
.hv-motd-p { flex: 1; min-width: 140px; padding: 10px 14px; border-radius: 12px; background: linear-gradient(135deg, var(--hv-brand), var(--hv-brand-dark)); color: var(--hv-gold-light); font-weight: 800; font-size: .76rem; text-align: center; border: none; cursor: pointer; font-family: inherit; box-shadow: 0 8px 20px rgba(var(--hv-brand-rgb),.4), inset 0 1px 0 rgba(255,255,255,.15); transition: transform .2s ease, box-shadow .2s ease; }
.hv-motd-p:hover { transform: translateY(-1px); box-shadow: 0 12px 26px rgba(var(--hv-brand-rgb),.5), inset 0 1px 0 rgba(255,255,255,.15); }
.hv-motd-s { padding: 10px 14px; border-radius: 12px; background: rgba(255,255,255,.75); border: 1.5px solid var(--hv-brand); color: var(--hv-brand); font-weight: 700; font-size: .76rem; box-shadow: 0 4px 12px rgba(var(--hv-brand-rgb),.1), inset 0 1px 0 rgba(255,255,255,.9); transition: all .2s ease; }
.hv-motd-s:hover { background: var(--hv-brand); color: #fff; }

/* ============ AI CHAT ============ */
.hv-chat { max-width: 1068px; margin: 16px auto; background: #fff; border: 1px solid var(--hv-line); border-radius: 24px; padding: 18px; box-shadow: 0 12px 28px rgba(var(--hv-brand-rgb),.06); }
.hv-ch-head { display: flex; align-items: center; gap: 12px; margin-bottom: 14px; }
.hv-ch-av { position: relative; width: 48px; height: 48px; border-radius: 50%; background: linear-gradient(135deg, var(--hv-brand), var(--hv-brand-dark)); color: var(--hv-gold-light); display: flex; align-items: center; justify-content: center; font-size: 1.3rem; }
.hv-ch-online { position: absolute; bottom: 0; right: 0; width: 12px; height: 12px; border-radius: 50%; background: #10B981; border: 2px solid #fff; }
.hv-ch-info h3 { font-family: 'Catamaran', sans-serif; font-size: 1rem; font-weight: 800; color: var(--hv-brand-dark); margin-bottom: 2px; }
.hv-ch-info small { display: flex; align-items: center; gap: 5px; font-size: .62rem; font-weight: 600; color: var(--hv-muted); }
.hv-ch-body { background: var(--hv-bg); border-radius: 16px; padding: 14px; margin-bottom: 12px; display: flex; flex-direction: column; gap: 8px; }
.hv-ch-msg { max-width: 85%; padding: 9px 12px; font-size: .74rem; line-height: 1.4; border-radius: 14px; font-weight: 500; }
.hv-ch-msg.bot { background: #fff; color: var(--hv-ink); border: 1px solid var(--hv-line); border-bottom-left-radius: 4px; align-self: flex-start; }
.hv-ch-msg.user { background: var(--hv-brand); color: #fff; border-bottom-right-radius: 4px; align-self: flex-end; }
.hv-ch-quick { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }
.hv-ch-chip { background: #fff; border: 1px solid var(--hv-brand); color: var(--hv-brand); font-size: .66rem; font-weight: 700; padding: 6px 12px; border-radius: 999px; cursor: pointer; font-family: inherit; }
.hv-ch-input-row { display: flex; gap: 8px; align-items: center; }
.hv-ch-input { flex: 1; height: 42px; padding: 0 14px; border-radius: 999px; border: 1px solid var(--hv-line); background: var(--hv-bg); font-family: inherit; font-size: .76rem; color: var(--hv-ink); outline: none; }
.hv-ch-send { width: 42px; height: 42px; border-radius: 50%; border: none; background: var(--hv-brand); color: #fff; cursor: pointer; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.hv-ch-send svg { width: 18px; height: 18px; }

/* ============ STORIES, TRUST, HOW, CTA ============ */
.hv-stories { display: flex; gap: 12px; overflow-x: auto; -webkit-overflow-scrolling: touch; overscroll-behavior-x: contain; scroll-snap-type: x proximity; padding: 4px 16px 10px; scrollbar-width: none; }
.hv-stories::-webkit-scrollbar { display: none; }
.hv-ring { flex: 0 0 62px; text-align: center; }
.hv-ring .ra { width: 58px; height: 58px; margin: 0 auto 5px; padding: 2.5px; border-radius: 50%; background: linear-gradient(45deg, var(--hv-brand), var(--hv-gold)); }
.hv-ring .ra span { display: block; width: 100%; height: 100%; border-radius: 50%; border: 2px solid var(--hv-bg); background-size: cover; background-position: center; }
.hv-ring p { margin: 0; font-size: 0.64rem; font-weight: 700; color: var(--hv-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.pf { width: min(162px, 43vw); display: flex; flex-direction: column; background: transparent !important; border: 0 !important; box-shadow: none !important; padding: 0 !important; }
.pf > div, .pf .profile-card, .pf article { background: transparent !important; border: 0 !important; box-shadow: none !important; padding: 0 !important; margin: 0 !important; }
.pf img { width: 100% !important; height: 188px !important; object-fit: cover !important; border-radius: 18px !important; display: block; box-shadow: 0 6px 16px rgba(0,0,0,0.06); }
.pf-btn { width: 100%; margin: 8px 0 0; height: 34px; padding: 0 8px; border: 1.5px solid var(--hv-brand); border-radius: 999px; cursor: pointer; display: flex; align-items: center; justify-content: center; font-family: inherit; font-weight: 700; font-size: 12px; color: var(--hv-brand); background: transparent; transition: background .2s ease; }
.pf-btn:hover { background: var(--hv-brand-soft); }
.pf-btn.sent { color: var(--hv-brand); border-color: var(--hv-brand-soft); background: var(--hv-brand-soft); }
@media (min-width: 900px) { .pf { width: 205px; } .pf img { height: 240px !important; } }

.hv-sq { width: 250px; display: flex; gap: 11px; align-items: center; padding: 12px; border-radius: 18px; background: var(--hv-surface); border: 1px solid var(--hv-line); }
.hv-sq i { flex: 0 0 auto; width: 48px; height: 48px; border-radius: 50%; background-size: cover; background-position: center; border: 2px solid var(--hv-gold); }
.hv-sq p { margin: 0 0 4px; font-size: 0.72rem; font-style: italic; color: var(--hv-muted); line-height: 1.35; }
.hv-sq small { display: block; font-size: 0.72rem; font-weight: 800; color: var(--hv-brand); }

.hv-trust { display: flex; justify-content: space-around; padding: 18px 16px; margin: 10px auto 20px; max-width: 1068px; border-radius: 20px; background: var(--hv-surface); border: 1px solid var(--hv-line); }
.hv-trust div { text-align: center; }
.hv-trust b { display: block; font-size: 0.95rem; font-weight: 800; color: var(--hv-brand); }
.hv-trust span { display: block; margin-top: 2px; font-size: 0.68rem; font-weight: 600; color: var(--hv-muted); }

.hv-how { display: flex; justify-content: space-between; padding: 4px 20px 12px; text-align: center; max-width: 1080px; margin: 0 auto; }
.hv-how div { flex: 1; }
.hv-how .hi { width: 44px; height: 44px; margin: 0 auto 7px; border-radius: 50%; background: var(--hv-surface); border: 1px solid var(--hv-line); color: var(--hv-brand); display: flex; align-items: center; justify-content: center; font-size: 1.1rem; }
.hv-how b { display: block; margin-bottom: 2px; font-size: 0.78rem; font-weight: 800; }
.hv-how span { display: block; font-size: 0.66rem; font-weight: 500; color: var(--hv-muted); }

.hv-cta { text-align: center; padding: 26px 20px; margin: 14px auto 22px; max-width: 1068px; border-radius: 24px; background: #FFFFFF; border: 1px solid var(--hv-line); box-shadow: 0 10px 28px rgba(0,0,0,.05); }
.hv-cta b { display: block; margin-bottom: 6px; font-size: 1.25rem; font-weight: 800; color: var(--hv-brand); }
.hv-cta span { display: block; margin-bottom: 15px; font-size: 0.82rem; color: var(--hv-muted); }
.hv-cta a { display: inline-block; padding: 10px 24px; border-radius: 999px; font-weight: 700; font-size: 0.82rem; color: #fff; background: var(--hv-brand); }

/* ============ BENTO FOOTER — LIGHT GLASS ============ */
.bf-wrap {
  margin-top: 30px; border-radius: 36px 36px 0 0; position: relative; overflow: hidden;
  background: #FFFFFF;
  border-top: 1px solid rgba(255,255,255,.9);
  box-shadow: 0 -20px 60px rgba(var(--hv-brand-rgb), .1);
}
.bf-wrap::before {
  content: ""; position: absolute; right: -80px; top: -80px;
  width: 340px; height: 340px; border-radius: 50%;
  background: radial-gradient(circle, rgba(var(--hv-brand-rgb), .4) 0%, transparent 70%);
  filter: blur(40px); pointer-events: none; display: none;
}
.bf-wrap::after {
  content: ""; position: absolute; bottom: -120px; left: -100px;
  width: 320px; height: 320px; border-radius: 50%;
  background: radial-gradient(circle, rgba(var(--hv-gold-rgb), .55) 0%, transparent 70%);
  filter: blur(40px); pointer-events: none; display: none;
}
.bf-strip {
  background: rgba(255,255,255,.55);
  -webkit-backdrop-filter: blur(20px) saturate(180%); backdrop-filter: blur(20px) saturate(180%);
  color: var(--hv-brand-dark);
  padding: 11px 16px; font-size: .72rem; font-weight: 800;
  text-align: center; display: flex; justify-content: center; gap: 14px; flex-wrap: wrap;
  border-bottom: 1px solid rgba(255,255,255,.9);
  position: relative; z-index: 2;
  box-shadow: inset 0 -1px 0 rgba(var(--hv-brand-rgb), .1);
}
.bf-strip i { color: var(--hv-brand); opacity: .5; font-style: normal; }
.bf-in { max-width: 1080px; margin: 0 auto; padding: 22px 16px 16px; position: relative; z-index: 2; }
.bf-grid { display: grid; grid-template-columns: repeat(12, 1fr); gap: 14px; }
.bf-card {
  border-radius: 22px; padding: 18px;
  background: rgba(255,255,255,.6);
  -webkit-backdrop-filter: blur(24px) saturate(180%); backdrop-filter: blur(24px) saturate(180%);
  border: 1px solid rgba(255,255,255,.85);
  box-shadow: 0 8px 32px rgba(var(--hv-brand-rgb), .08), inset 0 1px 0 rgba(255,255,255,.95);
}
.bf-brand { grid-column: span 5; background: rgba(255,255,255,.72); }
.bf-brand-top { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
.bf-dot { width: 36px; height: 36px; border-radius: 50%; background: linear-gradient(135deg, var(--hv-brand), var(--hv-brand-dark)); color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 800; flex-shrink: 0; box-shadow: 0 4px 12px rgba(var(--hv-brand-rgb), .35), inset 0 1px 0 rgba(255,255,255,.25); }
.bf-brand h3 { font-family: 'Catamaran', sans-serif; font-size: 1.2rem; font-weight: 800; color: var(--hv-brand-dark); line-height: 1.1; }
.bf-brand p { font-size: 0.76rem; color: var(--hv-ink); line-height: 1.5; margin: 0 0 12px; font-weight: 500; opacity: .8; }
.bf-trust { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 14px; }
.bf-trust span { font-size: 0.64rem; font-weight: 800; color: var(--hv-brand); background: rgba(var(--hv-brand-rgb), .14); padding: 4px 9px; border-radius: 999px; border: 1px solid rgba(var(--hv-brand-rgb), .22); }
.bf-socials { display: flex; gap: 8px; }
.bf-soc { width: 34px; height: 34px; border-radius: 10px; background: rgba(255,255,255,.7); border: 1px solid rgba(255,255,255,.9); color: var(--hv-brand-dark); display: flex; align-items: center; justify-content: center; font-size: 0.68rem; font-weight: 800; box-shadow: 0 2px 8px rgba(var(--hv-brand-rgb), .1); }
.bf-porutham { grid-column: span 4; background: linear-gradient(145deg, rgba(251,244,228,.75) 0%, rgba(245,230,200,.55) 100%); border: 1px solid rgba(232,211,167,.85); box-shadow: 0 8px 32px rgba(var(--hv-gold-rgb), .18), inset 0 1px 0 rgba(255,255,255,.9); display: flex; flex-direction: column; justify-content: space-between; }
.bf-pill { display: inline-block; font-size: 0.58rem; font-weight: 800; color: #854D0E; background: rgba(255,255,255,.85); padding: 3px 9px; border-radius: 999px; margin-bottom: 8px; width: fit-content; border: 1px solid rgba(200,155,60,.4); box-shadow: inset 0 1px 0 rgba(255,255,255,.9); }
.bf-porutham h4 { font-family: 'Catamaran', sans-serif; font-size: 1.05rem; font-weight: 800; color: #4A3208; margin: 0 0 4px; }
.bf-porutham p { font-size: 0.72rem; color: #7C622B; line-height: 1.4; margin: 0 0 12px; }
.bf-pbtn { display: inline-flex; background: linear-gradient(135deg, var(--hv-brand), var(--hv-brand-dark)); color: var(--hv-gold-light); font-size: 0.72rem; font-weight: 800; padding: 8px 14px; border-radius: 999px; width: fit-content; box-shadow: 0 6px 16px rgba(var(--hv-brand-rgb), .35), inset 0 1px 0 rgba(255,255,255,.15); }
.bf-wa { grid-column: span 3; background: rgba(var(--hv-brand-rgb), .16); border: 1px solid rgba(var(--hv-brand-rgb), .28); color: var(--hv-brand-dark); box-shadow: 0 8px 32px rgba(var(--hv-brand-rgb), .14), inset 0 1px 0 rgba(255,255,255,.85); display: flex; flex-direction: column; justify-content: space-between; }
.bf-wa h4 { font-family: 'Catamaran', sans-serif; font-size: 1rem; font-weight: 800; margin: 0 0 4px; color: var(--hv-brand-dark); }
.bf-wa p { font-size: 0.7rem; color: var(--hv-brand); line-height: 1.4; margin: 0 0 12px; opacity: .85; font-weight: 500; }
.bf-wabtn { display: inline-flex; align-items: center; justify-content: center; background: linear-gradient(135deg, var(--hv-brand), var(--hv-brand-dark)); color: #fff; font-weight: 800; font-size: 0.72rem; padding: 8px 12px; border-radius: 12px; box-shadow: 0 6px 16px rgba(var(--hv-brand-rgb), .4), inset 0 1px 0 rgba(255,255,255,.15); }
.bf-c4 { grid-column: span 4; }
.bf-c4 h5 { font-family: 'Catamaran', sans-serif; font-size: 0.92rem; font-weight: 800; color: var(--hv-brand-dark); margin: 0 0 10px; }
.bf-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.bf-chip { font-size: 0.66rem; font-weight: 700; color: var(--hv-brand-dark); background: rgba(255,255,255,.75); padding: 5px 10px; border-radius: 999px; border: 1px solid rgba(var(--hv-brand-rgb), .15); box-shadow: 0 2px 6px rgba(var(--hv-brand-rgb), .06); }
.bf-links { display: grid; grid-template-columns: 1fr 1fr; gap: 7px 12px; }
.bf-links a { font-size: 0.72rem; font-weight: 600; color: var(--hv-brand-dark); opacity: .85; }
.bf-bottom { margin-top: 16px; padding-top: 14px; border-top: 1px solid rgba(var(--hv-brand-rgb), .12); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; font-size: 0.72rem; color: var(--hv-ink); font-weight: 600; opacity: .8; }
.bf-bottom div { display: flex; gap: 14px; }
.bf-bottom a { color: var(--hv-brand-dark); opacity: .85; }
@media (max-width: 820px) { .bf-brand, .bf-porutham, .bf-wa, .bf-c4 { grid-column: span 12; } .bf-grid { gap: 12px; } }

/* ============ FLOATING CAPSULE DOCK ============ */
.hv-tabs { position: fixed; left: 50%; transform: translateX(-50%); bottom: 14px; z-index: 70; width: calc(100% - 28px); max-width: 410px; display: flex; justify-content: space-around; align-items: center; padding: 9px 12px calc(9px + env(safe-area-inset-bottom, 0px)); border-radius: 36px; background: rgba(20, 25, 22, 0.94); -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px); box-shadow: 0 12px 30px rgba(0,0,0,0.22); }
.hv-tabs a { display: flex; flex-direction: column; align-items: center; gap: 2px; font-size: 0.58rem; font-weight: 700; color: #9CA3AF; position: relative; }
.hv-tabs a.on { color: #FFFFFF; }
.hv-tabs a.on::before { content: ""; position: absolute; top: -4px; left: 50%; transform: translateX(-50%); width: 18px; height: 2px; background: #4ADE80; border-radius: 2px; }
.hv-tabs a.on svg { color: #4ADE80; }
.hv-tabs i { font-style: normal; font-size: 1.1rem; line-height: 1; }
.hv-pad { height: 86px; }
.hv .hp-fn { bottom: 86px !important; }

@media (min-width: 900px) {
  .hv-hero-story { height: 520px; }
  .hero-title { font-size: 2.6rem; }
  .swipe-hint { display: none; }
  .hv-sec > .hv-t, .hv-sec > .sw-wrap { max-width: 1100px; margin-left: auto; margin-right: auto; }
  .hv-tabs, .hv-pad { display: none; }
  .hv .hp-fn { bottom: 20px !important; }
}

/* ============ Home-only page theme reset ============ */
html.hv-on, html.hv-on body, html.hv-on #root { background-color: #FBF9F4 !important; background-image: none !important; }
html.hv-on body::before, html.hv-on body::after { display: none !important; content: none !important; }
html.hv-on .vivaha-app, html.hv-on .vivaha-main { background: transparent !important; }
html.hv-on nav.vg-nav { background-color: rgba(251,249,244,0.94) !important; background-image: none !important; -webkit-backdrop-filter: blur(10px) !important; backdrop-filter: blur(10px) !important; border: 0 !important; border-bottom: 1px solid #EAE7DF !important; border-radius: 0 !important; box-shadow: none !important; width: 100% !important; max-width: none !important; margin: 0 !important; top: 0 !important; padding: 8px 16px !important; }
html.hv-on nav.vg-nav .vg-nav-circle { background: #0A6B34 !important; color: #fff !important; box-shadow: none !important; }
html.hv-on nav.vg-nav .vg-nav-circle + div > div:first-child { color: #0A6B34 !important; }
html.hv-on nav.vg-nav .vg-nav-sub { color: #6B7169 !important; }
html.hv-on .vg-strip { background: transparent !important; border: 0 !important; box-shadow: none !important; margin: 8px auto 0 !important; padding: 4px 16px !important; }
html.hv-on .vg-strip .vg-strip-div { display: none !important; }
html.hv-on footer.vg-foot, html.hv-on .vg-foot-site { display: none !important; }
@media (hover: hover) and (pointer: fine) { .sw-wrap.can .sw-btn { display: flex; } }
.hv-ct .im svg { display: block; width: 100%; height: 100%; }
.hv-rs-note { grid-column: 1 / -1; margin: 0; font-size: 0.74rem; line-height: 1.5; color: var(--hv-muted); font-weight: 600; }
.hv-reel { text-decoration: none; }
.hv-reel-cap { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.hv-th-fill { transition: height .6s; }
`;

// Footer styles on their own, so the site-wide Footer (components/Footer.js) looks exactly like the Home footer.
/* ============ DARK THEME (html.hv-dark, toggled from Home) ============ */
export const DARK_CSS = `
html.hv-dark{--vg-text:#F5F5F4;--vg-text-rgb:245,245,244;--vg-muted:#9CA3AF;--vg-accent:#10B981;--vg-accent-rgb:16,185,129;--vg-accent-hover:#34D399;--vg-accent-dark:#34D399;--vg-accent-soft:rgba(16,185,129,.14);--vg-gold:#F3D37A;--vg-brand:#10B981;--vg-glass:#141414;--vg-glass-in:#1A1A1A;--vg-soft:#1A1A1A;--vg-pop:#141414;--vg-border:#262626;--vg-bg-base:#0A0A0A;--vg-on-brand:#06281A;color-scheme:dark}
html.hv-dark,html.hv-dark body,html.hv-dark #root,html.hv-dark .hv{background-color:#0A0A0A !important;background-image:none !important}
html.hv-dark .hv{--hv-bg:#0A0A0A;--hv-surface:#141414;--hv-brand:#10B981;--hv-brand-dark:#34D399;--hv-brand-soft:rgba(16,185,129,.14);--hv-brand-rgb:16,185,129;--hv-gold:#F3D37A;--hv-gold-light:#FBE9A9;--hv-gold-soft:rgba(243,211,122,.1);--hv-gold-rgb:243,211,122;--hv-ink:#F5F5F4;--hv-muted:#9CA3AF;--hv-line:#262626;color:#F5F5F4 !important}
html.hv-dark nav.vg-nav{background-color:rgba(20,20,20,.92) !important;border-bottom:1px solid rgba(255,255,255,.08) !important}
html.hv-dark nav.vg-nav .vg-nav-circle{background:#10B981 !important;color:#06281A !important}
html.hv-dark nav.vg-nav .vg-nav-circle + div > div:first-child{color:#34D399 !important}
html.hv-dark nav.vg-nav .vg-nav-sub{color:#9CA3AF !important}
html.hv-dark .hv-sbar{background:rgba(10,10,10,.92)}
html.hv-dark .hv-find{background:#141414;border-color:#262626}
html.hv-dark .hv-find-seg{background:#1F1F1F}
html.hv-dark .hv-sf,html.hv-dark .hv-thermo,html.hv-dark .hv-calc,html.hv-dark .hv-chat,html.hv-dark .hv-voice,html.hv-dark .hv-qa a,html.hv-dark .hv-ages a,html.hv-dark .hv-trust,html.hv-dark .hv-sq,html.hv-dark .hv-how .hi,html.hv-dark .hv-ca-chip,html.hv-dark .hv-ch-msg.bot,html.hv-dark .hv-rs-s,html.hv-dark .hv-ch-chip{background:#141414 !important;color:#F5F5F4;border-color:#262626}
html.hv-dark .hv-rs{background:linear-gradient(145deg,#141414 0%,#0F0F0F 100%) !important;border-color:#262626}
html.hv-dark .hv-stats,html.hv-dark .hv-muhurtham,html.hv-dark .hv-ca-result,html.hv-dark .hv-cta{background:linear-gradient(135deg,rgba(243,211,122,.12) 0%,rgba(16,185,129,.08) 100%) !important;border-color:rgba(243,211,122,.25) !important}
html.hv-dark .hv-mh-cell,html.hv-dark .hv-motd-s,html.hv-dark .bf-chip,html.hv-dark .bf-soc,html.hv-dark .bf-pill{background:rgba(255,255,255,.06) !important;color:#E5E7EB;border-color:rgba(255,255,255,.12)}
html.hv-dark .hv-rs-icon,html.hv-dark .hv-ca-icon{background:rgba(243,211,122,.12);border-color:rgba(243,211,122,.3)}
html.hv-dark .hv-ch-msg.bot{color:#E5E7EB}
html.hv-dark .hv-ca-chip.on,html.hv-dark .hv-ages a.on{background:#10B981 !important;color:#06281A;border-color:#10B981}
html.hv-dark .hv-tabs{background:rgba(20,20,20,.94) !important;border-top:1px solid #262626}
html.hv-dark .bf-wrap{background:linear-gradient(180deg,#0F0F0F 0%,#141414 100%) !important}
html.hv-dark .bf-card,html.hv-dark .bf-brand{background:rgba(255,255,255,.05) !important;border-color:rgba(255,255,255,.1)}
html.hv-dark .hv-sw-btn,html.hv-dark .sw-btn{background:#1A1A1A !important;color:#F5F5F4;border-color:#262626}
html.hv-dark .hv-ct .bd,html.hv-dark .hv-voice-v{background:rgba(20,20,20,.92);color:#34D399}
html.hv-dark .hv input,html.hv-dark .hv select,html.hv-dark .hv textarea{background:#1A1A1A;color:#F5F5F4;border-color:#262626}
html.hv-dark .hv a{color:inherit}
html.hv-dark .hv-theme-btn{background:#1A1A1A;color:#F3D37A;border-color:#262626}
`;

export const FOOTER_CSS = `
.bf-wrap a, .bf-wrap a:hover { text-decoration: none; }
:root { --hv-brand: #0A6B34; --hv-brand-dark: #05451F; --hv-brand-rgb: 10,107,52; --hv-gold-rgb: 232,201,122; --hv-ink: #161816; --hv-gold: #B8862B; --hv-gold-light: #F5D98E; }
/* ============ BENTO FOOTER — LIGHT GLASS ============ */
.bf-wrap {
  margin-top: 30px; border-radius: 36px 36px 0 0; position: relative; overflow: hidden;
  background: #FFFFFF;
  border-top: 1px solid rgba(255,255,255,.9);
  box-shadow: 0 -20px 60px rgba(var(--hv-brand-rgb), .1);
}
.bf-wrap::before {
  content: ""; position: absolute; right: -80px; top: -80px;
  width: 340px; height: 340px; border-radius: 50%;
  background: radial-gradient(circle, rgba(var(--hv-brand-rgb), .4) 0%, transparent 70%);
  filter: blur(40px); pointer-events: none; display: none;
}
.bf-wrap::after {
  content: ""; position: absolute; bottom: -120px; left: -100px;
  width: 320px; height: 320px; border-radius: 50%;
  background: radial-gradient(circle, rgba(var(--hv-gold-rgb), .55) 0%, transparent 70%);
  filter: blur(40px); pointer-events: none; display: none;
}
.bf-strip {
  background: rgba(255,255,255,.55);
  -webkit-backdrop-filter: blur(20px) saturate(180%); backdrop-filter: blur(20px) saturate(180%);
  color: var(--hv-brand-dark);
  padding: 11px 16px; font-size: .72rem; font-weight: 800;
  text-align: center; display: flex; justify-content: center; gap: 14px; flex-wrap: wrap;
  border-bottom: 1px solid rgba(255,255,255,.9);
  position: relative; z-index: 2;
  box-shadow: inset 0 -1px 0 rgba(var(--hv-brand-rgb), .1);
}
.bf-strip i { color: var(--hv-brand); opacity: .5; font-style: normal; }
.bf-in { max-width: 1080px; margin: 0 auto; padding: 22px 16px 16px; position: relative; z-index: 2; }
.bf-grid { display: grid; grid-template-columns: repeat(12, 1fr); gap: 14px; }
.bf-card {
  border-radius: 22px; padding: 18px;
  background: rgba(255,255,255,.6);
  -webkit-backdrop-filter: blur(24px) saturate(180%); backdrop-filter: blur(24px) saturate(180%);
  border: 1px solid rgba(255,255,255,.85);
  box-shadow: 0 8px 32px rgba(var(--hv-brand-rgb), .08), inset 0 1px 0 rgba(255,255,255,.95);
}
.bf-brand { grid-column: span 5; background: rgba(255,255,255,.72); }
.bf-brand-top { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
.bf-dot { width: 36px; height: 36px; border-radius: 50%; background: linear-gradient(135deg, var(--hv-brand), var(--hv-brand-dark)); color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 800; flex-shrink: 0; box-shadow: 0 4px 12px rgba(var(--hv-brand-rgb), .35), inset 0 1px 0 rgba(255,255,255,.25); }
.bf-brand h3 { font-family: 'Catamaran', sans-serif; font-size: 1.2rem; font-weight: 800; color: var(--hv-brand-dark); line-height: 1.1; }
.bf-brand p { font-size: 0.76rem; color: var(--hv-ink); line-height: 1.5; margin: 0 0 12px; font-weight: 500; opacity: .8; }
.bf-trust { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 14px; }
.bf-trust span { font-size: 0.64rem; font-weight: 800; color: var(--hv-brand); background: rgba(var(--hv-brand-rgb), .14); padding: 4px 9px; border-radius: 999px; border: 1px solid rgba(var(--hv-brand-rgb), .22); }
.bf-socials { display: flex; gap: 8px; }
.bf-soc { width: 34px; height: 34px; border-radius: 10px; background: rgba(255,255,255,.7); border: 1px solid rgba(255,255,255,.9); color: var(--hv-brand-dark); display: flex; align-items: center; justify-content: center; font-size: 0.68rem; font-weight: 800; box-shadow: 0 2px 8px rgba(var(--hv-brand-rgb), .1); }
.bf-porutham { grid-column: span 4; background: linear-gradient(145deg, rgba(251,244,228,.75) 0%, rgba(245,230,200,.55) 100%); border: 1px solid rgba(232,211,167,.85); box-shadow: 0 8px 32px rgba(var(--hv-gold-rgb), .18), inset 0 1px 0 rgba(255,255,255,.9); display: flex; flex-direction: column; justify-content: space-between; }
.bf-pill { display: inline-block; font-size: 0.58rem; font-weight: 800; color: #854D0E; background: rgba(255,255,255,.85); padding: 3px 9px; border-radius: 999px; margin-bottom: 8px; width: fit-content; border: 1px solid rgba(200,155,60,.4); box-shadow: inset 0 1px 0 rgba(255,255,255,.9); }
.bf-porutham h4 { font-family: 'Catamaran', sans-serif; font-size: 1.05rem; font-weight: 800; color: #4A3208; margin: 0 0 4px; }
.bf-porutham p { font-size: 0.72rem; color: #7C622B; line-height: 1.4; margin: 0 0 12px; }
.bf-pbtn { display: inline-flex; background: linear-gradient(135deg, var(--hv-brand), var(--hv-brand-dark)); color: var(--hv-gold-light); font-size: 0.72rem; font-weight: 800; padding: 8px 14px; border-radius: 999px; width: fit-content; box-shadow: 0 6px 16px rgba(var(--hv-brand-rgb), .35), inset 0 1px 0 rgba(255,255,255,.15); }
.bf-wa { grid-column: span 3; background: rgba(var(--hv-brand-rgb), .16); border: 1px solid rgba(var(--hv-brand-rgb), .28); color: var(--hv-brand-dark); box-shadow: 0 8px 32px rgba(var(--hv-brand-rgb), .14), inset 0 1px 0 rgba(255,255,255,.85); display: flex; flex-direction: column; justify-content: space-between; }
.bf-wa h4 { font-family: 'Catamaran', sans-serif; font-size: 1rem; font-weight: 800; margin: 0 0 4px; color: var(--hv-brand-dark); }
.bf-wa p { font-size: 0.7rem; color: var(--hv-brand); line-height: 1.4; margin: 0 0 12px; opacity: .85; font-weight: 500; }
.bf-wabtn { display: inline-flex; align-items: center; justify-content: center; background: linear-gradient(135deg, var(--hv-brand), var(--hv-brand-dark)); color: #fff; font-weight: 800; font-size: 0.72rem; padding: 8px 12px; border-radius: 12px; box-shadow: 0 6px 16px rgba(var(--hv-brand-rgb), .4), inset 0 1px 0 rgba(255,255,255,.15); }
.bf-c4 { grid-column: span 4; }
.bf-c4 h5 { font-family: 'Catamaran', sans-serif; font-size: 0.92rem; font-weight: 800; color: var(--hv-brand-dark); margin: 0 0 10px; }
.bf-chips { display: flex; flex-wrap: wrap; gap: 6px; }
.bf-chip { font-size: 0.66rem; font-weight: 700; color: var(--hv-brand-dark); background: rgba(255,255,255,.75); padding: 5px 10px; border-radius: 999px; border: 1px solid rgba(var(--hv-brand-rgb), .15); box-shadow: 0 2px 6px rgba(var(--hv-brand-rgb), .06); }
.bf-links { display: grid; grid-template-columns: 1fr 1fr; gap: 7px 12px; }
.bf-links a { font-size: 0.72rem; font-weight: 600; color: var(--hv-brand-dark); opacity: .85; }
.bf-bottom { margin-top: 16px; padding-top: 14px; border-top: 1px solid rgba(var(--hv-brand-rgb), .12); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; font-size: 0.72rem; color: var(--hv-ink); font-weight: 600; opacity: .8; }
.bf-bottom div { display: flex; gap: 14px; }
.bf-bottom a { color: var(--hv-brand-dark); opacity: .85; }
@media (max-width: 820px) { .bf-brand, .bf-porutham, .bf-wa, .bf-c4 { grid-column: span 12; } .bf-grid { gap: 12px; } }


`;



/* ============ ADMIN THEME → CSS (only the settings the admin has changed are emitted) ============ */
const HEX = /^#[0-9a-f]{6}$/i;
const toRgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (h, w, t) => { // mix colour h with colour w; t = share of w (0..1)
  const a = toRgb(h), b = toRgb(w);
  const m = a.map((v, i) => Math.round(v * (1 - t) + b[i] * t));
  return `#${m.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
};
const rgba = (h, al) => { const [r, g, b] = toRgb(h); return `rgba(${r},${g},${b},${al})`; };

export function themeCss(st) {
  const s = st || {};
  const raw = (k) => String(s[`home_t_${k}`] == null ? "" : s[`home_t_${k}`]).trim();
  const col = (k) => { const v = raw(k); return HEX.test(v) ? v : ""; };
  const num = (k, lo, hi) => { const n = parseFloat(raw(k)); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : null; };
  const out = [];
  const vars = [];

  const card = col("card"), ink = col("ink"), muted = col("muted"), line = col("line");
  const brand = col("brand"), bdark = col("brand_dark"), gold = col("gold"), title = col("title");
  if (card) vars.push(`--hv-surface:${card}`);
  if (ink) vars.push(`--hv-ink:${ink}`);
  if (muted) vars.push(`--hv-muted:${muted}`);
  if (line) vars.push(`--hv-line:${line}`);
  if (brand) vars.push(`--hv-brand:${brand}`, `--hv-brand-soft:${mix(brand, "#ffffff", 0.9)}`, `--hv-brand-rgb:${toRgb(brand).join(",")}`);
  if (bdark) vars.push(`--hv-brand-dark:${bdark}`);
  if (gold) vars.push(`--hv-gold:${gold}`, `--hv-gold-light:${mix(gold, "#ffffff", 0.45)}`, `--hv-gold-soft:${mix(gold, "#ffffff", 0.9)}`, `--hv-gold-rgb:${toRgb(mix(gold, "#ffffff", 0.3)).join(",")}`);
  if (vars.length) out.push(`:root{${vars.join(";")}}`);

  if (card) out.push(`.hv-thermo,.hv-calc,.hv-chat,.hv-sf,.hv-qa a,.hv-ages a,.hv-trust,.hv-sq,.hv-how .hi,.bf-wrap,.bf-brand{background:${card}}`);
  if (title) out.push(`.hv .hv-t{color:${title} !important}`);
  if (brand) {
    out.push(`.cta-btn,.hv-cta a,.hv-ages a.on,.hv-sf button,.hv-rs-p,.hv-ch-msg.user{background:${brand}}`);
    out.push(`.hv-ages a.on{border-color:${brand}}`);
    out.push(`.bf-dot{background:linear-gradient(135deg,${brand},${bdark || mix(brand, "#000000", 0.35)})}`);
    out.push(`.hv-cta{background:linear-gradient(135deg,${mix(brand, "#ffffff", 0.9)} 0%,${gold ? mix(gold, "#ffffff", 0.9) : "#FBF3E2"} 100%)}`);
    out.push(`html.hv-on nav.vg-nav .vg-nav-circle{background:${brand} !important}`);
    out.push(`html.hv-on nav.vg-nav .vg-nav-circle + div > div:first-child{color:${brand} !important}`);
  }
  const sbtn = col("search_btn");
  if (sbtn) out.push(`.hv-sf button{background:${sbtn}}`);
  const tick = col("ticker");
  if (tick) out.push(`.hv-ticker{background:linear-gradient(90deg,${mix(tick, "#000000", 0.4)} 0%,${tick} 50%,${mix(tick, "#000000", 0.4)} 100%)}`);
  const dock = col("dock");
  if (dock) out.push(`.hv-tabs{background:${rgba(dock, 0.94)}}`);

  // hero text colours + sizes
  const ce = col("c_eyebrow"), ct = col("c_title"), cta = col("c_tamil"), cs = col("c_sub");
  if (ce) out.push(`.hv .hero-eyebrow{color:${ce}}`);
  if (ct) out.push(`.hv .hero-title{color:${ct}}`);
  if (cta) out.push(`.hv .hero-tamil{color:${cta}}`);
  if (cs) out.push(`.hv .hero-sub{color:${cs}}`);
  const se = num("s_eyebrow", 8, 24), st1 = num("s_title", 18, 80), sta = num("s_tamil", 10, 40), ss = num("s_sub", 10, 30);
  if (se) out.push(`.hv .hero-eyebrow{font-size:${se}px}`);
  if (st1) out.push(`.hv .hero-title{font-size:${st1}px !important}@media(min-width:900px){.hv .hero-title{font-size:${Math.round(st1 * 1.34)}px !important}}`);
  if (sta) out.push(`.hv .hero-tamil{font-size:${sta}px}`);
  if (ss) out.push(`.hv .hero-sub{font-size:${ss}px}`);

  // hero layout
  const hh = num("hero_h", 200, 700);
  if (hh) out.push(`.hv-hero-story{height:${hh}px}@media(min-width:900px){.hv-hero-story{height:${hh + 40}px}}`);
  const ov = num("overlay", 0, 100);
  if (ov !== null) out.push(`.hv-hero-story::after{opacity:${ov / 100}}`);
  const al = raw("align");
  if (al === "center" || al === "right") {
    out.push(`.hero-content{text-align:${al}}.hero-cta-row{justify-content:${al === "center" ? "center" : "flex-end"}}`);
  }
  const va = raw("valign");
  if (va === "top") out.push(`.hero-content{top:70px;bottom:auto}`);
  if (va === "middle") out.push(`.hero-content{top:50%;bottom:auto;transform:translateY(-50%)}`);
  const cw = num("content_w", 280, 1100);
  if (cw) out.push(`.hero-content>*{max-width:${cw}px}.hero-content{display:flex;flex-direction:column;align-items:${al === "center" ? "center" : al === "right" ? "flex-end" : "flex-start"}}`);

  // boxes
  const rad = num("radius", 0, 40);
  if (rad !== null) {
    const sm = Math.round(rad * 0.75);
    out.push(`.hv-hero-story,.hv-ticker,.hv-muhurtham,.hv-thermo,.hv-rs,.hv-calc,.hv-chat,.hv-motd,.hv-cta,.hv-trust{border-radius:${rad}px}`);
    out.push(`.hv-qa a,.hv-sq,.hv-ct .im,.hv-rasi,.hv-reel,.hv-mh-cell,.hv-rs-item,.hv-ca-field,.bf-card{border-radius:${sm}px}`);
    out.push(`.pf img{border-radius:${sm}px !important}`);
    out.push(`.bf-wrap{border-radius:${rad}px ${rad}px 0 0}`);
  }
  if (raw("shadow") === "off") out.push(`.hv [class]{box-shadow:none !important}`);
  const gap = num("gap", 0, 60);
  if (gap !== null) out.push(`.hv-sec{margin-bottom:${gap}px}`);
  const mw = num("max_w", 600, 1400);
  if (mw) out.push(`.hv-in,.hv-ticker,.hv-muhurtham,.hv-thermo,.hv-rs,.hv-calc,.hv-chat,.hv-motd,.hv-cta,.hv-trust,.hv-how{max-width:${mw}px}.hv-hero-story{max-width:${mw - 32}px;margin-left:auto;margin-right:auto}`);
  const ta = raw("title_align");
  if (ta === "center") out.push(`.hv .hv-t{justify-content:center;gap:12px;flex-wrap:wrap}`);
  const sn = col("stat_num"), sl = col("stat_label");
  if (sn) out.push(`.hv-stats b{color:${sn}}`);
  if (sl) out.push(`.hv-stats span{color:${sl}}`);
  return out.join("\n");
}

export const THEME_KEYS = ["bg", "card", "ink", "muted", "line", "brand", "brand_dark", "gold", "title", "search_btn", "ticker", "dock",
  "c_eyebrow", "c_title", "c_tamil", "c_sub", "s_eyebrow", "s_title", "s_tamil", "s_sub", "hero_h", "overlay", "align", "valign", "content_w",
  "radius", "shadow", "gap", "max_w", "title_align", "stat_num", "stat_label"].map((k) => `home_t_${k}`);



const Ic = ({ d, s = 20, w = 2 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);

const P_SEARCH = <><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></>;
const P_USER_PLUS = <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><line x1="19" y1="8" x2="19" y2="14" /><line x1="22" y1="11" x2="16" y2="11" /></>;
const P_SPARK = <><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" /></>;
const P_CROWN = <><path d="M3 18h18l-2-10-4.5 4L12 6l-2.5 6L5 8l-2 10z" /></>;
const P_SHIELD = <><path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z" /><path d="M9 12l2 2 4-4" /></>;
const P_HOME = <><path d="M3 10.5L12 3l9 7.5" /><path d="M5 9.5V21h14V9.5" /></>;
const P_CHAT = <><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></>;
const P_PROFILE = <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>;
const P_EDIT = <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" /></>;
const P_RING = <><circle cx="12" cy="14" r="6" /><path d="M9 6l3-3 3 3" /></>;

const DEFAULT_CITIES = ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Tirunelveli", "Erode", "Vellore", "Thanjavur", "Kanyakumari", "Ooty", "Rameswaram"];

// 12 rasi tiles (labels only — no made-up numbers). `key` is sent to the search as ?rasi=
const RASI_DATA = [
  { ta: "மேஷம்", en: "Aries", key: "mesham", sym: "♈", el: "🔥 Fire", cls: "hv-r-aries" },
  { ta: "ரிஷபம்", en: "Taurus", key: "rishabam", sym: "♉", el: "🌿 Earth", cls: "hv-r-taurus" },
  { ta: "மிதுனம்", en: "Gemini", key: "mithunam", sym: "♊", el: "💨 Air", cls: "hv-r-gemini" },
  { ta: "கடகம்", en: "Cancer", key: "kadagam", sym: "♋", el: "💧 Water", cls: "hv-r-cancer" },
  { ta: "சிம்மம்", en: "Leo", key: "simmam", sym: "♌", el: "🔥 Fire", cls: "hv-r-leo" },
  { ta: "கன்னி", en: "Virgo", key: "kanni", sym: "♍", el: "🌿 Earth", cls: "hv-r-virgo" },
  { ta: "துலாம்", en: "Libra", key: "thulam", sym: "♎", el: "💨 Air", cls: "hv-r-libra" },
  { ta: "விருச்சிகம்", en: "Scorpio", key: "viruchigam", sym: "♏", el: "💧 Water", cls: "hv-r-scorpio" },
  { ta: "தனுசு", en: "Sagittarius", key: "dhanusu", sym: "♐", el: "🔥 Fire", cls: "hv-r-sag" },
  { ta: "மகரம்", en: "Capricorn", key: "makaram", sym: "♑", el: "🌿 Earth", cls: "hv-r-cap" },
  { ta: "கும்பம்", en: "Aquarius", key: "kumbam", sym: "♒", el: "💨 Air", cls: "hv-r-aqua" },
  { ta: "மீனம்", en: "Pisces", key: "meenam", sym: "♓", el: "💧 Water", cls: "hv-r-pisces" },
];

const searchUrl = (gender, extra = {}) => {
  const q = new URLSearchParams();
  if (gender) q.set("gender", gender);
  const e = { age_min: "18", age_max: "60", ...extra };
  Object.keys(e).forEach((k) => { if (e[k]) q.set(k, e[k]); });
  if (!e.community) q.set("allCommunities", "true");
  return `/search?${q.toString()}`;
};

// admin text "Chennai=https://...jpg" (one per line) → { chennai: "https://..." }
const parsePhotoMap = (text) => {
  const m = {};
  String(text || "").split(/\r?\n/).forEach((line) => {
    const i = line.indexOf("=");
    if (i < 1) return;
    const k = line.slice(0, i).trim().toLowerCase();
    const v = line.slice(i + 1).trim();
    if (k && /^https:\/\//i.test(v)) m[k] = v;
  });
  return m;
};

const firstName = (p) => String((p && (p.name || p.full_name)) || "Member").trim().split(/\s+/)[0];
const photoOf = (p) => (p && (p.photo_url || p.photo || p.image || p.avatar_url)) || initialsAvatar((p && (p.name || p.full_name)) || "User");

function Swipe({ children }) {
  const ref = useRef(null);
  const [can, setCan] = useState(false);
  useEffect(() => {
    const check = () => { const el = ref.current; if (el) setCan(el.scrollWidth > el.clientWidth + 4); };
    check();
    window.addEventListener("resize", check);
    const t = setTimeout(check, 600);
    return () => { window.removeEventListener("resize", check); clearTimeout(t); };
  }, [children]);
  const go = (d) => { if (ref.current) ref.current.scrollBy({ left: d * ref.current.clientWidth * 0.8, behavior: "smooth" }); };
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
  return <div className="sw-wrap"><div className="sw" ref={ref} onTouchStart={on} onTouchEnd={off} onMouseEnter={on} onMouseLeave={off} onWheel={on}>{children}</div></div>;
}

function Section({ title, to, children }) {
  return <section className="hv-sec"><h2 className="hv-t">{title}{to ? <Link to={to}>See All &rarr;</Link> : null}</h2>{children}</section>;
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


/* ============ HEADER (search row + immersive story hero) ============ */
export function PremiumHeader({ settings, heroImage, heroSearch, setHeroSearch, onSearch }) {
  const set = (patch) => setHeroSearch({ ...heroSearch, ...patch });
  const tamil = settings.home_show_tamil !== "false" ? settings.home_tamil_subtitle : "";
  const words = String(settings.home_title || "Find Your Perfect Life Partner").trim().split(/\s+/);
  const cut = Math.ceil(words.length / 2);
  const l1 = words.slice(0, cut).join(" ");
  const l2 = words.slice(cut).join(" ");
  const heroSrc = heroImage || "/deltawedds-hero.webp";
  const brandName = settings.brand_name || "Vivaha";
  return (
    <header>
      <style>{CSS + "\n" + themeCss(settings)}</style>
      <div className="hv-hero-story">
        <img className="image" src={heroSrc} alt="Find your perfect match" />
        <div className="hero-progress"><span className="active"></span><span></span><span></span><span></span></div>
        <div className="hero-top">
          <div className="logo-pill-glass">
            <div className="mark">{String(brandName).trim().charAt(0).toUpperCase() || "V"}</div>
            <div className="txt"><div className="name">{brandName}</div><div className="sub">Matrimony</div></div>
          </div>
          <div className="live-tag"><span className="dot"></span>LIVE</div>
        </div>
        <div className="hero-content">
          {settings.home_show_eyebrow !== "false" && settings.home_eyebrow ? <div className="hero-eyebrow">{settings.home_eyebrow}</div> : null}
          <h1 className="hero-title">{l1}{l2 ? <><br /><span className="accent">{l2}</span></> : null}</h1>
          {settings.home_show_subtitle !== "false" ? <p className="hero-sub">{settings.home_subtitle || "Verified profiles & Porutham matching."}</p> : null}
          {tamil ? <p className="hero-tamil">{tamil}</p> : null}
          <div className="hero-cta-row">
            <Link to={searchUrl(heroSearch.lookingFor)} className="cta-btn">Explore Matches →</Link>
          </div>
        </div>
      </div>
      {settings.home_show_search !== "false" ? (
        <div className="hv-find" data-vg-skip="1">
          <div className="hv-find-seg">
            <button type="button" className={heroSearch.lookingFor === "female" ? "on" : ""} onClick={() => set({ lookingFor: "female" })}>Bride</button>
            <button type="button" className={heroSearch.lookingFor === "male" ? "on" : ""} onClick={() => set({ lookingFor: "male" })}>Groom</button>
          </div>
          <form className="hv-sf" onSubmit={onSearch}>
            <Ic d={P_SEARCH} s={18} w={2.2} />
            <input type="text" aria-label="Search city" placeholder="Search community, city..." value={heroSearch.location} onChange={(e) => set({ location: e.target.value })} />
            <button type="submit">Search</button>
          </form>
        </div>
      ) : null}
    </header>
  );
}

/* ============ LIVE TICKER — lines come from Admin or from real data; hidden when there is nothing ============ */
export function PremiumLiveTicker({ items }) {
  const base = (items || []).filter(Boolean);
  if (base.length === 0) return null;
  const list = [...base, ...base];
  return (
    <div className="hv-ticker">
      <div className="hv-ticker-live"><span className="hv-live-dot" />LIVE</div>
      <div className="hv-ticker-track">
        <div className="hv-ticker-list">
          {list.map((t, i) => <span className="hv-ticker-item" key={i}>{t}</span>)}
        </div>
      </div>
    </div>
  );
}

/* ============ QUICK ACTIONS ============ */
export function PremiumBanners({ isLoggedIn, gender }) {
  const items = [
    { icon: <Ic d={P_USER_PLUS} s={19} w={2.1} />, bg: "#E6F4EA", fg: "#0B7A3B", t: "Create Profile", to: isLoggedIn ? "/profile" : "/register" },
    { icon: <Ic d={P_SPARK} s={19} w={2.1} />, bg: "#F3E8FF", fg: "#7E22CE", t: "Porutham", to: isLoggedIn ? "/profile" : "/register" },
    { icon: <Ic d={P_CROWN} s={19} w={2.1} />, bg: "#FEF3C7", fg: "#B45309", t: "Premium", to: "/subscription" },
    { icon: <Ic d={P_SHIELD} s={19} w={2.1} />, bg: "#E0F2FE", fg: "#0369A1", t: "Verified", to: searchUrl(gender) },
  ];
  return <div className="hv-in"><div className="hv-qa">{items.map((it) => <Link key={it.t} to={it.to}><span className="qi" style={{ background: it.bg, color: it.fg }}>{it.icon}</span><span>{it.t}</span></Link>)}</div></div>;
}

/* ============ STATS — [{ v, l }] from Admin numbers or live database counts ============ */
export function PremiumStats({ items }) {
  const list = (items || []).filter((x) => x && x.v && x.l);
  if (list.length === 0) return null;
  return <div className="hv-in"><div className="hv-stats">{list.map((x) => <div key={x.l}><b>{x.v}</b><span>{x.l}</span></div>)}</div></div>;
}

/* ============ MUHURTHAM — typed by Admin (star / good time / direction); hidden when empty ============ */
export function PremiumMuhurtham({ settings }) {
  const star = String(settings.home_mh_star || "").trim();
  const time = String(settings.home_mh_time || "").trim();
  const dir = String(settings.home_mh_dir || "").trim();
  if (!star && !time && !dir) return null;
  const today = new Date().toLocaleDateString("ta-IN", { day: "numeric", month: "long", year: "numeric" });
  const cells = [["நட்சத்திரம்", star], ["நல்ல நேரம்", time], ["திசை நாள்", dir]].filter((c) => c[1]);
  return (
    <div className="hv-muhurtham">
      <div className="hv-mh-head"><span className="hv-mh-label">🕉️ இன்றைய முகூர்த்தம்</span><span className="hv-mh-date">{today}</span></div>
      <div className="hv-mh-grid" style={{ gridTemplateColumns: `repeat(${cells.length}, 1fr)` }}>
        {cells.map(([l, v]) => <div className="hv-mh-cell" key={l}><small>{l}</small><b>{v}</b></div>)}
      </div>
    </div>
  );
}

/* ============ AGES ============ */
const AGES = [{ l: "18 - 25", min: "18", max: "25" }, { l: "26 - 30", min: "26", max: "30" }, { l: "31 - 35", min: "31", max: "35" }, { l: "36 - 40", min: "36", max: "40" }, { l: "40+", min: "40", max: "70" }];

export function PremiumAges({ gender }) {
  return <div className="hv-in"><div className="hv-ages"><Link to={searchUrl(gender)} className="on">All Ages</Link>{AGES.map((a) => <Link key={a.l} to={searchUrl(gender, { age_min: a.min, age_max: a.max })}>{a.l}</Link>)}</div></div>;
}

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
  { name: "Reddiar", slug: "reddiar", badge: "R", img: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&q=80" },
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
  default: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=400&q=80",
};
const cityPhotoOf = (name) => {
  const n = String(name || "").toLowerCase();
  const key = Object.keys(CITY_PHOTOS).find((k) => k !== "default" && n.includes(k));
  return CITY_PHOTOS[key] || CITY_PHOTOS.default;
};
// photo on top of the drawn tile; if a photo fails to load it hides itself and the drawn tile shows
const hideImg = (e) => { e.currentTarget.style.display = "none"; };
const TILE_IMG = { position: "absolute", inset: 0 };

/* ============ COMMUNITY / CITY — drawn tiles (always load, always match). Admin can set a photo per tile. ============ */
export function PremiumCommunity({ communities, settings, gender }) {
  const list = (communities || []).filter((c) => c && c.slug);
  if (list.length === 0) return null;
  const photos = parsePhotoMap(settings.home_community_photos);
  return (
    <Section title="Community" to={searchUrl(gender)}>
      <Swipe>
        {list.map((c, i) => {
          const own = COMMUNITY_ITEMS.find((x) => x.slug === String(c.slug).toLowerCase());
          const photo = photos[String(c.slug).toLowerCase()] || photos[String(c.name || "").toLowerCase()] || (own || COMMUNITY_ITEMS[i % COMMUNITY_ITEMS.length]).img;
          return (
            <Link key={c.slug} className="hv-ct" to={searchUrl(gender, { community: c.slug })}>
              <span className="im">
                <Emblem name={c.name} i={i} />{photo ? <img style={TILE_IMG} src={photo} alt={c.name} loading="lazy" onError={hideImg} /> : null}
                <span className="bd">{String(c.name || "?").trim().charAt(0).toUpperCase()}</span>
                <span className="nm">{c.name}</span>
              </span>
            </Link>
          );
        })}
      </Swipe>
    </Section>
  );
}

export function PremiumCity({ settings, gender }) {
  const cities = (settings.home_cities || "").split(",").map((c) => c.trim()).filter(Boolean);
  const cityList = cities.length > 0 ? cities.slice(0, 20) : DEFAULT_CITIES;
  const photos = parsePhotoMap(settings.home_city_photos);
  return (
    <Section title="City" to={searchUrl(gender)}>
      <Swipe>
        {cityList.map((c) => (
          <Link key={c} className="hv-ct" to={searchUrl(gender, { location: c })}>
            <span className="im">
              <CityArt name={c} /><img style={TILE_IMG} src={photos[c.toLowerCase()] || cityPhotoOf(c)} alt={c} loading="lazy" onError={hideImg} />
              <span className="bd gold">★</span>
              <span className="nm">{c}</span>
            </span>
          </Link>
        ))}
      </Swipe>
    </Section>
  );
}

/* ============ 12 RASI — real filter (?rasi=), no made-up counts ============ */
export function PremiumRasi({ gender }) {
  return (
    <Section title="🌙 ராசி வாரியாக தேடு" to={searchUrl(gender)}>
      <Swipe>
        {RASI_DATA.map((r) => (
          <Link key={r.key} to={searchUrl(gender, { rasi: r.key })} className={`hv-rasi ${r.cls}`}>
            <span className="hv-rasi-el">{r.el}</span>
            <div className="hv-rasi-sym">{r.sym}</div>
            <div className="hv-rasi-ta">{r.ta}</div>
            <div className="hv-rasi-en">{r.en}</div>
            <span className="hv-rasi-cnt">Search →</span>
          </Link>
        ))}
      </Swipe>
    </Section>
  );
}

/* ============ FEATURED / RECOMMENDED / MATCHES (real profiles) ============ */
const visible = (profiles) => (profiles || []).filter((p) => p && p.id && !p.hidden_by_owner).slice(0, 12);

export function PremiumFeatured({ profiles, gender }) {
  const [list, setList] = useState([]);
  useEffect(() => {
    const a = visible(profiles).slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    setList(a);
  }, [profiles]);
  if (list.length === 0) return null;
  return (
    <>
      <section className="hv-sec" style={{ paddingTop: 4 }}>
        <h2 className="hv-t">Featured Members<Link to={searchUrl(gender)}>View All</Link></h2>
        <div className="hv-stories">
          {list.slice(0, 8).map((p) => <Link key={p.id} className="hv-ring" to={`/profile/${p.id}`}><div className="ra"><span style={{ backgroundImage: `url(${photoOf(p)})` }} /></div><p>{firstName(p)}{p.age ? `, ${p.age}` : ""}</p></Link>)}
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
  return <Section title="Recommended" to="/recommendations"><Swipe>{list.map((p) => <div className="pf" key={p.id}><ProfileCard user={p} isMobile /></div>)}</Swipe></Section>;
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


/* ============ COMPATIBILITY METER — the REAL 10-Porutham result between the logged-in member and a match ============ */
const VERDICT_TA = { excellent: "மிகவும் பொருத்தம்", average: "சுமாரான பொருத்தம்", low: "பொருத்தம் குறைவு" };

export function PremiumThermometer({ data, me, partner }) {
  if (!data || !data.available || !data.total) return null;
  const pct = Math.round((data.score / data.total) * 100);
  const items = Array.isArray(data.items) ? data.items : [];
  return (
    <div className="hv-thermo">
      <div className="hv-th-head">
        <div className="hv-th-hl">
          <div className="hv-th-icon">🌡️</div>
          <div><h3>Compatibility Level</h3><small>{firstName(me)} ♥ {firstName(partner)} · {data.score}/{data.total} · {VERDICT_TA[data.verdict] || ""}</small></div>
        </div>
        <span className="hv-th-badge">{pct}% Match</span>
      </div>
      <div className="hv-th-body">
        <div className="hv-th-viz">
          <div className="hv-th-tube"><div className="hv-th-fill" style={{ height: `${pct}%` }} /></div>
          <div className="hv-th-bulb" />
          <div className="hv-th-ticks"><span>100</span><span>80</span><span>60</span><span>40</span><span>20</span><span>0</span></div>
        </div>
        <div className="hv-th-breakdown">
          {items.map((r) => (
            <div className="hv-th-row" key={r.key || r.en}>
              <span className="lbl"><span className={`dot${r.ok ? "" : " miss"}`} />{r.ta || r.en}</span>
              <span className={`val${r.ok ? "" : " miss"}`}>{r.ok ? "✓ PASS" : "✗ MISS"}</span>
            </div>
          ))}
        </div>
      </div>
      <p className="hv-rs-note" style={{ margin: "10px 0 0" }}>Indicative match from Nakshatra &amp; Rasi only. Please confirm with your family astrologer.</p>
    </div>
  );
}

/* ============ MY JATHAGAM SUMMARY — the member's own saved Rasi / Nakshatra ============ */
export function PremiumRasiSummary({ profile, isLoggedIn }) {
  if (!isLoggedIn || !profile) return null;
  const rasi = String(profile.rasi || "").trim();
  const star = String(profile.nakshatra || "").trim();
  const gothram = String(profile.gothram || "").trim();
  const horo = String(profile.horoscope || "").trim();
  const has = rasi || star;
  const items = [
    rasi && { ic: "☽", lbl: "ராசி · Rasi", val: rasi, gold: false },
    star && { ic: "⭐", lbl: "நட்சத்திரம் · Nakshatra", val: star, gold: true },
    gothram && { ic: "🪔", lbl: "கோத்திரம் · Gothram", val: gothram, gold: false },
    horo && { ic: "📜", lbl: "ஜாதகம் · Horoscope", val: horo, gold: true },
  ].filter(Boolean);
  return (
    <div className="hv-rs">
      <div className="hv-rs-head">
        <div className="hv-rs-hl"><div className="hv-rs-icon">🌙</div><div><h3>உங்கள் ஜாதக சுருக்கம்</h3><small>Your Rasi &amp; Nakshatra at a glance</small></div></div>
        {has ? <span className="hv-rs-badge">SAVED</span> : null}
      </div>
      {has ? (
        <div className="hv-rs-body">
          {items.map((it) => (
            <div className={`hv-rs-item${it.gold ? " gold" : ""}`} key={it.lbl}>
              <div className="ic">{it.ic}</div>
              <div className="lbl">{it.lbl}</div>
              <div className="val">{it.val}</div>
            </div>
          ))}
        </div>
      ) : (
        <p className="hv-rs-note">உங்கள் ராசி, நட்சத்திரம் இன்னும் சேர்க்கவில்லை. Add them to see your Porutham match with every profile.</p>
      )}
      <div className="hv-rs-cta">
        <Link to="/profile" className="hv-rs-p">{has ? "🔮 View Porutham on profiles" : "✏️ Add Rasi & Nakshatra"}</Link>
        {has ? <Link to="/profile" className="hv-rs-s">✏️ Edit Details</Link> : null}
      </div>
    </div>
  );
}

/* ============ MATCH OF THE DAY — the logged-in member's best real match ============ */
export function PremiumMatchOfDay({ me, match, porutham, onLike, busyId, sentIds = [] }) {
  if (!match || !match.id) return null;
  const pct = porutham && porutham.available && porutham.total
    ? Math.round((porutham.score / porutham.total) * 100)
    : (match.match_score ? Math.min(99, Math.round(match.match_score)) : null);
  const label = porutham && porutham.available ? "10 Porutham" : "Profile match";
  const sent = sentIds.includes(match.id);
  const sending = busyId === match.id;
  const meta = [match.location, match.occupation, match.education].filter(Boolean);
  const circ = 178;
  return (
    <div className="hv-motd">
      <span className="hv-motd-badge">TODAY'S SPECIAL MATCH</span>
      <div className="hv-motd-top">
        <div className="hv-motd-pair">
          <div className="hv-motd-av"><img src={photoOf(me)} alt="" /></div>
          <div className="hv-motd-av b"><img src={photoOf(match)} alt="" /></div>
          <div className="hv-motd-heart">♥</div>
        </div>
        {pct !== null ? (
          <div className="hv-motd-compat">
            <div className="hv-motd-ring">
              <svg width="74" height="74" viewBox="0 0 74 74">
                <circle className="hv-motd-ring-bg" cx="37" cy="37" r="28.5" />
                <circle className="hv-motd-ring-fg" cx="37" cy="37" r="28.5" style={{ strokeDashoffset: circ - (circ * pct) / 100 }} />
              </svg>
              <div className="hv-motd-ring-val"><b>{pct}%</b><small>MATCH</small></div>
            </div>
            <div className="hv-motd-lbl">{label}</div>
          </div>
        ) : null}
      </div>
      <div className="hv-motd-info">
        <div className="hv-motd-names">{firstName(me)} <span>&amp;</span> {firstName(match)}{match.age ? <span>, {match.age}</span> : null}</div>
        {meta.length > 0 ? <div className="hv-motd-meta">{meta.map((m) => <span key={m}>{m}</span>)}</div> : null}
      </div>
      <div className="hv-motd-cta">
        <button type="button" className="hv-motd-p" disabled={sent || sending} onClick={() => onLike(match)}>
          {sent ? "💌 Interest sent ✓" : sending ? "Sending..." : "💌 Send Interest"}
        </button>
        <Link to={`/profile/${match.id}`} className="hv-motd-s">👁️ View Full Profile</Link>
      </div>
    </div>
  );
}

/* ============ SUCCESS STORIES — real stories from Admin → Success Stories ============ */
export function PremiumStories({ stories }) {
  const list = (stories || []).slice(0, 8);
  if (list.length === 0) return null;
  return (
    <Section title="🎬 Success Stories" to="/success-stories">
      <Swipe>
        {list.map((s, i) => {
          const names = s.couple_names || "Happy Couple";
          const text = s.story ? (s.story.length > 110 ? s.story.substring(0, 110) + "..." : s.story) : "Found their perfect match!";
          return (
            <Link key={s.id || i} to="/success-stories" className="hv-reel">
              <img src={s.photo_url || initialsAvatar(names)} alt={names} loading="lazy" />
              <div className="hv-reel-top"><span className="hv-reel-pill">💍 Married</span></div>
              <div className="hv-reel-info"><div className="hv-reel-nm">{names}</div><div className="hv-reel-cap">&ldquo;{text}&rdquo;</div></div>
            </Link>
          );
        })}
      </Swipe>
    </Section>
  );
}

export function PremiumWhy() {
  return <div className="hv-trust"><div><b>Verified</b><span>Profiles</span></div><div><b>10 Porutham</b><span>Matching</span></div><div><b>Private</b><span>& Secure</span></div></div>;
}

export function PremiumSteps() {
  const steps = [
    { icon: <Ic d={P_EDIT} s={19} w={2.1} />, t: "Register", d: "Create profile" },
    { icon: <Ic d={P_SEARCH} s={19} w={2.1} />, t: "Search", d: "Find match" },
    { icon: <Ic d={P_CHAT} s={19} w={2.1} />, t: "Connect", d: "Interest" },
    { icon: <Ic d={P_RING} s={19} w={2.1} />, t: "Marry", d: "New life" },
  ];
  return <section className="hv-sec" style={{ marginTop: 16 }}><h2 className="hv-t" style={{ justifyContent: "center" }}>How it Works</h2><div className="hv-how">{steps.map((st) => <div key={st.t}><span className="hi">{st.icon}</span><b>{st.t}</b><span>{st.d}</span></div>)}</div></section>;
}

export function PremiumCta({ isLoggedIn }) {
  return <div className="hv-cta"><b>Your Perfect Match Awaits</b><span>Join us today and find your soulmate.</span><Link to={isLoggedIn ? "/search" : "/register"}>{isLoggedIn ? "Browse Profiles →" : "Register Free →"}</Link></div>;
}

export function PremiumPad() {
  return <div className="hv-pad" />;
}

/* ============ FOOTER CARD — brand, communities, cities and contacts all come from the site's own data ============ */
export function PremiumFooter({ isLoggedIn, name, settings, communities }) {
  const st = settings || {};
  const brandName = name || "Matrimony";
  const comms = (communities || []).filter((c) => c && c.slug).slice(0, 12);
  const cities = (st.home_cities || "").split(",").map((c) => c.trim()).filter(Boolean);
  const cityList = (cities.length > 0 ? cities : DEFAULT_CITIES).slice(0, 12);
  const wa = String(st.home_whatsapp || "").replace(/[^0-9]/g, "");
  const socials = [
    ["IG", "Instagram", st.home_social_instagram],
    ["YT", "YouTube", st.home_social_youtube],
    ["FB", "Facebook", st.home_social_facebook],
  ].filter((x) => /^https:\/\//i.test(String(x[2] || "")));
  return (
    <footer className="bf-wrap">
      <div className="bf-strip"><span>✦ Verified Tamil Profiles</span><i>•</i><span>✦ 10 Porutham Matching</span><i>•</i><span>✦ Private & Family Safe</span></div>
      <div className="bf-in">
        <div className="bf-grid">
          <div className="bf-card bf-brand">
            <div className="bf-brand-top"><div className="bf-dot">{brandName.charAt(0).toUpperCase()}</div><div><h3>{brandName}</h3><small style={{ fontSize: "0.5rem", letterSpacing: "1.5px", color: "#8A6D2F", fontWeight: 800 }}>TRADITION • TRUST • TOGETHER</small></div></div>
            <p>தமிழ் குடும்பங்களுக்கான நம்பிக்கையான திருமண தளம். சரிபார்க்கப்பட்ட ப்ரொஃபைல்கள், 10 பொருத்தம் மற்றும் முழுமையான தனியுரிமை.</p>
            <div className="bf-trust"><span>✔ ID Verified</span><span>🔒 Privacy First</span></div>
            {(socials.length > 0 || wa) ? (
              <div className="bf-socials">
                {socials.map(([t, l, u]) => <a key={t} href={u} className="bf-soc" target="_blank" rel="noopener noreferrer" aria-label={l}>{t}</a>)}
                {wa ? <a href={`https://wa.me/${wa}`} className="bf-soc" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">WA</a> : null}
              </div>
            ) : null}
          </div>
          <div className="bf-card bf-porutham">
            <div><span className="bf-pill">🔮 FREE JATHAGAM CHECK</span><h4>10 பொருத்தம் பார்க்கலாமா?</h4><p>உங்கள் ஜாதகத்திற்கு பொருந்தும் வரன்களை உடனே கண்டறியுங்கள்.</p></div>
            <Link to={isLoggedIn ? "/profile" : "/register"} className="bf-pbtn">Porutham Check →</Link>
          </div>
          {wa ? (
            <div className="bf-card bf-wa">
              <div><h4>Family Support</h4><p>பெற்றோர் உதவிக்கு நேரடி WhatsApp ஆதரவு.{st.support_hours ? ` (${st.support_hours})` : ""}</p></div>
              <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className="bf-wabtn">💬 Chat on WhatsApp</a>
            </div>
          ) : null}
          {comms.length > 0 ? <div className="bf-card bf-c4"><h5>Communities</h5><div className="bf-chips">{comms.map((c) => <Link key={c.slug} to={searchUrl("", { community: c.slug })} className="bf-chip">{c.name}</Link>)}</div></div> : null}
          <div className="bf-card bf-c4"><h5>Cities</h5><div className="bf-chips">{cityList.map((c) => <Link key={c} to={searchUrl("", { location: c })} className="bf-chip">{c}</Link>)}</div></div>
          <div className="bf-card bf-c4"><h5>Quick Links</h5><div className="bf-links"><Link to="/search">→ Browse Profiles</Link><Link to="/subscription">→ Premium Plans</Link><Link to="/success-stories">→ Success Stories</Link><Link to={isLoggedIn ? "/search" : "/register"}>→ Register Free</Link><Link to="/messages">→ Messages</Link><Link to="/privacy">→ Privacy Policy</Link></div></div>
        </div>
        <div className="bf-bottom"><span>© {new Date().getFullYear()} {brandName}. All rights reserved.</span><div><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><Link to="/sitemap">Sitemap</Link></div></div>
      </div>
    </footer>
  );
}

export function PremiumTabBar({ isLoggedIn }) {
  const items = [
    { to: "/", l: "Home", icon: <Ic d={P_HOME} s={19} w={2.1} />, on: true },
    { to: "/search", l: "Search", icon: <Ic d={P_SEARCH} s={19} w={2.1} /> },
    { to: isLoggedIn ? "/messages" : "/login", l: "Chats", icon: <Ic d={P_CHAT} s={19} w={2.1} /> },
    { to: isLoggedIn ? "/dashboard" : "/login", l: isLoggedIn ? "Profile" : "Login", icon: <Ic d={P_PROFILE} s={19} w={2.1} /> },
  ];
  return <nav className="hv-tabs" aria-label="Quick navigation">{items.map((it) => <Link key={it.l} to={it.to} className={it.on ? "on" : ""} aria-current={it.on ? "page" : undefined}><i>{it.icon}</i>{it.l}</Link>)}</nav>;
}


/* ============ FLOAT NOTICE ============ */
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
  const close = () => { setHidden(true); try { localStorage.setItem(key, "1"); } catch {} };
  const btn = link && st.home_float_btn ? (external ? <a href={link} target="_blank" rel="noopener noreferrer" className="hp-fn-btn">{st.home_float_btn}</a> : <Link to={link} className="hp-fn-btn">{st.home_float_btn}</Link>) : null;
  return (
    <div className="hp-fn" style={left ? { left: 16 } : { right: 16 }} role="status">
      <style>{`.hp-fn { position: fixed; bottom: 20px; z-index: 60; width: min(340px, calc(100vw - 32px)); box-sizing: border-box; display: flex; gap: 12px; align-items: flex-start; padding: 14px 40px 14px 14px; border-radius: 18px; background: #FFFFFF; border: 1px solid #ECEAE4; box-shadow: 0 18px 44px -14px rgba(0,0,0,.25); color: #1A1D1A; } .hp-fn .ic { width: 42px; height: 42px; flex: 0 0 auto; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 21px; background: #E6F4EA; } .hp-fn .pic { width: 76px; height: 76px; flex: 0 0 auto; border-radius: 12px; object-fit: cover; } .hp-fn strong { display: block; font-size: 14.5px; line-height: 1.3; color: #0B7A3B; font-weight: 800; } .hp-fn p { margin: 3px 0 0; font-size: 12.5px; line-height: 1.45; color: #6E756F; } .hp-fn .when { display: inline-block; margin-top: 4px; font-size: 11.5px; font-weight: 700; color: #C89B3C; } .hp-fn-btn { display: inline-block; margin-top: 8px; padding: 7px 14px; border-radius: 999px; font-size: 12.5px; font-weight: 700; text-decoration: none; color: #fff; background: #0B7A3B; } .hp-fn .x { position: absolute; top: 8px; right: 8px; width: 28px; height: 28px; border-radius: 50%; border: 0; cursor: pointer; font-size: 16px; line-height: 1; background: rgba(0,0,0,.06); color: #1A1D1A; } @media (max-width: 640px) { .hp-fn { bottom: 82px; } }`}</style>
      {st.home_float_image ? <img className="pic" src={st.home_float_image} alt="" loading="lazy" /> : <div className="ic">{FLOAT_ICON[type] || "📢"}</div>}
      <div style={{ minWidth: 0 }}>{st.home_float_title && <strong>{st.home_float_title}</strong>}{st.home_float_text && <p>{st.home_float_text}</p>}{type === "event" && st.home_float_end && <span className="when">📅 {st.home_float_end}</span>}{btn}</div>
      <button type="button" className="x" onClick={close} aria-label="Close">×</button>
    </div>
  );
}
