import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { initialsAvatar } from "../utils/avatar";

// Home page (Option 7 "swipe everywhere"): clean quick-app look, solid white cards, green + yellow,
// every list is a left-right swipe row (scroll-snap, arrow buttons on desktop).
// Pure presentation: all data / handlers come from Home.js.

const ACC_DARK = "var(--vg-accent-dark, #0A5C16)";
const GOLD = "var(--vg-gold, #8A6A00)";
const INK = "var(--vg-text, #1C1C1C)";
const MUTED = "var(--vg-muted, #5F6368)";
const BRAND = "var(--vg-brand, linear-gradient(135deg, #12A02A, #0A6E1A))";
const LINE = "var(--vg-border, #E6E6E6)";

const CSS = `
.hv { overflow-x: hidden; font-family: 'Inter', system-ui, sans-serif; color: #1C1C1C; }
.hv * { box-sizing: border-box; }
:where(.hv) a { text-decoration: none; color: inherit; }
.hv-in { max-width: 1180px; margin: 0 auto; padding: 0 16px; }
.hv-top { background-color: transparent; background-image: linear-gradient(#F8CB46, #F8CB46); border-radius: 0 0 24px 24px; padding: 14px 0 16px; }
.hv-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.hv-logo { font-weight: 700; font-size: 26px; letter-spacing: -.5px; color: #0A5C16; }
.hv-auth { display: inline-flex; align-items: center; justify-content: center; min-height: 44px; padding: 0 18px; border-radius: 999px; font-weight: 700; font-size: 14px;
  background-color: transparent; background-image: linear-gradient(#fff, #fff); color: #1C1C1C; }
.hv-h1 { margin: 14px 0 0; font-size: 22px; line-height: 1.25; font-weight: 700; color: #1C1C1C; }
.hv-tamil { margin: 4px 0 0; font-size: 14px; font-weight: 600; color: #4a3d00; }
.hv-search { display: flex; align-items: center; gap: 10px; background-color: transparent; background-image: linear-gradient(#fff, #fff); border-radius: 14px; padding: 0 6px 0 14px; height: 54px; margin-top: 14px;
  box-shadow: 0 2px 8px rgba(0,0,0,.08); color: #5F6368; }
.hv-search input { flex: 1; min-width: 0; height: 100%; border: 0; outline: 0; background: transparent; font-family: inherit; font-size: 15px; color: #1C1C1C; }
.hv-search button { height: 42px; padding: 0 16px; border: 0; border-radius: 10px; cursor: pointer; font-family: inherit; font-weight: 700; font-size: 14px; color: #fff;
  background-color: transparent; background-image: linear-gradient(#0C831F, #0C831F); }
.hv-seg { display: grid; grid-template-columns: 1fr 1fr; margin-top: 12px; background-color: transparent; background-image: linear-gradient(rgba(255,255,255,.55), rgba(255,255,255,.55)); border-radius: 14px; padding: 4px; max-width: 420px; }
.hv-seg button { height: 40px; border: 0; border-radius: 11px; cursor: pointer; font-family: inherit; font-weight: 700; font-size: 14px; color: #4a3d00; background: transparent; }
.hv-seg button.on { color: #fff; background-color: transparent; background-image: linear-gradient(#0C831F, #0C831F); }
.hv-sec { margin-top: 26px; }
.hv-t { display: flex; justify-content: space-between; align-items: baseline; margin: 0 0 10px; font-size: 18px; font-weight: 700; color: #1C1C1C; }
.hv-t .rt { display: flex; align-items: baseline; gap: 14px; }
.hv-t .rt > span { font-size: 13px; }
.hv-t span, .hv-t a { font-size: 13px; font-weight: 600; color: #0C831F; }
.hv-t .hint { color: #5F6368; }
.sw-wrap { position: relative; }
.sw { display: flex; gap: 12px; overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding-left: 16px; margin: 0 -16px; padding: 2px 16px 8px; -webkit-overflow-scrolling: touch; scrollbar-width: none; }
.sw::-webkit-scrollbar { display: none; }
.sw > * { flex: 0 0 auto; scroll-snap-align: start; }
.sw-btn { display: none; position: absolute; top: 50%; transform: translateY(-50%); width: 40px; height: 40px; border-radius: 50%; border: 0; cursor: pointer; z-index: 3;
  background-color: transparent; background-image: linear-gradient(#fff, #fff); color: #0A5C16; box-shadow: 0 6px 18px rgba(0,0,0,.2); align-items: center; justify-content: center; }
.sw-btn.l { left: -10px; } .sw-btn.r { right: -10px; }
.ban { position: relative; width: min(326px, 86vw); height: 176px; border-radius: 20px; overflow: hidden; background-size: cover; background-position: 75% center; color: #fff; display: block; }
.ban::before { content: ""; position: absolute; inset: 0; }
.ban.g1 { background-color: #0A5C16; }
.ban.g1::before { background: linear-gradient(90deg, rgba(8,84,20,.97) 0%, rgba(10,100,24,.86) 52%, rgba(10,100,24,0) 95%); }
.ban.g2 { background-color: transparent; background-image: linear-gradient(135deg, #0F8F25, #0A5C16); }
.ban.g3 { background-color: transparent; background-image: linear-gradient(135deg, #F8CB46, #F2B705); color: #1C1C1C; }
.ban-in { position: relative; padding: 18px; max-width: 240px; }
.ban b { display: block; font-size: 20px; line-height: 1.2; font-weight: 700; }
.ban span:not(.btn) { display: block; font-size: 13px; margin: 6px 0 12px; opacity: .95; }
.btn { display: inline-flex; align-items: center; justify-content: center; min-height: 40px; padding: 0 18px; border-radius: 12px; font-weight: 700; font-size: 14px; border: 0; cursor: pointer; font-family: inherit; }
.btn.y { background-color: transparent; background-image: linear-gradient(#F8CB46, #F8CB46); color: #2b2100; }
.btn.gr { background-color: transparent; background-image: linear-gradient(#0C831F, #0C831F); color: #fff; }
.ban .big { position: absolute; right: -6px; bottom: -14px; width: 120px; height: 120px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: #fff;
  background-color: transparent; background-image: linear-gradient(rgba(255,255,255,.14), rgba(255,255,255,.14)); }
.chip { height: 40px; padding: 0 16px; border-radius: 999px; display: flex; align-items: center; font-size: 13px; font-weight: 600; border: 1.5px solid #DADDDA;
  background-color: transparent; background-image: linear-gradient(#fff, #fff); color: #1C1C1C; }
.nx { border-radius: 24px; padding: 16px 16px 10px; background-color: #0E1512; background-image: linear-gradient(#0E1512, #0E1512); }
.nx .sw { margin: 0 -16px; padding-left: 16px; }
.nx-h { display: flex; justify-content: space-between; align-items: baseline; margin: 0 0 12px; }
.nx-h h2 { margin: 0; font-size: 12px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; color: #7FD6A0; }
.nx-h a { font-size: 12.5px; font-weight: 600; color: #4ADE80; }
.nc { width: 112px; border-radius: 18px; padding: 14px 12px; color: #EDEFEA; font-weight: 700; font-size: 13px; border: 1px solid #2A4A39;
  background-color: transparent; background-image: linear-gradient(160deg, #17251D, #101A15);
  box-shadow: 0 0 18px rgba(74,222,128,.18), inset 0 0 0 1px rgba(74,222,128,.06); transition: transform .2s ease, box-shadow .2s ease; }
.nc:hover { transform: translateY(-3px); box-shadow: 0 0 26px rgba(74,222,128,.35); }
.nc i { display: flex; width: 40px; height: 40px; border-radius: 12px; margin-bottom: 12px; align-items: center; justify-content: center; font-style: normal; font-size: 18px; color: #0E1512;
  background-color: transparent; background-image: linear-gradient(135deg, #4ADE80, #F5C453); box-shadow: 0 0 14px rgba(74,222,128,.55); }
.nc small { display: block; font-weight: 500; color: #7FD6A0; font-size: 11px; margin-top: 3px; }
.st { width: 70px; text-align: center; font-size: 12px; font-weight: 600; color: #1C1C1C; }
.st i { display: block; width: 70px; height: 70px; border-radius: 50%; padding: 3px; margin-bottom: 6px; background-color: transparent; background-image: linear-gradient(135deg, #F8CB46, #0C831F); }
.st i span { display: block; width: 100%; height: 100%; border-radius: 50%; border: 3px solid #fff; background-size: cover; background-position: center top; background-color: #EEE; overflow: hidden; }
.st em, .pc-ph em { display: block; width: 100%; height: 100%; background-size: cover; background-position: center top; }
.pc { position: relative; width: 250px; height: 360px; border-radius: 22px; overflow: hidden; background-color: #DDE6DD; }
.pc-ph { position: absolute; inset: 0; }
.pc::before { content: ""; position: absolute; inset: 0; z-index: 1; pointer-events: none; background: linear-gradient(180deg, rgba(0,0,0,0) 42%, rgba(0,0,0,.85) 100%); }
.pc-link { position: absolute; inset: 0; z-index: 2; }
.tag { position: absolute; z-index: 3; top: 12px; left: 12px; height: 28px; padding: 0 10px; border-radius: 999px; font-size: 11.5px; font-weight: 700; display: flex; align-items: center; gap: 5px; pointer-events: none;
  background-color: transparent; background-image: linear-gradient(#fff, #fff); color: #0A5C16; }
.tag.p { left: auto; right: 12px; background-image: linear-gradient(#F8CB46, #F8CB46); color: #2b2100; }
.pc-in { position: absolute; z-index: 3; left: 0; right: 0; bottom: 0; padding: 14px; color: #fff; pointer-events: none; }
.pc-in b { display: block; font-size: 20px; }
.pc-in small { display: block; font-size: 13px; margin: 2px 0 10px; opacity: .92; min-height: 17px; }
.pc-act { display: flex; gap: 8px; pointer-events: auto; }
.pc-act button, .pc-act a { height: 44px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 14px; border: 0; cursor: pointer; font-family: inherit; }
.pc-act .s { flex: 1; gap: 6px; color: #fff; background-color: transparent; background-image: linear-gradient(#0C831F, #0C831F); }
.pc-act .h { width: 44px; color: #0C831F; background-color: transparent; background-image: linear-gradient(#fff, #fff); }
.ft { width: 156px; border: 1px solid #E6E6E6; border-radius: 18px; padding: 16px 14px; background-color: transparent; background-image: linear-gradient(#fff, #fff); }
.ft i { display: flex; width: 44px; height: 44px; border-radius: 14px; color: #0A5C16; align-items: center; justify-content: center; margin-bottom: 10px; background-color: transparent; background-image: linear-gradient(#E3F4E6, #E3F4E6); }
.ft b { display: block; font-size: 14px; color: #1C1C1C; }
.ft small { display: block; font-size: 12.5px; color: #5F6368; margin-top: 3px; line-height: 1.4; }
.sc { width: 290px; display: flex; gap: 12px; align-items: center; border: 1px solid #E6E6E6; border-radius: 18px; padding: 10px; background-color: transparent; background-image: linear-gradient(#fff, #fff); color: #1C1C1C; }
.sc i { width: 92px; height: 92px; border-radius: 14px; background-size: cover; background-position: center; flex: 0 0 auto; background-color: #EEE; }
.sc b { display: block; font-size: 14px; line-height: 1.3; }
.sc small { display: block; font-size: 12.5px; color: #5F6368; line-height: 1.4; margin-top: 3px; }
.stp { width: 200px; border: 1px solid #E6E6E6; border-radius: 18px; padding: 16px; background-color: transparent; background-image: linear-gradient(#fff, #fff); }
.stp i { display: flex; width: 36px; height: 36px; border-radius: 50%; color: #fff; align-items: center; justify-content: center; font-style: normal; font-weight: 700; font-size: 15px; margin-bottom: 10px;
  background-color: transparent; background-image: linear-gradient(#0C831F, #0C831F); }
.stp b { display: block; font-size: 15px; color: #1C1C1C; }
.stp small { display: block; font-size: 12.5px; color: #5F6368; margin-top: 3px; line-height: 1.4; }
.hv-cta { margin-top: 26px; border-radius: 22px; padding: 22px; color: #fff; background-color: transparent; background-image: linear-gradient(#0A5C16, #0A5C16); }
.hv-cta b { display: block; font-size: 21px; line-height: 1.2; margin-bottom: 6px; }
.hv-cta span { display: block; font-size: 13.5px; opacity: .92; margin-bottom: 14px; }
@media (min-width: 900px) {
  .hv-in { padding: 0 20px; }
  .hv-top { padding: 22px 0 26px; }
  .hv-h1 { font-size: 34px; }
  .hv-tamil { font-size: 17px; }
  .hv-search { max-width: 640px; }
  .sw { margin: 0; padding: 2px 0 8px; scroll-padding-left: 0; }
  .ban { width: 520px; height: 220px; }
  .ban-in { max-width: 320px; padding: 28px; } .ban b { font-size: 26px; }
  .pc { width: 280px; height: 400px; }
  .sc { width: 340px; }
  .sw-wrap.can .sw-btn { display: flex; }
  .hv-t .hint { display: none; }
}
@media (prefers-reduced-motion: reduce) { .sw { scroll-behavior: auto; } }
/* Deltawedds premium pink + emerald visual refresh */
.hv { background: linear-gradient(180deg,#fff5f9 0%,#fff 48%,#f5fbf7 100%); }
.hv-top { background: linear-gradient(135deg,#fff0f6 0%,#ffe0ed 52%,#f7fff9 100%); border-bottom:1px solid rgba(212,20,104,.12); }
.hv-logo { color:#075B3B; }
.hv-auth { color:#fff; background:linear-gradient(135deg,#ef3b89,#c20c61); box-shadow:0 8px 20px rgba(194,12,97,.18); }
.hv-h1 { color:#123c2b; }
.hv-tamil { color:#9b2457; }
.hv-search { border:1px solid rgba(212,20,104,.16); box-shadow:0 12px 30px rgba(110,39,74,.10); }
.hv-search button,.hv-seg button.on { background:linear-gradient(135deg,#ef3b89,#c20c61); color:#fff; }
.hv-seg { border:1px solid rgba(212,20,104,.16); background:rgba(255,255,255,.82); }
.hv-sec { margin-top:22px; }
.hv-t { color:#153d2d; }
.ban,.chip,.nc,.ft,.sc,.stp { box-shadow:0 8px 22px rgba(28,52,39,.07); border-color:rgba(212,20,104,.12); }
.ban.g1 { background-image:linear-gradient(110deg,rgba(7,91,59,.95),rgba(7,91,59,.65)); }
.ban.g2 { background-image:linear-gradient(110deg,#fff6df,#ffe8f1); }
.ban.g3 { background-image:linear-gradient(110deg,#fce7f1,#fff); }
.pc { box-shadow:0 14px 28px rgba(35,48,39,.16); }
.pc-act .s { background:linear-gradient(135deg,#ef3b89,#c20c61); }
.pc-act .h { color:#c20c61; }
.tag.p { background-image:linear-gradient(135deg,#f7d98a,#e8b94d); }
.hv-cta { background:linear-gradient(120deg,#064b32,#08734a); border:1px solid rgba(222,185,94,.65); box-shadow:0 14px 28px rgba(7,91,59,.18); }
.rec-pc { outline:1px solid rgba(212,20,104,.12); }
@media (max-width:600px) {
 .hv-in { padding-left:14px; padding-right:14px; }
 .hv-top { padding-top:18px; }
 .hv-logo { font-size:22px; }
 .hv-h1 { font-size:25px; line-height:1.18; }
 .hv-search { border-radius:18px; }
 .hv-sec { margin-top:18px; }
 .pc { width:230px; height:330px; }
 .hv-cta { border-radius:18px; padding:18px; }
}
/* Deltawedds V5: romantic editorial glass layout */
.hv { background:linear-gradient(180deg,#fff8fb 0%,#fff 42%,#fff8f3 100%); color:#18392d; }
.hv-top { position:relative; isolation:isolate; overflow:hidden; padding:18px 0 28px; border-radius:0 0 30px 30px;
 background:linear-gradient(90deg,rgba(255,247,251,.97) 0%,rgba(255,247,251,.88) 42%,rgba(255,247,251,.12) 100%),url('/deltawedds-hero.webp') center 38%/cover no-repeat;
 border:1px solid rgba(255,255,255,.8); box-shadow:0 14px 38px rgba(110,49,76,.10); }
.hv-top:after { content:""; position:absolute; inset:0; z-index:-1; background:linear-gradient(180deg,rgba(255,255,255,.05),rgba(255,238,246,.30)); }
.hv-row { min-height:54px; }
.hv-logo { color:#075b3b; font-family:Georgia,serif; font-size:27px; letter-spacing:-.7px; }
.hv-auth { background:linear-gradient(135deg,#e91e78,#b70b59); color:#fff; box-shadow:0 8px 24px rgba(183,11,89,.22); }
.hv-h1 { max-width:590px; margin-top:26px; color:#123e2d; font-family:Georgia,serif; font-size:clamp(28px,4vw,48px); line-height:1.08; letter-spacing:-.8px; }
.hv-tamil { max-width:540px; color:#9d245d; font-size:15px; }
.hv-search { max-width:780px; min-height:60px; margin-top:22px; padding:7px 8px 7px 18px; border:1px solid rgba(193,35,105,.16); border-radius:18px; background:rgba(255,255,255,.88); backdrop-filter:blur(18px); box-shadow:0 12px 34px rgba(60,38,47,.12); }
.hv-search input { color:#24382f; }
.hv-search button,.hv-seg button.on { background:linear-gradient(135deg,#e91e78,#b70b59); color:#fff; border-radius:13px; }
.hv-seg { width:min(420px,100%); border:1px solid rgba(193,35,105,.13); border-radius:15px; background:rgba(255,255,255,.82); backdrop-filter:blur(12px); }
.hv-sec { margin-top:26px; }
.hv-t { color:#174633; font-family:Georgia,serif; letter-spacing:-.25px; }
.nx { padding:20px; border:1px solid rgba(15,105,68,.12); border-radius:24px; background:linear-gradient(135deg,#f2fbf5,#fff 65%,#fff5f9); box-shadow:0 12px 32px rgba(29,83,57,.07); }
.nx-h h2 { color:#174633; font-family:Georgia,serif; }
.nx-h a { color:#bd1765; }
.nc { min-width:104px; min-height:108px; border:1px solid rgba(20,111,72,.13); border-radius:17px; background:rgba(255,255,255,.88); color:#234536; box-shadow:0 8px 20px rgba(26,73,49,.07); }
.nc i { background:linear-gradient(135deg,#fbe0ec,#e4f5e9); color:#087047; box-shadow:none; }
.st { color:#294638; }
.st i { border-color:#d8e9d9; box-shadow:0 5px 15px rgba(22,83,52,.10); }
.pc { border:1px solid rgba(190,35,105,.16); border-radius:22px; box-shadow:0 14px 32px rgba(54,42,48,.15); overflow:hidden; }
.pc-in { background:linear-gradient(180deg,rgba(255,255,255,.96),#fff); }
.pc-act .s { background:linear-gradient(135deg,#e91e78,#b70b59); }
.tag { border:1px solid rgba(255,255,255,.75); box-shadow:0 4px 12px rgba(0,0,0,.10); }
.ft,.sc,.stp { border:1px solid rgba(18,105,67,.12); border-radius:19px; background:rgba(255,255,255,.92); box-shadow:0 8px 22px rgba(24,72,48,.07); }
.hv-cta { background:linear-gradient(110deg,#06452f,#08774a 65%,#0b593b); border:1px solid #d6b45f; box-shadow:0 16px 34px rgba(6,78,49,.20); }
@media (min-width:900px) { .hv-top { min-height:360px; padding:22px 0 34px; } .hv-h1 { margin-top:34px; } .hv-search { margin-top:25px; } .hv-sec { margin-top:30px; } }
@media (max-width:600px) {
 .hv-top { padding:13px 0 22px; border-radius:0 0 24px 24px; background-position:58% center; }
 .hv-top:after { background:linear-gradient(90deg,rgba(255,247,251,.94),rgba(255,247,251,.68)); }
 .hv-logo { font-size:21px; } .hv-h1 { margin-top:20px; max-width:310px; font-size:29px; }
 .hv-tamil { max-width:320px; font-size:13px; } .hv-search { min-height:52px; margin-top:16px; padding-left:12px; }
 .hv-search button { padding:0 14px; } .hv-sec { margin-top:20px; }
 .nx { padding:14px 12px; border-radius:20px; } .nc { min-width:92px; min-height:96px; }
 .pc { width:246px; height:355px; border-radius:19px; } .hv-cta { margin-bottom:22px; }
}
@media (prefers-reduced-motion: reduce) { .hv * { scroll-behavior:auto!important; animation:none!important; transition:none!important; } }

/* V6 readability fixes: profile information must sit on a readable light panel. */
.hv .pc::before { background: none !important; }
.hv .pc-ph { inset: 0 0 116px 0 !important; }
.hv .pc-in {
  position: absolute !important;
  left: 0 !important; right: 0 !important; bottom: 0 !important;
  min-height: 116px;
  padding: 13px 14px 12px !important;
  color: #18392d !important;
  background: linear-gradient(180deg, #ffffff 0%, #fffafd 100%) !important;
  border-top: 1px solid rgba(20, 80, 54, .10);
  pointer-events: none;
}
.hv .pc-in b { color: #173d2d !important; font-size: 17px; line-height: 1.25; }
.hv .pc-in small { color: #5d6d64 !important; opacity: 1 !important; font-size: 12px; line-height: 1.35; }
.hv .pc-act { pointer-events: auto; }
.hv .pc-act .s { color: #fff !important; }
.hv .pc-act .h { color: #087047 !important; }
.hv .ban.g2 { color: #174633 !important; background-image: linear-gradient(110deg,#fff5d9 0%,#ffe8f1 100%) !important; }
.hv .ban.g2 b, .hv .ban.g2 span:not(.btn) { color: #174633 !important; }
.hv .ban.g2 span:not(.btn) { opacity: 1 !important; }
.hv .ban.g2 .big { color: #9a7424 !important; background-image: linear-gradient(rgba(255,255,255,.55),rgba(255,255,255,.55)) !important; }
.hv .nx { background: linear-gradient(135deg,#f1fbf5 0%,#ffffff 62%,#fff4f8 100%) !important; }
.hv .nx-h h2 { color: #174633 !important; }
.hv .nx-h a { color: #bd1765 !important; }
.hv .nc { color: #234536 !important; background: rgba(255,255,255,.94) !important; border-color: rgba(20,111,72,.13) !important; box-shadow: 0 6px 18px rgba(26,73,49,.07) !important; }
.hv .nc small { color: #648575 !important; }
@media (max-width:600px) {
  .hv .pc { width: 246px; height: 355px; }
  .hv .pc-ph { inset-bottom: 116px !important; }
  .hv .pc-in { min-height: 116px; }
}

`;

