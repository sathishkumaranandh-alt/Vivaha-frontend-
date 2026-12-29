import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiFetch } from "../utils/api";
import supabase from "../supabaseClient";
import { useCommunities } from "../utils/communities";
import { CITIES } from "../utils/cities";

/* ============================================================
   🆘 உதவி / Help — made for PARENTS, elders, first-time members and people who cannot read well.
   1) Parent finder: one simple question per screen, big buttons → opens the search with the answers.
   2) Site guide: step-by-step cards with a 🔊 "read aloud" button (Tamil / English).
   3) Ask by voice: press the mic, speak Tamil, the assistant answers (and reads it aloud).
   Text size A / A+ / A++ is remembered on the phone.
   ============================================================ */
const G = "#0A6B34", CREAM = "#FBF9F4", LINE = "#EAE7DF", INK = "#161816";

const T = {
  ta: {
    title: "உதவி", sub: "பெற்றோர் மற்றும் முதல்முறை வருபவர்களுக்கு எளிய வழிகாட்டி",
    tabFind: "👨‍👩‍👧 வரன் தேட", tabGuide: "📖 எப்படி பயன்படுத்துவது", tabAsk: "🎤 பேசி கேளுங்கள்",
    q1: "யாருக்காக வரன் பார்க்கிறீர்கள்?", son: "என் மகனுக்கு", daughter: "என் மகளுக்கு", sonHint: "மணமகள் தேடுகிறேன்", daughterHint: "மணமகன் தேடுகிறேன்",
    q2: "வரனின் வயது எவ்வளவு இருக்கலாம்?", anyAge: "எதுவாக இருந்தாலும் சரி",
    q3: "எந்த ஊர்?", anyCity: "எந்த ஊரும் சரி", cityPick: "ஊரைத் தேர்ந்தெடுக்கவும்",
    q4: "எந்த சமுதாயம்?", anyCom: "எந்த சமுதாயமும் சரி", comPick: "சமுதாயத்தைத் தேர்ந்தெடுக்கவும்",
    done: "இவற்றை வைத்து தேடலாமா?", go: "வரன்களைப் பார்க்க", again: "மறுபடி முதலில் இருந்து", back: "← பின்னால்", next: "அடுத்து →",
    forWho: "யாருக்கு", looking: "தேடுவது", age: "வயது", city: "ஊர்", com: "சமுதாயம்", bride: "மணமகள்", groom: "மணமகன்", any: "எதுவும்",
    read: "🔊 படித்துக் காட்டு", stop: "⏹ நிறுத்து", size: "எழுத்து அளவு",
    askHint: "மைக்கை அழுத்தி தமிழில் பேசுங்கள். உதாரணம்: “சென்னையில் 25 வயது மணமகள் வேண்டும்”",
    mic: "🎤 பேசுங்கள்", listening: "கேட்கிறேன்… பேசுங்கள்", typeHere: "அல்லது இங்கே எழுதுங்கள்", send: "அனுப்பு",
    thinking: "யோசிக்கிறேன்…", needLogin: "இதைப் பயன்படுத்த முதலில் உள்நுழையுங்கள்.", login: "உள்நுழைய", register: "புதிதாகப் பதிவு செய்ய",
    noMic: "இந்த browser-ல் குரல் வசதி இல்லை. Chrome பயன்படுத்துங்கள் அல்லது எழுதுங்கள்.", seeProfile: "பார்க்க →",
    errGeneric: "மன்னிக்கவும், இப்போது பதில் சொல்ல முடியவில்லை. கொஞ்சம் கழித்து முயற்சிக்கவும்.",
    errOff: "AI உதவி இந்த தளத்தில் இன்னும் இயக்கப்படவில்லை.", errLimit: "இன்றைய அளவு முடிந்தது. நாளை மீண்டும் கேளுங்கள்.",
    voiceNote: "தமிழ் குரல் கேட்கவில்லை என்றால் phone Settings-ல் “Google Text-to-speech” + Tamil voice install செய்யுங்கள்.",
    needHelp: "இன்னும் உதவி வேண்டுமா? எங்களை அழையுங்கள் அல்லது ஏஜென்டைத் தொடர்பு கொள்ளுங்கள்.",
  },
  en: {
    title: "Help", sub: "A simple guide for parents and first-time members",
    tabFind: "👨‍👩‍👧 Find a match", tabGuide: "📖 How to use", tabAsk: "🎤 Ask by voice",
    q1: "Who are you looking for?", son: "For my son", daughter: "For my daughter", sonHint: "Looking for a bride", daughterHint: "Looking for a groom",
    q2: "What age should the match be?", anyAge: "Any age is fine",
    q3: "Which place?", anyCity: "Any place is fine", cityPick: "Choose a place",
    q4: "Which community?", anyCom: "Any community is fine", comPick: "Choose a community",
    done: "Shall we search with these?", go: "Show matches", again: "Start again", back: "← Back", next: "Next →",
    forWho: "For", looking: "Looking for", age: "Age", city: "Place", com: "Community", bride: "Bride", groom: "Groom", any: "Any",
    read: "🔊 Read aloud", stop: "⏹ Stop", size: "Text size",
    askHint: "Press the mic and speak. Example: “Bride aged 25 in Chennai”",
    mic: "🎤 Speak", listening: "Listening… please speak", typeHere: "or type here", send: "Send",
    thinking: "Thinking…", needLogin: "Please log in first to use this.", login: "Log in", register: "New? Register",
    noMic: "Voice is not supported in this browser. Use Chrome, or type.", seeProfile: "View →",
    errGeneric: "Sorry, could not answer right now. Please try again later.",
    errOff: "The AI helper is not switched on for this site yet.", errLimit: "Today's limit is over. Please ask again tomorrow.",
    voiceNote: "If you cannot hear Tamil, install “Google Text-to-speech” and the Tamil voice in your phone settings.",
    needHelp: "Need more help? Call us or contact an agent.",
  },
};

