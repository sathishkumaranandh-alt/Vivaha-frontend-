import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { initialsAvatar } from "../utils/avatar";
import ProfileCard from "./ProfileCard";

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Catamaran:wght@600;700;800&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap');

:root {
  --hv-bg: #FBF9F4;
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

.hero-content { position: absolute; left: 20px; right: 20px; bottom: 24px; z-index: 4; }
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
.hv-ages { display: flex; gap: 8px; overflow-x: auto; padding: 4px 16px 12px; scrollbar-width: none; }
.hv-ages::-webkit-scrollbar { display: none; }
.hv-ages a { flex: 0 0 auto; padding: 7px 14px; border-radius: 999px; font-size: .76rem; font-weight: 700; white-space: nowrap; color: var(--hv-muted); background: var(--hv-surface); border: 1px solid var(--hv-line); }
.hv-ages a.on { color: #fff; background: var(--hv-brand); border-color: var(--hv-brand); }

/* ============ SECTIONS ============ */
.hv-sec { margin-bottom: 22px; padding-top: 8px; }
.hv .hv-t { display: flex; justify-content: space-between; align-items: baseline; margin: 0 0 10px; padding: 0 16px 0 20px; font-family: 'Catamaran', 'Plus Jakarta Sans', sans-serif; font-size: 1.15rem !important; font-weight: 800; color: var(--hv-ink); position: relative; }
.hv-t::before { content: ""; position: absolute; left: 8px; top: .3em; width: 4px; height: 1em; background: linear-gradient(180deg, var(--hv-gold), var(--hv-gold-light)); border-radius: 2px; }
.hv-t a { font-size: .78rem; font-weight: 700; color: var(--hv-brand); }
.sw-wrap { position: relative; }
.sw { display: flex; flex-wrap: nowrap; gap: 13px; overflow-x: auto; padding: 4px 16px 10px; scrollbar-width: none; scroll-snap-type: x mandatory; -webkit-mask-image: linear-gradient(to right, transparent 0%, black 2%, black 96%, transparent 100%); mask-image: linear-gradient(to right, transparent 0%, black 2%, black 96%, transparent 100%); }
.sw::-webkit-scrollbar { display: none; }
.sw > * { flex: 0 0 auto; scroll-snap-align: start; }
.sw-btn { display: none; position: absolute; top: 42%; transform: translateY(-50%); width: 36px; height: 36px; border-radius: 50%; border: 1px solid var(--hv-line); cursor: pointer; z-index: 3; background: #fff; color: var(--hv-ink); box-shadow: 0 6px 16px rgba(0,0,0,.12); align-items: center; justify-content: center; }
.sw-btn.l { left: 6px; }
.sw-btn.r { right: 6px; }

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
  background:
    radial-gradient(circle at 15% 85%, rgba(var(--hv-brand-rgb),.22) 0%, transparent 48%),
    radial-gradient(circle at 85% 20%, rgba(var(--hv-gold-rgb),.32) 0%, transparent 45%),
    linear-gradient(180deg, rgba(255,255,255,.88) 0%, rgba(251,248,240,.78) 100%);
  -webkit-backdrop-filter: blur(24px) saturate(180%);
  backdrop-filter: blur(24px) saturate(180%);
  border: 1px solid rgba(255,255,255,.95);
  box-shadow:
    0 20px 50px rgba(var(--hv-brand-rgb),.14),
    0 0 0 1px rgba(var(--hv-brand-rgb),.06),
    inset 0 1px 0 rgba(255,255,255,.98),
    inset 0 -1px 0 rgba(var(--hv-brand-rgb),.08);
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
.hv-stories { display: flex; gap: 12px; overflow-x: auto; padding: 4px 16px 10px; scrollbar-width: none; }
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

.hv-cta { text-align: center; padding: 26px 20px; margin: 14px auto 22px; max-width: 1068px; border-radius: 24px; background: linear-gradient(135deg, var(--hv-brand-soft) 0%, var(--hv-gold-soft) 100%); border: 1px solid #E2ECE5; }
.hv-cta b { display: block; margin-bottom: 6px; font-size: 1.25rem; font-weight: 800; color: var(--hv-brand); }
.hv-cta span { display: block; margin-bottom: 15px; font-size: 0.82rem; color: var(--hv-muted); }
.hv-cta a { display: inline-block; padding: 10px 24px; border-radius: 999px; font-weight: 700; font-size: 0.82rem; color: #fff; background: var(--hv-brand); }

/* ============ BENTO FOOTER — LIGHT GLASS ============ */
.bf-wrap {
  margin-top: 30px; border-radius: 36px 36px 0 0; position: relative; overflow: hidden;
  background: linear-gradient(180deg, #F4EFE3 0%, #EDE6D6 100%);
  border-top: 1px solid rgba(255,255,255,.9);
  box-shadow: 0 -20px 60px rgba(var(--hv-brand-rgb), .1);
}
.bf-wrap::before {
  content: ""; position: absolute; right: -80px; top: -80px;
  width: 340px; height: 340px; border-radius: 50%;
  background: radial-gradient(circle, rgba(var(--hv-brand-rgb), .4) 0%, transparent 70%);
  filter: blur(40px); pointer-events: none;
}
.bf-wrap::after {
  content: ""; position: absolute; bottom: -120px; left: -100px;
  width: 320px; height: 320px; border-radius: 50%;
  background: radial-gradient(circle, rgba(var(--hv-gold-rgb), .55) 0%, transparent 70%);
  filter: blur(40px); pointer-events: none;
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
html.hv-on footer.vg-foot { display: none !important; }
@media (hover: hover) and (pointer: fine) { .sw-wrap.can .sw-btn { display: flex; } }
`;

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

const DEFAULT_CITIES = ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Tirunelveli", "Erode", "Vellore", "Thanjavur", "Kanyakumari", "Ooty", "Rameswaram"];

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

const getCityPhoto = (name) => {
  const key = Object.keys(CITY_PHOTOS).find((k) => k !== "default" && name.toLowerCase().includes(k));
  return CITY_PHOTOS[key] || CITY_PHOTOS.default;
};

const RASI_DATA = [
  { ta: "மேஷம்", en: "Aries", sym: "♈", el: "🔥 Fire", cls: "hv-r-aries", count: 1240 },
  { ta: "ரிஷபம்", en: "Taurus", sym: "♉", el: "🌿 Earth", cls: "hv-r-taurus", count: 1850 },
  { ta: "மிதுனம்", en: "Gemini", sym: "♊", el: "💨 Air", cls: "hv-r-gemini", count: 1520 },
  { ta: "கடகம்", en: "Cancer", sym: "♋", el: "💧 Water", cls: "hv-r-cancer", count: 1680 },
  { ta: "சிம்மம்", en: "Leo", sym: "♌", el: "🔥 Fire", cls: "hv-r-leo", count: 1430 },
  { ta: "கன்னி", en: "Virgo", sym: "♍", el: "🌿 Earth", cls: "hv-r-virgo", count: 1960 },
  { ta: "துலாம்", en: "Libra", sym: "♎", el: "💨 Air", cls: "hv-r-libra", count: 1340 },
  { ta: "விருச்சிகம்", en: "Scorpio", sym: "♏", el: "💧 Water", cls: "hv-r-scorpio", count: 1520 },
  { ta: "தனுசு", en: "Sagittarius", sym: "♐", el: "🔥 Fire", cls: "hv-r-sag", count: 1610 },
  { ta: "மகரம்", en: "Capricorn", sym: "♑", el: "🌿 Earth", cls: "hv-r-cap", count: 1780 },
  { ta: "கும்பம்", en: "Aquarius", sym: "♒", el: "💨 Air", cls: "hv-r-aqua", count: 1240 },
  { ta: "மீனம்", en: "Pisces", sym: "♓", el: "💧 Water", cls: "hv-r-pisces", count: 1450 },
];

const TICKER_ITEMS = [
  "🎉 Priya R. from Chennai just registered",
  "💌 Karthik S. sent interest to Divya M.",
  "✅ Arun K. profile verified today",
  "💍 12,000+ marriages so far",
];

const REELS_DATA = [
  { names: "Ravi & Meena", caption: '"Porutham பார்த்து 7 நாளில் குடும்பம் ஒப்புக்கொண்டது..."', duration: "1:24", views: "12.4K", img: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=400&q=80" },
  { names: "Arun & Divya", caption: '"USA-ல இருந்து தமிழ்நாட்டுல பொண்ணு பார்த்தோம்..."', duration: "2:05", views: "18.7K", img: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=400&q=80" },
  { names: "Suresh & Kavya", caption: '"3 மாதத்தில் திருமணம்... எப்படி?"', duration: "0:56", views: "8.2K", img: "https://images.unsplash.com/photo-1519741497674-611481863552?w=400&q=80" },
];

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

export function PremiumHeader({ settings, heroImage, heroSearch, setHeroSearch, onSearch }) {
  const set = (patch) => setHeroSearch({ ...heroSearch, ...patch });
  const tamil = settings.home_show_tamil !== "false" ? settings.home_tamil_subtitle : "";
  const words = String(settings.home_title || "Find Your Perfect Life Partner").trim().split(/\s+/);
  const cut = Math.ceil(words.length / 2);
  const l1 = words.slice(0, cut).join(" ");
  const l2 = words.slice(cut).join(" ");
  const heroSrc = heroImage || "/deltawedds-hero.webp";
  const brandName = settings.brand_name || "Delaweededs";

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

      <div className="hv-hero-story">
        <img className="image" src={heroSrc} alt="Find your perfect match" />
        <div className="hero-progress">
          <span className="active"></span>
          <span></span>
          <span></span>
          <span></span>
        </div>
        <div className="hero-top">
          <div className="logo-pill-glass">
            <div className="mark">D</div>
            <div className="txt">
              <div className="name">{brandName}</div>
              <div className="sub">Matrimony</div>
            </div>
          </div>
          <div className="live-tag"><span className="dot"></span>LIVE</div>
        </div>
        <div className="hero-content">
          {settings.home_show_eyebrow !== "false" && settings.home_eyebrow ? (
            <div className="hero-eyebrow">{settings.home_eyebrow}</div>
          ) : null}
          <h1 className="hero-title">
            {l1}
            {l2 ? (<><br /><span className="accent">{l2}</span></>) : null}
          </h1>
          {settings.home_show_subtitle !== "false" ? (
            <p className="hero-sub">{settings.home_subtitle || "Verified profiles & Porutham matching."}</p>
          ) : null}
          {tamil ? <p className="hero-tamil">{tamil}</p> : null}
          <div className="hero-cta-row">
            <Link to={searchUrl(heroSearch.lookingFor)} className="cta-btn">Explore Matches →</Link>
            <div className="seg-glass">
              <button type="button" className={heroSearch.lookingFor === "female" ? "on" : ""} onClick={() => set({ lookingFor: "female" })}>Bride</button>
              <button type="button" className={heroSearch.lookingFor === "male" ? "on" : ""} onClick={() => set({ lookingFor: "male" })}>Groom</button>
            </div>
          </div>
          <div className="swipe-hint">Swipe up for more <span className="arrow">↑</span></div>
        </div>
      </div>
    </header>
  );
}

export function PremiumLiveTicker() {
  const list = [...TICKER_ITEMS, ...TICKER_ITEMS];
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

export function PremiumBanners({ isLoggedIn, gender }) {
  const items = [
    { icon: <Ic d={P_USER_PLUS} s={19} w={2.1} />, bg: "#E8F5EE", fg: "#0A6B34", t: "Create Profile", to: isLoggedIn ? "/profile" : "/register" },
    { icon: <Ic d={P_SPARK} s={19} w={2.1} />, bg: "#F3E8FF", fg: "#7E22CE", t: "Porutham", to: isLoggedIn ? "/profile" : "/register" },
    { icon: <Ic d={P_CROWN} s={19} w={2.1} />, bg: "#FEF3C7", fg: "#B45309", t: "Premium", to: "/subscription" },
    { icon: <Ic d={P_SHIELD} s={19} w={2.1} />, bg: "#E0F2FE", fg: "#0369A1", t: "Verified", to: searchUrl(gender) },
  ];
  return <div className="hv-in"><div className="hv-qa">{items.map((it) => <Link key={it.t} to={it.to}><span className="qi" style={{ background: it.bg, color: it.fg }}>{it.icon}</span><span>{it.t}</span></Link>)}</div></div>;
}

export function PremiumStats() {
  return <div className="hv-in"><div className="hv-stats">{[["50K+", "Members"], ["12K+", "Marriages"], ["4.8★", "Rating"], ["15+", "Years"]].map(([n, l]) => <div key={l}><b>{n}</b><span>{l}</span></div>)}</div></div>;
}

export function PremiumMuhurtham() {
  const today = new Date().toLocaleDateString("ta-IN", { day: "numeric", month: "long", year: "numeric" });
  return (
    <div className="hv-muhurtham">
      <div className="hv-mh-head"><span className="hv-mh-label">🕉️ இன்றைய முகூர்த்தம்</span><span className="hv-mh-date">{today}</span></div>
      <div className="hv-mh-grid">
        <div className="hv-mh-cell"><small>நட்சத்திரம்</small><b>ரோகிணி</b></div>
        <div className="hv-mh-cell"><small>நல்ல நேரம்</small><b>9:30 AM</b></div>
        <div className="hv-mh-cell"><small>திசை நாள்</small><b>தென்</b></div>
      </div>
    </div>
  );
}

const AGES = [{ l: "18 - 25", min: "18", max: "25" }, { l: "26 - 30", min: "26", max: "30" }, { l: "31 - 35", min: "31", max: "35" }, { l: "36 - 40", min: "36", max: "40" }, { l: "40+", min: "40", max: "70" }];

export function PremiumAges({ gender }) {
  return <div className="hv-in"><div className="hv-ages"><Link to={searchUrl(gender)} className="on">All Ages</Link>{AGES.map((a) => <Link key={a.l} to={searchUrl(gender, { age_min: a.min, age_max: a.max })}>{a.l}</Link>)}</div></div>;
}

export function PremiumBrowse({ communities, settings, gender }) {
  const cities = (settings.home_cities || "").split(",").map((c) => c.trim()).filter(Boolean);
  const cityList = cities.length > 0 ? cities.slice(0, 20) : DEFAULT_CITIES;
  const comms = communities && communities.length > 0
    ? communities.map((c, i) => { const fb = COMMUNITY_ITEMS[i % COMMUNITY_ITEMS.length]; return { name: c.name, slug: c.slug, badge: String(c.name || "?").trim().charAt(0).toUpperCase(), img: fb?.img || COMMUNITY_ITEMS[0].img }; })
    : COMMUNITY_ITEMS;
  return (
    <>
      <Section title="Community" to={searchUrl(gender)}>
        <Swipe>
          {comms.map((c, i) => <Link key={c.slug || i} className="hv-ct" to={searchUrl(gender, { community: c.slug })}><span className="im"><img src={c.img} alt={c.name} loading="lazy" /><span className="bd">{c.badge}</span><span className="nm">{c.name}</span></span></Link>)}
        </Swipe>
      </Section>
      <Section title="City" to={searchUrl(gender)}>
        <Swipe>
          {cityList.map((c) => <Link key={c} className="hv-ct" to={searchUrl(gender, { location: c })}><span className="im"><img src={getCityPhoto(c)} alt={c} loading="lazy" /><span className="bd gold">★</span><span className="nm">{c}</span></span></Link>)}
        </Swipe>
      </Section>
    </>
  );
}

export function PremiumRasi({ gender }) {
  return (
    <Section title="🌙 ராசி வாரியாக தேடு" to={searchUrl(gender)}>
      <Swipe>
        {RASI_DATA.map((r) => (
          <Link key={r.ta} to={searchUrl(gender, { rasi: r.ta })} className={`hv-rasi ${r.cls}`}>
            <span className="hv-rasi-el">{r.el}</span>
            <div className="hv-rasi-sym">{r.sym}</div>
            <div className="hv-rasi-ta">{r.ta}</div>
            <div className="hv-rasi-en">{r.en}</div>
            <span className="hv-rasi-cnt"><b>{r.count.toLocaleString()}</b> Profiles</span>
          </Link>
        ))}
      </Swipe>
    </Section>
  );
}

const visible = (profiles) => (profiles || []).filter((p) => p && p.id && !p.hidden_by_owner).slice(0, 12);
const photoOf = (p) => p?.photo_url || p?.photo || p?.image || p?.avatar_url || initialsAvatar(p?.name || p?.full_name || "User");

export function PremiumFeatured({ profiles, gender }) {
  const [list, setList] = useState([]);
  useEffect(() => {
    const base = visible(profiles);
    const a = base.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    setList(a);
  }, [profiles]);
  if (list.length === 0) return null;
  return (
    <>
      <section className="hv-sec" style={{ paddingTop: 4 }}>
        <h2 className="hv-t">Active Today<Link to={searchUrl(gender)}>View All</Link></h2>
        <div className="hv-stories">
          {list.slice(0, 8).map((p) => { const nm = p.name || p.full_name || "Member"; const first = nm.split(" ")[0]; return <Link key={p.id} className="hv-ring" to={`/profile/${p.id}`}><div className="ra"><span style={{ backgroundImage: `url(${photoOf(p)})` }} /></div><p>{first}{p.age ? `, ${p.age}` : ""}</p></Link>; })}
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

export function PremiumThermometer() {
  const rows = [
    { t: "தின பொருத்தம்", ok: true },
    { t: "கண பொருத்தம்", ok: true },
    { t: "மகேந்திர பொருத்தம்", ok: true },
    { t: "ஸ்திரீ தீர்க்க பொருத்தம்", ok: true },
    { t: "நாடி பொருத்தம்", ok: false },
  ];
  return (
    <div className="hv-thermo">
      <div className="hv-th-head">
        <div className="hv-th-hl"><div className="hv-th-icon">🌡️</div><div><h3>Compatibility Level</h3><small>Karthik ♥ Priya</small></div></div>
        <span className="hv-th-badge">85% Match</span>
      </div>
      <div className="hv-th-body">
        <div className="hv-th-viz">
          <div className="hv-th-tube"><div className="hv-th-fill" /></div>
          <div className="hv-th-bulb" />
          <div className="hv-th-ticks"><span>100</span><span>80</span><span>60</span><span>40</span><span>20</span><span>0</span></div>
        </div>
        <div className="hv-th-breakdown">
          {rows.map((r, i) => (
            <div className="hv-th-row" key={i}>
              <span className="lbl"><span className={`dot${r.ok ? "" : " miss"}`} />{r.t}</span>
              <span className={`val${r.ok ? "" : " miss"}`}>{r.ok ? "✓ PASS" : "✗ MISS"}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PremiumRasiSummary() {
  const items = [
    { ic: "♋", lbl: "ராசி", val: "கடகம்", sub: "Cancer", gold: false },
    { ic: "⭐", lbl: "நட்சத்திரம்", val: "ரோகிணி", sub: "Rohini", gold: true },
    { ic: "💫", lbl: "லக்னம்", val: "ரிஷபம்", sub: "Lagna", gold: false },
    { ic: "☽", lbl: "சந்திரன்", val: "ரிஷபம்", sub: "Chandran", gold: true },
  ];
  return (
    <div className="hv-rs">
      <div className="hv-rs-head">
        <div className="hv-rs-hl"><div className="hv-rs-icon">🌙</div><div><h3>உங்கள் ஜாதக சுருக்கம்</h3><small>Your Rasi & Nakshatra at a glance</small></div></div>
        <span className="hv-rs-badge">SAVED</span>
      </div>
      <div className="hv-rs-body">
        {items.map((it, i) => (
          <div className={`hv-rs-item${it.gold ? " gold" : ""}`} key={i}>
            <div className="ic">{it.ic}</div>
            <div className="lbl">{it.lbl}</div>
            <div className="val">{it.val}</div>
            <div className="sub">{it.sub}</div>
          </div>
        ))}
      </div>
      <div className="hv-rs-cta">
        <Link to="/profile" className="hv-rs-p">🔮 10 Porutham Check</Link>
        <Link to="/profile" className="hv-rs-s">✏️ Edit Details</Link>
      </div>
    </div>
  );
}

export function PremiumPoruthamCalc() {
  const [bride, setBride] = useState("ரோகிணி");
  const [groom, setGroom] = useState("திருவாதிரை");
  const brideList = ["ரோகிணி", "அஸ்வினி", "பரணி", "கார்த்திகை", "மிருகசீரிடம்"];
  const groomList = ["திருவாதிரை", "புனர்பூசம்", "பூசம்", "ஆயில்யம்", "மகம்"];
  return (
    <div className="hv-calc">
      <div className="hv-ca-head">
        <div className="hv-ca-hl"><div className="hv-ca-icon">🔮</div><div><h3>10 பொருத்தம் பார்க்கலாமா?</h3><small>Select birth stars to check compatibility</small></div></div>
        <span className="hv-ca-badge">FREE</span>
      </div>
      <div className="hv-ca-form">
        <div className="hv-ca-field">
          <div className="hv-ca-label"><span className="dot pink" />பெண் நட்சத்திரம்</div>
          <div className="hv-ca-chips">{brideList.map((s) => <button key={s} type="button" className={`hv-ca-chip${bride === s ? " on" : ""}`} onClick={() => setBride(s)}>{s}</button>)}</div>
        </div>
        <div className="hv-ca-field">
          <div className="hv-ca-label"><span className="dot blue" />ஆண் நட்சத்திரம்</div>
          <div className="hv-ca-chips">{groomList.map((s) => <button key={s} type="button" className={`hv-ca-chip${groom === s ? " on" : ""}`} onClick={() => setGroom(s)}>{s}</button>)}</div>
        </div>
        <div className="hv-ca-result">
          <div><small>Selected</small><b>{bride} ♥ {groom}</b></div>
          <Link to="/register" className="hv-ca-btn">✨ Check Porutham</Link>
        </div>
      </div>
    </div>
  );
}

export function PremiumVoiceIntro() {
  const voices = [
    { name: "Priya, 24", loc: "Chennai • Engineer", dur: "0:24", img: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80" },
    { name: "Karthik, 29", loc: "Coimbatore • Doctor", dur: "0:31", img: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&q=80" },
    { name: "Kavya, 26", loc: "Madurai • Teacher", dur: "0:18", img: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&q=80" },
  ];
  return (
    <Section title="🎙️ Voice Introductions" to="/search">
      <Swipe>
        {voices.map((v, i) => (
          <div className="hv-voice" key={i}>
            <div className="hv-voice-im"><img src={v.img} alt={v.name} loading="lazy" /><span className="hv-voice-v">✓ Verified</span><span className="hv-voice-t">{v.dur}</span></div>
            <div className="hv-voice-info"><div className="hv-voice-name">{v.name}</div><div className="hv-voice-loc">📍 {v.loc}</div></div>
            <div className="hv-voice-player">
              <button type="button" className="hv-voice-play" aria-label="Play"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></button>
              <div className="hv-voice-wave"><span /><span /><span /><span /><span /><span /><span /></div>
            </div>
          </div>
        ))}
      </Swipe>
    </Section>
  );
}

export function PremiumSuccessReels() {
  return (
    <Section title="🎬 Success Reels" to="/success-stories">
      <Swipe>
        {REELS_DATA.map((r, i) => (
          <Link key={i} to="/success-stories" className="hv-reel">
            <img src={r.img} alt={r.names} loading="lazy" />
            <div className="hv-reel-top"><span className="hv-reel-pill">Tamil</span><span className="hv-reel-dur">{r.duration}</span></div>
            <div className="hv-reel-play"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></div>
            <div className="hv-reel-info"><span className="hv-reel-v">✓ Verified</span><div className="hv-reel-nm">{r.names}</div><div className="hv-reel-cap">{r.caption}</div><span className="hv-reel-views">👁 {r.views} views</span></div>
          </Link>
        ))}
      </Swipe>
    </Section>
  );
}

export function PremiumMatchOfDay() {
  return (
    <div className="hv-motd">
      <span className="hv-motd-badge">TODAY'S SPECIAL MATCH</span>
      <div className="hv-motd-top">
        <div className="hv-motd-pair">
          <div className="hv-motd-av"><img src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&q=80" alt="" /></div>
          <div className="hv-motd-av b"><img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&q=80" alt="" /></div>
          <div className="hv-motd-heart">♥</div>
        </div>
        <div className="hv-motd-compat">
          <div className="hv-motd-ring">
            <svg width="74" height="74" viewBox="0 0 74 74">
              <circle className="hv-motd-ring-bg" cx="37" cy="37" r="28.5" />
              <circle className="hv-motd-ring-fg" cx="37" cy="37" r="28.5" />
            </svg>
            <div className="hv-motd-ring-val"><b>90%</b><small>MATCH</small></div>
          </div>
          <div className="hv-motd-lbl">10 Porutham</div>
        </div>
      </div>
      <div className="hv-motd-info">
        <div className="hv-motd-names">கார்த்திக் <span>&</span> பிரியா</div>
        <div className="hv-motd-meta"><span>📍 Chennai</span><span>💼 Software Engineer</span><span>🎓 B.E</span><span>🕉️ கன்னி ராசி</span></div>
        <p className="hv-motd-quote">"Both families share the same native village & horoscope matches 9 out of 10 poruthams."</p>
        <div className="hv-motd-cta">
          <Link to="/search" className="hv-motd-p">💌 Send Interest</Link>
          <Link to="/search" className="hv-motd-s">👁️ View Full Profile</Link>
        </div>
      </div>
    </div>
  );
}

export function PremiumMatchmakerChat() {
  const [messages, setMessages] = useState([
    { from: "bot", text: "வணக்கம்! 👋 உங்களுக்கு எப்படி உதவலாம்?" },
    { from: "user", text: "எனக்கு பொருத்தமான வரனை தேடித் தாங்க" },
    { from: "bot", text: "சூப்பர்! உங்கள் ஊர், வயது, சமூகம் சொல்லுங்க — 30 நொடியில் 3 match அனுப்புறேன் ✨" },
  ]);
  const [input, setInput] = useState("");
  const send = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    setMessages((m) => [...m, { from: "user", text: input.trim() }, { from: "bot", text: "நன்றி! சிறிது நேரத்தில் பொருத்தமான வரன்களை அனுப்புகிறேன் ✨" }]);
    setInput("");
  };
  return (
    <Section title="💬 Chat with Matchmaker" to="/messages">
      <div className="hv-chat">
        <div className="hv-ch-head">
          <div className="hv-ch-av">🤖<span className="hv-ch-online" /></div>
          <div className="hv-ch-info"><h3>Vivaha AI Matchmaker</h3><small>Online • responds instantly</small></div>
        </div>
        <div className="hv-ch-body">
          {messages.map((m, i) => <div key={i} className={`hv-ch-msg ${m.from}`}>{m.text}</div>)}
        </div>
        <div className="hv-ch-quick">
          <button type="button" className="hv-ch-chip">🔍 Match for me</button>
          <button type="button" className="hv-ch-chip">🔮 Check Porutham</button>
          <button type="button" className="hv-ch-chip">💰 Pricing</button>
          <button type="button" className="hv-ch-chip">🛡️ Privacy</button>
        </div>
        <form className="hv-ch-input-row" onSubmit={send}>
          <input className="hv-ch-input" type="text" placeholder="Type your message..." value={input} onChange={(e) => setInput(e.target.value)} />
          <button type="submit" className="hv-ch-send" aria-label="Send">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>
          </button>
        </form>
      </div>
    </Section>
  );
}

export function PremiumStories({ stories }) {
  const list = (stories || []).slice(0, 8);
  if (list.length === 0) return null;
  return (
    <Section title="Success Stories" to="/success-stories">
      <Swipe>
        {list.map((s, i) => { const text = s.story ? (s.story.length > 90 ? s.story.substring(0, 90) + "..." : s.story) : "Found their perfect match!"; return <Link className="hv-sq" key={s.id || i} to="/success-stories"><i style={{ backgroundImage: `url(${s.photo_url || initialsAvatar(s.couple_names || "Happy Couple")})` }} /><div><p>&ldquo;{text}&rdquo;</p><small>- {s.couple_names || "Happy Couple"}</small></div></Link>; })}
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
  return <><div className="hv-cta"><b>Your Perfect Match Awaits</b><span>Join us today and find your soulmate.</span><Link to={isLoggedIn ? "/search" : "/register"}>{isLoggedIn ? "Browse Profiles →" : "Register Free →"}</Link></div><div className="hv-pad" /></>;
}

export function PremiumFooter({ isLoggedIn }) {
  const communities = ["Vanniyar", "Naidu", "Kallar", "Thevar", "Mudaliyar", "Pillai", "Gounder", "Nadar", "Brahmin", "Chettiar"];
  const cities = ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Tirunelveli", "Erode", "Vellore", "Thanjavur", "Kanyakumari"];
  return (
    <footer className="bf-wrap">
      <div className="bf-strip"><span>✦ 100% Verified Tamil Profiles</span><i>•</i><span>✦ 10 Porutham Matching</span><i>•</i><span>✦ Private & Family Safe</span></div>
      <div className="bf-in">
        <div className="bf-grid">
          <div className="bf-card bf-brand">
            <div className="bf-brand-top"><div className="bf-dot">D</div><div><h3>Delaweededs Matrimony</h3><small style={{ fontSize: "0.5rem", letterSpacing: "1.5px", color: "#8A6D2F", fontWeight: 800 }}>TRADITION • TRUST • TOGETHER</small></div></div>
            <p>தமிழ் குடும்பங்களுக்கான நம்பிக்கையான திருமண தளம். சரிபார்க்கப்பட்ட ப்ரொஃபைல்கள், 10 பொருத்தம் மற்றும் முழுமையான தனியுரிமை.</p>
            <div className="bf-trust"><span>✔ ID Verified</span><span>🔒 Privacy First</span><span>✨ 50K+ Families</span></div>
            <div className="bf-socials"><a href="#instagram" className="bf-soc" aria-label="Instagram">IG</a><a href="#youtube" className="bf-soc" aria-label="YouTube">YT</a><a href="https://wa.me/919000000000" className="bf-soc" aria-label="WhatsApp">WA</a><a href="#facebook" className="bf-soc" aria-label="Facebook">FB</a></div>
          </div>
          <div className="bf-card bf-porutham">
            <div><span className="bf-pill">🔮 FREE JATHAGAM CHECK</span><h4>10 பொருத்தம் பார்க்கலாமா?</h4><p>உங்கள் ஜாதகத்திற்கு பொருந்தும் வரன்களை உடனே கண்டறியுங்கள்.</p></div>
            <Link to={isLoggedIn ? "/profile" : "/register"} className="bf-pbtn">Porutham Check →</Link>
          </div>
          <div className="bf-card bf-wa">
            <div><h4>Family Support</h4><p>பெற்றோர் உதவிக்கு நேரடி WhatsApp ஆதரவு (9 AM – 7 PM).</p></div>
            <a href="https://wa.me/919000000000" target="_blank" rel="noreferrer" className="bf-wabtn">💬 Chat on WhatsApp</a>
          </div>
          <div className="bf-card bf-c4"><h5>Popular Communities</h5><div className="bf-chips">{communities.map((c) => <Link key={c} to={`/search?community=${c.toLowerCase()}`} className="bf-chip">{c}</Link>)}</div></div>
          <div className="bf-card bf-c4"><h5>Top Cities</h5><div className="bf-chips">{cities.map((c) => <Link key={c} to={`/search?location=${c}`} className="bf-chip">{c}</Link>)}</div></div>
          <div className="bf-card bf-c4"><h5>Quick Links</h5><div className="bf-links"><Link to="/search">→ Browse Profiles</Link><Link to="/subscription">→ Premium Plans</Link><Link to="/success-stories">→ Success Stories</Link><Link to={isLoggedIn ? "/search" : "/register"}>→ Register Free</Link><Link to="/messages">→ Messages</Link><Link to="/privacy">→ Privacy Policy</Link></div></div>
        </div>
        <div className="bf-bottom"><span>© 2026 Delaweededs Matrimony. All rights reserved.</span><div><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><Link to="/sitemap">Sitemap</Link></div></div>
      </div>
    </footer>
  );
}

export function PremiumTabBar({ isLoggedIn }) {
  const items = [
    { to: "/", l: "Home", icon: <Ic d={P_HOME} s={19} w={2.1} />, on: true },
    { to: "/search", l: "Search", icon: <Ic d={P_SEARCH} s={19} w={2.1} /> },
    { to: isLoggedIn ? "/messages" : "/login", l: "Chats", icon: <Ic d={P_CHAT} s={19} w={2.1} /> },
    { to: isLoggedIn ? "/dashboard" : "/login", l: "Profile", icon: <Ic d={P_PROFILE} s={19} w={2.1} /> },
  ];
  return <nav className="hv-tabs" aria-label="Quick navigation">{items.map((it) => <Link key={it.l} to={it.to} className={it.on ? "on" : ""} aria-current={it.on ? "page" : undefined}><i>{it.icon}</i>{it.l}</Link>)}</nav>;
}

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
      <style>{`.hp-fn { position: fixed; bottom: 20px; z-index: 60; width: min(340px, calc(100vw - 32px)); box-sizing: border-box; display: flex; gap: 12px; align-items: flex-start; padding: 14px 40px 14px 14px; border-radius: 18px; background: #FFFFFF; border: 1px solid #EAE7DF; box-shadow: 0 18px 44px -14px rgba(0,0,0,.25); color: #161816; } .hp-fn .ic { width: 42px; height: 42px; flex: 0 0 auto; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 21px; background: #E8F5EE; } .hp-fn .pic { width: 76px; height: 76px; flex: 0 0 auto; border-radius: 12px; object-fit: cover; } .hp-fn strong { display: block; font-size: 14.5px; line-height: 1.3; color: #0A6B34; font-weight: 800; } .hp-fn p { margin: 3px 0 0; font-size: 12.5px; line-height: 1.45; color: #6B7169; } .hp-fn .when { display: inline-block; margin-top: 4px; font-size: 11.5px; font-weight: 700; color: #B8862B; } .hp-fn-btn { display: inline-block; margin-top: 8px; padding: 7px 14px; border-radius: 999px; font-size: 12.5px; font-weight: 700; text-decoration: none; color: #fff; background: #0A6B34; } .hp-fn .x { position: absolute; top: 8px; right: 8px; width: 28px; height: 28px; border-radius: 50%; border: 0; cursor: pointer; font-size: 16px; line-height: 1; background: rgba(0,0,0,.06); color: #161816; } @media (max-width: 640px) { .hp-fn { bottom: 82px; } }`}</style>
      {st.home_float_image ? <img className="pic" src={st.home_float_image} alt="" loading="lazy" /> : <div className="ic">{FLOAT_ICON[type] || "📢"}</div>}
      <div style={{ minWidth: 0 }}>{st.home_float_title && <strong>{st.home_float_title}</strong>}{st.home_float_text && <p>{st.home_float_text}</p>}{type === "event" && st.home_float_end && <span className="when">📅 {st.home_float_end}</span>}{btn}</div>
      <button type="button" className="x" onClick={close} aria-label="Close">×</button>
    </div>
  );
}