const Ic = ({ d, s = 22, w = 1.9 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);
const P_CHK = <path d="M5 12l4 4 10-10" />;
const P_HEART = <path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z" />;
const P_SHIELD = <><path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z" /><path d="M9 12l2 2 4-4" /></>;
const P_LOCK = <><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 018 0v3" /></>;
const P_WHEEL = <><circle cx="12" cy="12" r="9" /><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4" /></>;
const P_PIN = <><path d="M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" /></>;
const P_CHAT = <path d="M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12z" />;
const P_STAR = <path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z" />;
const P_PHONE = <><rect x="7" y="3" width="10" height="18" rx="2" /><path d="M11 18h2" /></>;
const P_SEARCH = <><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></>;
const P_MARK = <path d="M6 4h12v17l-6-4-6 4z" />;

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

/* ---------- swipe row (scroll-snap; arrows on desktop) ---------- */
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
          {to ? <Link to={to}>See all</Link> : null}
          <span className="hint">Swipe →</span>
        </span>
      </h2>
      {children}
    </section>
  );
}

/* ---------------- HEADER + SEARCH ---------------- */
export function PremiumHeader({ currentUser, settings, heroSearch, setHeroSearch, onSearch }) {
  const set = (patch) => setHeroSearch({ ...heroSearch, ...patch });
  const tamil = settings.home_show_tamil !== "false" ? settings.home_tamil_subtitle : "";
  return (
    <header className="hv-top">
      <style>{CSS}</style>
      <div className="hv-in">
        <div className="hv-row">
          <span className="hv-logo">Deltawedds <small style={{display:"block",fontSize:12,fontWeight:600,letterSpacing:0}}>Matrimony</small></span>
          {currentUser ? (
            <Link to="/dashboard" className="hv-auth">My dashboard</Link>
          ) : (
            <Link to="/login" className="hv-auth">Login</Link>
          )}
        </div>
        <h1 className="hv-h1">{settings.home_title || "Find Your Perfect Life Partner"}</h1>
        {tamil ? <p className="hv-tamil">{tamil}</p> : null}
        <form className="hv-search" onSubmit={onSearch}>
          <Ic d={P_SEARCH} s={20} w={2.2} />
          <input
            type="text"
            aria-label="Search by city"
            placeholder="Search by city, e.g. Chennai"
            value={heroSearch.location}
            onChange={(e) => set({ location: e.target.value })}
          />
          <button type="submit">Search</button>
        </form>
        <div className="hv-seg" role="group" aria-label="Looking for">
          <button type="button" className={heroSearch.lookingFor === "female" ? "on" : ""} onClick={() => set({ lookingFor: "female" })}>Bride</button>
          <button type="button" className={heroSearch.lookingFor === "male" ? "on" : ""} onClick={() => set({ lookingFor: "male" })}>Groom</button>
        </div>
      </div>
    </header>
  );
}

