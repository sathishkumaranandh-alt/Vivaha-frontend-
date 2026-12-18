import React, { useRef, useState } from "react";
import { parseIntro, FIELD_LABEL } from "../utils/quickFill";

/* ✨ Quick fill: type or speak a few words about the person and the form fills itself.
   Works fully in the browser (no AI service, nothing is sent anywhere). */
export default function QuickFill({ communities, onFill, example }) {
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  const [listening, setListening] = useState(false);
  const [lang, setLang] = useState("ta-IN");
  const recRef = useRef(null);
  const SR = typeof window !== "undefined" ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null;

  const run = (val) => {
    const { fields, hints } = parseIntro(val ?? text, communities || []);
    const keys = Object.keys(fields);
    if (keys.length === 0 && Object.keys(hints).length === 0) { setNote("I could not find any details. Try: name, male/female, date of birth, community, mobile, email."); return; }
    onFill(fields, hints);
    setNote(keys.length ? `✅ Filled: ${keys.map((k) => FIELD_LABEL[k] || k).join(", ")}. Please check the form below.` : "Please check the form below.");
  };

  const listen = () => {
    if (!SR) { setNote("Voice typing needs Chrome. You can type here instead."); return; }
    if (listening && recRef.current) { try { recRef.current.stop(); } catch { /* ignore */ } return; }
    try {
      const rec = new SR(); rec.lang = lang; rec.interimResults = true; rec.continuous = false;
      let last = "";
      rec.onresult = (e) => { let t = ""; for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript; last = t; setText(t); };
      rec.onerror = (e) => { setListening(false); setNote(e && (e.error === "not-allowed" || e.error === "service-not-allowed") ? "Microphone is blocked. Allow it in browser settings, or type instead." : "Could not hear. Tap 🎤 and try again."); };
      rec.onend = () => { setListening(false); if (last.trim()) run(last); };
      recRef.current = rec; setNote(""); setListening(true); rec.start();
    } catch { setListening(false); }
  };

  return (
    <div data-vg-skip="1" style={{ background: "#E8F5EE", border: "1px solid #B7DCC6", borderRadius: 16, padding: 14, marginBottom: 18 }}>
      <div style={{ fontWeight: 800, color: "#05451F", fontSize: 14 }}>✨ Quick fill — just tell us about yourself</div>
      <div style={{ fontSize: 12, color: "#4B5A50", margin: "2px 0 8px" }}>Type or speak in Tamil, Tanglish or English. We fill the form for you; you only check it.</div>
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} placeholder={example || "Example: My name is Karthik, male, born 12/03/1996, Nadar, mobile 98765 43210, email karthik@gmail.com"}
        style={{ width: "100%", boxSizing: "border-box", borderRadius: 12, border: "1px solid #B7DCC6", padding: 10, fontSize: 14, fontFamily: "inherit", resize: "vertical", background: "#fff", color: "#161816" }} />
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8, alignItems: "center" }}>
        <button type="button" onClick={() => run()} disabled={!text.trim()} style={{ border: 0, background: "#0A6B34", color: "#fff", fontWeight: 800, borderRadius: 999, padding: "10px 16px", cursor: "pointer", fontFamily: "inherit", fontSize: 13, opacity: text.trim() ? 1 : 0.5 }}>✨ Fill the form</button>
        <button type="button" onClick={listen} style={{ border: "1px solid #0A6B34", background: listening ? "#B91C1C" : "#fff", color: listening ? "#fff" : "#0A6B34", fontWeight: 800, borderRadius: 999, padding: "9px 14px", cursor: "pointer", fontFamily: "inherit", fontSize: 13 }}>{listening ? "■ Stop" : "🎤 Speak"}</button>
        <button type="button" onClick={() => setLang(lang === "ta-IN" ? "en-IN" : "ta-IN")} style={{ border: "1px solid #EAE7DF", background: "#fff", color: "#0A6B34", fontWeight: 700, borderRadius: 999, padding: "8px 12px", cursor: "pointer", fontFamily: "inherit", fontSize: 12 }}>{lang === "ta-IN" ? "தமிழ்" : "English"}</button>
      </div>
      {note ? <div style={{ marginTop: 8, fontSize: 12, fontWeight: 700, color: note.startsWith("✅") ? "#05451F" : "#991B1B" }}>{note}</div> : null}
    </div>
  );
}