const GUIDE = [
  { id: "register", icon: "📝", ta: ["பதிவு செய்வது", ["முகப்புப் பக்கத்தில் “Register” அழுத்துங்கள்.", "பெயர், பிறந்த தேதி, மொபைல் எண் கொடுங்கள்.", "மகன்/மகளுக்காகப் பதிவு செய்தால், “Profile for” என்பதில் அதைத் தேர்ந்தெடுங்கள்.", "மின்னஞ்சலில் வந்த இணைப்பை அழுத்தி உறுதி செய்யுங்கள்."]], en: ["How to register", ["Press “Register” on the home screen.", "Enter name, date of birth and mobile number.", "If it is for your son/daughter, choose that in “Profile for”.", "Open the link sent to your email to confirm."]] },
  { id: "profile", icon: "🖼️", ta: ["படம் மற்றும் விவரங்கள் சேர்ப்பது", ["மேலே உள்ள “Profile” அழுத்துங்கள்.", "தெளிவான முகப் படம் சேர்ப்பது நல்லது. படம் இருந்தால் 5 மடங்கு அதிகம் பேர் பார்ப்பார்கள்.", "படிப்பு, வேலை, ஊர், ஜாதகம் விவரங்களை நிரப்புங்கள்.", "“Save” அழுத்த மறக்காதீர்கள்."]], en: ["Add photo and details", ["Press “Profile” at the top.", "Add a clear face photo — profiles with photos get far more views.", "Fill in education, job, place and horoscope.", "Do not forget to press “Save”."]] },
  { id: "search", icon: "🔍", ta: ["வரன் தேடுவது", ["கீழே உள்ள “Search” அழுத்துங்கள்.", "வயது, ஊர், சமுதாயம் தேர்ந்தெடுங்கள்.", "“Search” பட்டனை அழுத்துங்கள்.", "பிடித்த வரனின் படத்தை அழுத்தி முழு விவரம் பாருங்கள்."]], en: ["How to search", ["Press “Search” at the bottom.", "Choose age, place and community.", "Press the “Search” button.", "Tap a profile photo to see full details."]] },
  { id: "interest", icon: "💌", ta: ["விருப்பம் அனுப்புவது", ["பிடித்த வரனின் விவரத்தில் “Send Interest” அழுத்துங்கள்.", "அவர்கள் ஏற்றுக்கொண்டால் உங்களுக்கு அறிவிப்பு வரும்.", "“Interests” பக்கத்தில் வந்த, அனுப்பிய அனைத்தையும் பார்க்கலாம்.", "ஏற்றுக்கொண்ட பிறகு மட்டுமே பேச முடியும்."]], en: ["Send an interest", ["On a profile you like, press “Send Interest”.", "You get a notification when they accept.", "See everything received and sent on the “Interests” page.", "You can chat only after they accept."]] },
  { id: "chat", icon: "💬", ta: ["பேசுவது (Chat)", ["விருப்பம் ஏற்கப்பட்ட பிறகு “Messages” திறக்கும்.", "முதலில் அன்புடன் வணக்கம் சொல்லுங்கள்.", "ஃபோன் எண், பணம், OTP முதலில் கேட்காதீர்கள் – கொடுக்கவும் வேண்டாம்.", "தவறான செய்தி வந்தால் “Report” அழுத்துங்கள்."]], en: ["Chatting", ["After an interest is accepted, “Messages” opens.", "Start with a warm greeting.", "Do not ask for or give phone, money or OTP early.", "If a message looks wrong, press “Report”."]] },
  { id: "porutham", icon: "🔯", ta: ["ஜாதகப் பொருத்தம்", ["உங்கள் ராசி, நட்சத்திரம் profile-ல் சேர்த்திருங்கள்.", "வரன் விவரத்தில் “Porutham” பகுதியைப் பாருங்கள்.", "எத்தனை பொருத்தம் உள்ளது என்று காட்டும்.", "இறுதி முடிவுக்கு உங்கள் ஜோதிடரிடம் கேளுங்கள்."]], en: ["Horoscope match", ["Add your rasi and nakshatra in your profile.", "See the “Porutham” section on a profile.", "It shows how many poruthams match.", "For the final decision, ask your astrologer."]] },
  { id: "plans", icon: "💎", ta: ["பிளான் (கட்டணம்)", ["இலவசமாகவும் பயன்படுத்தலாம்.", "“Plans” பக்கத்தில் விலைகளைப் பாருங்கள்.", "பணம் செலுத்துவது Cashfree மூலம் பாதுகாப்பானது.", "பணம் செலுத்தும் முன் என்ன கிடைக்கும் என்று படியுங்கள்."]], en: ["Plans and payment", ["You can use the site free.", "See prices on the “Plans” page.", "Payment goes through Cashfree and is secure.", "Read what you get before paying."]] },
  { id: "safety", icon: "🛡️", ta: ["பாதுகாப்பு", ["OTP, வங்கி விவரம், UPI எண் யாருக்கும் கொடுக்காதீர்கள்.", "நேரில் சந்திப்பதற்கு முன் குடும்பத்துடன் ஆலோசியுங்கள்.", "முதல் சந்திப்பு பொது இடத்தில் வையுங்கள்.", "சந்தேகம் வந்தால் “Report” அழுத்துங்கள்."]], en: ["Safety", ["Never give OTP, bank or UPI details to anyone.", "Talk to your family before meeting.", "Meet first in a public place.", "If in doubt, press “Report”."]] },
  { id: "agent", icon: "🤝", ta: ["ஏஜென்ட் (Agent) என்றால்?", ["சில வரன்களை நம்பகமான ஏஜென்ட் நிர்வகிப்பார்.", "அந்த வரனில் “🤝 Agent” என்று தெரியும்.", "ஏஜென்டின் பெயர், ஊர், சரிபார்ப்பு ✓ காட்டப்படும்.", "அவர்கள் குடும்பத்தின் சம்மதத்துடன் மட்டுமே உங்களிடம் பேசுவார்கள்."]], en: ["What is an Agent?", ["A trusted agent manages some profiles for families.", "Those profiles show “🤝 Agent”.", "The agent's name, place and ✓ verification are shown.", "They speak to you only with the family's consent."]] },
];