/* ---------------- BANNERS + CHIPS ---------------- */
export function PremiumBanners({ isLoggedIn, heroImage, gender }) {
  return (
    <div className="hv-in">
      <section className="hv-sec" style={{ marginTop: 18 }}>
        <Swipe>
          <Link to={isLoggedIn ? "/profile" : "/register"} className="ban g1" style={{ backgroundImage: heroImage ? `url(${heroImage})` : "none" }}>
            <div className="ban-in">
              <b>{isLoggedIn ? "Complete your profile" : "Free to join. Start in 2 minutes"}</b>
              <span>{isLoggedIn ? "A full profile gets better matches" : "Create your profile and see matches today"}</span>
              <span className="btn y" style={{ margin: 0 }}>{isLoggedIn ? "Open profile" : "Create profile"}</span>
            </div>
          </Link>
          <Link to={isLoggedIn ? "/profile" : "/register"} className="ban g2">
            <div className="ban-in">
              <b>Know your 10 Porutham</b>
              <span>Jathagam match shown on every profile</span>
              <span className="btn y" style={{ margin: 0 }}>Add horoscope</span>
            </div>
            <div className="big"><Ic d={P_WHEEL} s={56} w={1.6} /></div>
          </Link>
          <Link to="/subscription" className="ban g3">
            <div className="ban-in">
              <b>Go Premium</b>
              <span>See contact details and horoscope of profiles you like</span>
              <span className="btn gr" style={{ margin: 0 }}>View plans</span>
            </div>
            <div className="big" style={{ color: "#2b2100", backgroundImage: "linear-gradient(rgba(255,255,255,.35), rgba(255,255,255,.35))" }}><Ic d={P_STAR} s={56} w={1.6} /></div>
          </Link>
        </Swipe>
      </section>
      <section className="hv-sec" style={{ marginTop: 6 }}>
        <Swipe>
          <Link to={searchUrl(gender)} className="chip">All profiles</Link>
          <Link to={searchUrl(gender, { age_min: "21", age_max: "25" })} className="chip">Age 21-25</Link>
          <Link to={searchUrl(gender, { age_min: "26", age_max: "30" })} className="chip">Age 26-30</Link>
          <Link to={searchUrl(gender, { age_min: "31", age_max: "35" })} className="chip">Age 31-35</Link>
          <Link to={searchUrl(gender, { age_min: "36", age_max: "45" })} className="chip">Age 36-45</Link>
        </Swipe>
      </section>
    </div>
  );
}

/* ---------------- BROWSE (community, city): dark glow panel ---------------- */
export function PremiumBrowse({ communities, settings, gender }) {
  const cities = (settings.home_cities || "").split(",").map((c) => c.trim()).filter(Boolean);
  const cityList = cities.length > 0 ? cities.slice(0, 14) : DEFAULT_CITIES;
  const comms = (communities || []).slice(0, 16);
  return (
    <div className="hv-in">
      <section className="hv-sec">
        <div className="nx">
          {comms.length > 0 && (
            <>
              <div className="nx-h">
                <h2>Browse by community</h2>
                <Link to={searchUrl(gender)}>See all</Link>
              </div>
              <Swipe>
                {comms.map((c) => (
                  <Link key={c.slug} className="nc" to={searchUrl(gender, { community: c.slug })}>
                    <i>{(c.name || "?").trim().charAt(0).toUpperCase()}</i>
                    {c.name}
                    <small>View profiles</small>
                  </Link>
                ))}
              </Swipe>
            </>
          )}
          <div className="nx-h" style={{ marginTop: comms.length > 0 ? 6 : 0 }}>
            <h2>Browse by city</h2>
            <Link to={searchUrl(gender)}>See all</Link>
          </div>
          <Swipe>
            {cityList.map((c) => (
              <Link key={c} className="nc" to={searchUrl(gender, { location: c })}>
                <i><Ic d={P_PIN} s={20} w={2.2} /></i>
                {c}
                <small>View profiles</small>
              </Link>
            ))}
          </Swipe>
        </div>
      </section>
    </div>
  );
}