const AGES = [[18, 24], [24, 28], [28, 32], [32, 36], [36, 42], [42, 60]];

function speak(text, lang) {
  try {
    if (!window.speechSynthesis || !text) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(String(text).slice(0, 900));
    u.lang = lang === "ta" ? "ta-IN" : "en-IN";
    u.rate = 0.9;
    window.speechSynthesis.speak(u);
  } catch (e) { /* ignore */ }
}
function stopSpeak() { try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { /* ignore */ } }

export default function Help() {
  const navigate = useNavigate();
  const { communities } = useCommunities();
  const [lang, setLang] = useState(() => { try { return localStorage.getItem("help_lang") || "ta"; } catch (e) { return "ta"; } });
  const [scale, setScale] = useState(() => { try { return Number(localStorage.getItem("help_scale")) || 1.15; } catch (e) { return 1.15; } });
  const [tab, setTab] = useState("find");
  const t = T[lang];
  const fs = (n) => Math.round(n * scale);

  const chooseLang = (l) => { setLang(l); try { localStorage.setItem("help_lang", l); } catch (e) { /* ignore */ } };
  const chooseScale = (s) => { setScale(s); try { localStorage.setItem("help_scale", String(s)); } catch (e) { /* ignore */ } };
  useEffect(() => () => stopSpeak(), []);

  /* ----- parent finder ----- */
  const [step, setStep] = useState(1);
  const [ans, setAns] = useState({ forWho: "", age: null, city: "", community: "" });
  const reset = () => { setStep(1); setAns({ forWho: "", age: null, city: "", community: "" }); };
  const lookingGender = ans.forWho === "son" ? "female" : "male";
  const runSearch = async () => {
    const q = new URLSearchParams();
    q.set("gender", lookingGender);
    if (ans.age) { q.set("age_min", String(ans.age[0])); q.set("age_max", String(ans.age[1])); }
    if (ans.city) q.set("location", ans.city);
    if (ans.community) q.set("community", ans.community); else q.set("allCommunities", "true");
    const path = `/search?${q.toString()}`;
    let user = null;
    try { const { data } = await supabase.auth.getUser(); user = data && data.user; } catch (e) { /* ignore */ }
    if (user) { navigate(path); return; }
    navigate(`/browse?${q.toString()}`); // not logged in: blurred preview (login unlocks everything)
  };
  const comName = (slug) => { const c = (communities || []).find((x) => x.slug === slug); return c ? c.name : slug; };

  /* ----- voice ask ----- */
  const SR = typeof window !== "undefined" ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null;
  const recRef = useRef(null);
  const [listening, setListening] = useState(false);
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [reply, setReply] = useState(null); // { text, profiles, error, login }

  const ask = async (text) => {
    const q = String(text || "").trim();
    if (!q) return;
    setBusy(true); setReply(null); stopSpeak();
    try {
      const r = await apiFetch("/assistant/chat", { method: "POST", body: JSON.stringify({ mode: "parent", messages: [{ role: "user", content: q }] }) });
      const d = await r.json().catch(() => ({}));
      if (r.status === 401) setReply({ login: true });
      else if (!r.ok) setReply({ error: d.error === "ai_unavailable" || d.error === "ai_off" ? t.errOff : d.error === "limit" ? t.errLimit : t.errGeneric });
      else { setReply({ text: d.reply || "", profiles: d.profiles || [] }); speak(d.reply, lang); }
    } catch (e) { setReply({ login: String(e && e.message).toLowerCase().includes("auth") || false, error: t.errGeneric }); }
    setBusy(false);
  };
  const listen = () => {
    if (!SR) { setReply({ error: t.noMic }); return; }
    if (listening && recRef.current) { try { recRef.current.stop(); } catch (e) { /* ignore */ } return; }
    try {
      const rec = new SR();
      rec.lang = lang === "ta" ? "ta-IN" : "en-IN"; rec.interimResults = true; rec.continuous = false;
      let finalText = "", sent = false;
      rec.onresult = (e) => {
        let s = "", fin = false;
        for (let i = 0; i < e.results.length; i++) { s += e.results[i][0].transcript; if (e.results[i].isFinal) fin = true; }
        finalText = s; setTyped(s);
        if (fin && !sent) { sent = true; try { rec.stop(); } catch (x) { /* ignore */ } ask(s); }
      };
      rec.onerror = () => setListening(false);
      rec.onend = () => { setListening(false); if (!sent && finalText.trim()) { sent = true; ask(finalText); } };
      recRef.current = rec; setListening(true); rec.start();
    } catch (e) { setListening(false); }
  };

  /* ----- styles ----- */
  const bigBtn = (active) => ({
    width: "100%", boxSizing: "border-box", minHeight: 64, padding: "14px 16px", borderRadius: 18, cursor: "pointer", fontFamily: "inherit",
    fontSize: fs(18), fontWeight: 800, textAlign: "left", lineHeight: 1.3,
    border: `2px solid ${active ? G : LINE}`, background: active ? "#E8F5EE" : "#fff", color: INK, display: "block",
  });
  const card = { background: "#fff", border: `1px solid ${LINE}`, borderRadius: 20, padding: 16, marginBottom: 14 };
  const pill = (on) => ({ flex: 1, minHeight: 48, borderRadius: 999, border: `2px solid ${on ? G : LINE}`, background: on ? G : "#fff", color: on ? "#fff" : INK, fontWeight: 800, fontSize: fs(14), cursor: "pointer", fontFamily: "inherit", padding: "0 8px" });
  const sel = { width: "100%", boxSizing: "border-box", minHeight: 60, borderRadius: 16, border: `2px solid ${LINE}`, padding: "0 14px", fontSize: fs(18), fontFamily: "inherit", background: "#fff", color: INK };
  const nav = { display: "flex", gap: 10, marginTop: 16 };
  const navBtn = (primary) => ({ flex: 1, minHeight: 56, borderRadius: 999, border: primary ? 0 : `2px solid ${LINE}`, background: primary ? G : "#fff", color: primary ? "#fff" : INK, fontWeight: 800, fontSize: fs(16), cursor: "pointer", fontFamily: "inherit" });
  const readBtn = { minHeight: 48, borderRadius: 999, border: `2px solid ${G}`, background: "#fff", color: G, fontWeight: 800, fontSize: fs(14), padding: "0 16px", cursor: "pointer", fontFamily: "inherit" };

  const progress = (
    <div aria-hidden="true" style={{ display: "flex", gap: 6, marginBottom: 14 }}>
      {[1, 2, 3, 4, 5].map((n) => <div key={n} style={{ flex: 1, height: 6, borderRadius: 3, background: n <= step ? G : LINE }} />)}
    </div>
  );

  const findView = (
    <div style={card}>
      {progress}
      {step === 1 && (
        <>
          <h2 style={{ margin: "0 0 12px", fontSize: fs(22) }}>{t.q1}</h2>
          <div style={{ display: "grid", gap: 10 }}>
            <button type="button" style={bigBtn(ans.forWho === "son")} onClick={() => { setAns({ ...ans, forWho: "son" }); setStep(2); }}>👦 {t.son}<div style={{ fontSize: fs(13), color: "#6B7169", fontWeight: 600 }}>{t.sonHint}</div></button>
            <button type="button" style={bigBtn(ans.forWho === "daughter")} onClick={() => { setAns({ ...ans, forWho: "daughter" }); setStep(2); }}>👧 {t.daughter}<div style={{ fontSize: fs(13), color: "#6B7169", fontWeight: 600 }}>{t.daughterHint}</div></button>
          </div>
        </>
      )}
      {step === 2 && (
        <>
          <h2 style={{ margin: "0 0 12px", fontSize: fs(22) }}>{t.q2}</h2>
          <div style={{ display: "grid", gap: 10, gridTemplateColumns: "1fr 1fr" }}>
            {AGES.map((a) => (
              <button key={a.join("-")} type="button" style={{ ...bigBtn(ans.age && ans.age[0] === a[0]), textAlign: "center" }} onClick={() => { setAns({ ...ans, age: a }); setStep(3); }}>{a[0]} – {a[1]}</button>
            ))}
          </div>
          <button type="button" style={{ ...bigBtn(!ans.age), marginTop: 10 }} onClick={() => { setAns({ ...ans, age: null }); setStep(3); }}>{t.anyAge}</button>
        </>
      )}
      {step === 3 && (
        <>
          <h2 style={{ margin: "0 0 12px", fontSize: fs(22) }}>{t.q3}</h2>
          <select aria-label={t.cityPick} style={sel} value={ans.city} onChange={(e) => setAns({ ...ans, city: e.target.value })}>
            <option value="">{t.anyCity}</option>
            {CITIES.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
          </select>
          <div style={nav}><button type="button" style={navBtn(false)} onClick={() => setStep(2)}>{t.back}</button><button type="button" style={navBtn(true)} onClick={() => setStep(4)}>{t.next}</button></div>
        </>
      )}
      {step === 4 && (
        <>
          <h2 style={{ margin: "0 0 12px", fontSize: fs(22) }}>{t.q4}</h2>
          <select aria-label={t.comPick} style={sel} value={ans.community} onChange={(e) => setAns({ ...ans, community: e.target.value })}>
            <option value="">{t.anyCom}</option>
            {(communities || []).map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
          <div style={nav}><button type="button" style={navBtn(false)} onClick={() => setStep(3)}>{t.back}</button><button type="button" style={navBtn(true)} onClick={() => setStep(5)}>{t.next}</button></div>
        </>
      )}
      {step === 5 && (
        <>
          <h2 style={{ margin: "0 0 12px", fontSize: fs(22) }}>{t.done}</h2>
          <div style={{ background: CREAM, border: `1px solid ${LINE}`, borderRadius: 16, padding: 14, fontSize: fs(17), lineHeight: 1.8, fontWeight: 700 }}>
            <div>{t.forWho}: {ans.forWho === "son" ? t.son : t.daughter}</div>
            <div>{t.looking}: {lookingGender === "female" ? t.bride : t.groom}</div>
            <div>{t.age}: {ans.age ? `${ans.age[0]} – ${ans.age[1]}` : t.any}</div>
            <div>{t.city}: {ans.city || t.any}</div>
            <div>{t.com}: {ans.community ? comName(ans.community) : t.any}</div>
          </div>
          <button type="button" style={{ ...navBtn(true), width: "100%", marginTop: 14, minHeight: 64, fontSize: fs(19) }} onClick={runSearch}>🔍 {t.go}</button>
          <div style={nav}><button type="button" style={navBtn(false)} onClick={() => setStep(4)}>{t.back}</button><button type="button" style={navBtn(false)} onClick={reset}>{t.again}</button></div>
        </>
      )}
    </div>
  );

  const [openG, setOpenG] = useState("register");
  const guideView = (
    <div>
      {GUIDE.map((g) => {
        const [title, steps] = g[lang];
        const open = openG === g.id;
        return (
          <div key={g.id} style={{ ...card, padding: 0, overflow: "hidden", border: `2px solid ${open ? G : LINE}` }}>
            <button type="button" onClick={() => { setOpenG(open ? "" : g.id); stopSpeak(); }} aria-expanded={open} style={{ width: "100%", minHeight: 64, display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", border: 0, background: open ? "#E8F5EE" : "#fff", fontFamily: "inherit", cursor: "pointer", textAlign: "left" }}>
              <span style={{ fontSize: fs(28) }} aria-hidden="true">{g.icon}</span>
              <span style={{ flex: 1, fontSize: fs(18), fontWeight: 800, color: INK }}>{title}</span>
              <span aria-hidden="true" style={{ fontSize: fs(18), color: G }}>{open ? "▲" : "▼"}</span>
            </button>
            {open ? (
              <div style={{ padding: "6px 16px 16px" }}>
                <ol style={{ margin: "8px 0 14px", paddingLeft: 24, fontSize: fs(17), lineHeight: 1.7, color: INK }}>
                  {steps.map((s, i) => <li key={i} style={{ marginBottom: 8 }}>{s}</li>)}
                </ol>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <button type="button" style={readBtn} onClick={() => speak(`${title}. ${steps.map((s, i) => `${i + 1}. ${s}`).join(" ")}`, lang)}>{t.read}</button>
                  <button type="button" style={{ ...readBtn, borderColor: LINE, color: "#6B7169" }} onClick={stopSpeak}>{t.stop}</button>
                </div>
              </div>
            ) : null}
          </div>
        );
      })}
      <div style={{ fontSize: fs(13), color: "#6B7169", lineHeight: 1.5, padding: "0 4px" }}>{t.voiceNote}</div>
    </div>
  );

  const askView = (
    <div style={card}>
      <p style={{ margin: "0 0 14px", fontSize: fs(16), lineHeight: 1.6, color: "#3B3F3A" }}>{t.askHint}</p>
      <button type="button" onClick={listen} disabled={busy} style={{ width: "100%", minHeight: 84, borderRadius: 24, border: 0, background: listening ? "#B3261E" : G, color: "#fff", fontSize: fs(22), fontWeight: 800, cursor: "pointer", fontFamily: "inherit", opacity: busy ? 0.6 : 1 }}>
        {listening ? `⏹ ${t.listening}` : t.mic}
      </button>
      <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
        <input value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={t.typeHere} aria-label={t.typeHere} style={{ flex: 1, minWidth: 0, minHeight: 52, borderRadius: 14, border: `2px solid ${LINE}`, padding: "0 12px", fontSize: fs(16), fontFamily: "inherit" }} />
        <button type="button" onClick={() => ask(typed)} disabled={busy || !typed.trim()} style={{ ...navBtn(true), flex: "0 0 auto", padding: "0 18px", opacity: busy || !typed.trim() ? 0.5 : 1 }}>{t.send}</button>
      </div>
      {busy ? <div style={{ marginTop: 14, fontSize: fs(16), fontWeight: 700, color: G }}>⏳ {t.thinking}</div> : null}
      {reply && reply.login ? (
        <div style={{ marginTop: 14, background: CREAM, border: `1px solid ${LINE}`, borderRadius: 16, padding: 14 }}>
          <div style={{ fontSize: fs(17), fontWeight: 700, marginBottom: 10 }}>{t.needLogin}</div>
          <div style={{ display: "flex", gap: 10 }}>
            <Link to="/login" style={{ ...navBtn(true), display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none" }}>{t.login}</Link>
            <Link to="/register" style={{ ...navBtn(false), display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none" }}>{t.register}</Link>
          </div>
        </div>
      ) : null}
      {reply && reply.error && !reply.login ? <div style={{ marginTop: 14, fontSize: fs(16), color: "#991B1B", fontWeight: 700 }}>{reply.error}</div> : null}
      {reply && reply.text ? (
        <div style={{ marginTop: 14 }}>
          <div style={{ background: "#E8F5EE", borderRadius: 16, padding: 14, fontSize: fs(18), lineHeight: 1.7, color: INK, whiteSpace: "pre-wrap" }}>{reply.text}</div>
          <div style={{ display: "flex", gap: 10, marginTop: 10, flexWrap: "wrap" }}>
            <button type="button" style={readBtn} onClick={() => speak(reply.text, lang)}>{t.read}</button>
            <button type="button" style={{ ...readBtn, borderColor: LINE, color: "#6B7169" }} onClick={stopSpeak}>{t.stop}</button>
          </div>
          {(reply.profiles || []).slice(0, 5).map((p) => (
            <Link key={p.id} to={`/profile/${p.id}`} style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 10, padding: 12, border: `2px solid ${LINE}`, borderRadius: 16, textDecoration: "none", color: INK, background: "#fff" }}>
              <div style={{ width: 52, height: 52, borderRadius: 14, background: "#E8F5EE", display: "grid", placeItems: "center", fontSize: 24 }} aria-hidden="true">👤</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: fs(17), fontWeight: 800 }}>{p.name}{p.age ? `, ${p.age}` : ""}</div>
                <div style={{ fontSize: fs(14), color: "#6B7169" }}>{[p.location, p.occupation].filter(Boolean).join(" · ")}</div>
              </div>
              <span style={{ fontSize: fs(14), fontWeight: 800, color: G }}>{t.seeProfile}</span>
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );

  return (
    <div data-vg-skip="1" style={{ background: CREAM, minHeight: "80vh", padding: "84px 14px 140px", fontFamily: "'Plus Jakarta Sans','Noto Sans Tamil',sans-serif", color: INK }}>
      <div style={{ maxWidth: 640, margin: "0 auto" }}>
        <h1 style={{ margin: "0 0 4px", fontFamily: "'Catamaran','Noto Sans Tamil',sans-serif", fontSize: fs(30) }}>🆘 {t.title}</h1>
        <p style={{ margin: "0 0 14px", fontSize: fs(15), color: "#5B605A", lineHeight: 1.5 }}>{t.sub}</p>

        <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
          <button type="button" style={pill(lang === "ta")} onClick={() => chooseLang("ta")}>தமிழ்</button>
          <button type="button" style={pill(lang === "en")} onClick={() => chooseLang("en")}>English</button>
          <span style={{ width: 6 }} />
          {[[1, "A"], [1.3, "A+"], [1.55, "A++"]].map(([s, l]) => <button key={l} type="button" aria-label={`${t.size} ${l}`} style={{ ...pill(Math.abs(scale - s) < 0.2), flex: "0 0 auto", minWidth: 48 }} onClick={() => chooseScale(s)}>{l}</button>)}
        </div>

        <div role="tablist" style={{ display: "grid", gap: 8, gridTemplateColumns: "1fr", marginBottom: 14 }}>
          {[["find", t.tabFind], ["guide", t.tabGuide], ["ask", t.tabAsk]].map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => { setTab(id); stopSpeak(); }} style={{ ...bigBtn(tab === id), minHeight: 56, fontSize: fs(17) }}>{label}</button>
          ))}
        </div>

        {tab === "find" ? findView : tab === "guide" ? guideView : askView}

        <p style={{ marginTop: 18, fontSize: fs(14), color: "#6B7169", lineHeight: 1.6, textAlign: "center" }}>{t.needHelp}</p>
      </div>
    </div>
  );
}