/* ---------------- NEW TODAY (circles) ---------------- */
export function PremiumNewToday({ profiles }) {
  const list = (profiles || []).filter((p) => p && p.id && !p.hidden_by_owner).slice(0, 12);
  if (list.length === 0) return null;
  return (
    <div className="hv-in">
      <Section title="Featured members">
        <Swipe>
          {list.map((p) => (
            <Link key={p.id} className="st" to={`/profile/${p.id}`}>
              <i>
                <span>
                  <em style={{ backgroundImage: `url(${photoOf(p)})`, filter: isBlur(p) ? "blur(6px)" : "none" }} />
                </span>
              </i>
              {firstName(p.name)}
            </Link>
          ))}
        </Swipe>
      </Section>
    </div>
  );
}

/* ---------------- PERSONALIZED RECOMMENDATIONS ---------------- */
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
              <div className="pc rec-pc" key={p.id}>
                <div className="pc-ph">
                  <em style={{ backgroundImage: `url(${photoOf(p)})`, filter: isBlur(p) ? "blur(14px)" : "none", transform: isBlur(p) ? "scale(1.1)" : "none" }} />
                </div>
                <Link to={`/profile/${p.id}`} className="pc-link" aria-label={`Open ${firstName(p.name)}'s profile`} />
                <span className="tag"><Ic d={P_STAR} s={12} />Recommended</span>
                {score !== null && <span className="tag p">{score}% match</span>}
                <div className="pc-in">
                  <b>{firstName(p.name)}{p.age ? `, ${p.age}` : ""}</b>
                  <small>{[p.location, p.occupation || p.education].filter(Boolean).join(" · ")}</small>
                  <div className="pc-act"><Link to={`/profile/${p.id}`} className="s">View recommendation</Link></div>
                </div>
              </div>
            );
          })}
        </Swipe>
      </Section>
    </div>
  );
}

/* ---------------- MATCHES FOR YOU (big cards) ---------------- */
export function PremiumMatches({ profiles, onLike, busy, isLoggedIn, gender }) {
  const list = (profiles || []).filter((p) => p && p.id && !p.hidden_by_owner).slice(0, 12);
  if (list.length === 0) return null;
  return (
    <div className="hv-in">
      <Section title="Matching Profiles" to={searchUrl(gender)}>
        <Swipe>
          {list.map((p) => {
            const score = p.match_score ? Math.round(p.match_score) : 0;
            return (
              <div className="pc" key={p.id}>
                <div className="pc-ph">
                  <em style={{ backgroundImage: `url(${photoOf(p)})`, filter: isBlur(p) ? "blur(14px)" : "none", transform: isBlur(p) ? "scale(1.1)" : "none" }} />
                </div>
                <Link to={`/profile/${p.id}`} className="pc-link" aria-label={`Open ${firstName(p.name)}'s profile`} />
                {p.is_verified ? (
                  <span className="tag"><Ic d={P_CHK} s={12} w={3} />Verified</span>
                ) : (
                  <span className="tag">New</span>
                )}
                {score > 0 && <span className="tag p">Match {score}%</span>}
                <div className="pc-in">
                  <b>{firstName(p.name)}{p.age ? `, ${p.age}` : ""}</b>
                  <small>{[p.location, p.occupation || p.education].filter(Boolean).join(" · ")}</small>
                  <div className="pc-act">
                    <button type="button" className="s" disabled={busy} onClick={() => onLike(p)}>
                      <Ic d={P_HEART} s={17} w={2.2} />{isLoggedIn ? "Send interest" : "Login to connect"}
                    </button>
                    <Link to={`/profile/${p.id}`} className="h" aria-label="View profile"><Ic d={P_MARK} s={20} w={2} /></Link>
                  </div>
                </div>
              </div>
            );
          })}
        </Swipe>
      </Section>
    </div>
  );
}

/* ---------------- WHY / STORIES / STEPS ---------------- */
const WHY = [
  { t: "Verified profiles", d: "Checked by our team", p: P_SHIELD },
  { t: "Privacy first", d: "You choose who sees what", p: P_LOCK },
  { t: "10 Porutham", d: "Jathagam match on every profile", p: P_WHEEL },
  { t: "Chat safely", d: "Talk after both agree", p: P_CHAT },
  { t: "Mobile friendly", d: "Find your match anywhere", p: P_PHONE },
];

export function PremiumWhy() {
  return (
    <div className="hv-in">
      <Section title="Why Deltawedds">
        <Swipe>
          {WHY.map((f) => (
            <div className="ft" key={f.t}>
              <i><Ic d={f.p} /></i>
              <b>{f.t}</b>
              <small>{f.d}</small>
            </div>
          ))}
        </Swipe>
      </Section>
    </div>
  );
}

export function PremiumStories({ stories }) {
  const list = (stories || []).slice(0, 8);
  if (list.length === 0) return null;
  return (
    <div className="hv-in">
      <Section title="Success stories" to="/success-stories">
        <Swipe>
          {list.map((s, i) => {
            const text = s.story ? (s.story.length > 80 ? s.story.substring(0, 80) + "..." : s.story) : "Found their perfect match!";
            return (
              <Link className="sc" key={s.id || i} to="/success-stories">
                <i style={{ backgroundImage: `url(${s.photo_url || initialsAvatar(s.couple_names || "Happy Couple")})` }} />
                <div>
                  <b>{s.couple_names || "Happy Couple"}</b>
                  <small>{text}</small>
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
  { t: "Register free", d: "Create your profile in 2 minutes" },
  { t: "Complete profile", d: "Add photos and details for better matches" },
  { t: "Send interest", d: "Connect with profiles you like" },
  { t: "Get married", d: "Meet the families, find your life partner" },
];

export function PremiumSteps() {
  return (
    <div className="hv-in">
      <Section title="How it works">
        <Swipe>
          {STEPS.map((s, i) => (
            <div className="stp" key={s.t}>
              <i>{i + 1}</i>
              <b>{s.t}</b>
              <small>{s.d}</small>
            </div>
          ))}
        </Swipe>
      </Section>
    </div>
  );
}

export function PremiumCta({ isLoggedIn }) {
  return (
    <div className="hv-in" style={{ paddingBottom: 30 }}>
      <div className="hv-cta">
        <b>Your jodi is waiting</b>
        <span>Free to join. Simple. Secure. Trusted.</span>
        <Link to={isLoggedIn ? "/search" : "/register"} className="btn y">{isLoggedIn ? "Browse profiles" : "Create your profile"}</Link>
      </div>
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
