import React, { useEffect, useState } from "react";
import { apiFetch } from "../utils/api";
import { toast } from "../utils/toast";

const LANGS = [
  { v: "auto", t: "Same as I write" },
  { v: "ta", t: "தமிழ்" },
  { v: "tanglish", t: "Tanglish" },
  { v: "en", t: "English" },
];
const row = { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "12px 0", borderBottom: "1px solid #EAE7DF" };

function Switch({ on, onChange, label }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}
      style={{ width: 46, height: 26, borderRadius: 999, border: 0, cursor: "pointer", background: on ? "#0A6B34" : "#D1D5DB", position: "relative", flex: "0 0 auto" }}>
      <span style={{ position: "absolute", top: 3, left: on ? 23 : 3, width: 20, height: 20, borderRadius: "50%", background: "#fff", transition: "left .15s" }} />
    </button>
  );
}

/* ============ AI chat preferences — everything is the member's own choice ============ */
export default function AssistantPrefs() {
  const [prefs, setPrefs] = useState(null);
  const [available, setAvailable] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await apiFetch("/assistant/prefs");
        if (res.ok) { const d = await res.json(); setPrefs(d.prefs); setAvailable(d.ai_available !== false); }
      } catch { /* ignore */ }
    })();
  }, []);

  const change = async (patch) => {
    setPrefs((p) => ({ ...p, ...patch }));
    try {
      const res = await apiFetch("/assistant/prefs", { method: "PUT", body: JSON.stringify(patch) });
      if (!res.ok) throw new Error("fail");
    } catch { toast.error("Could not save your choice"); }
  };

  if (!prefs) return <p style={{ color: "#6B7169", fontSize: 13 }}>Loading…</p>;
  return (
    <div data-vg-skip="1" style={{ fontFamily: "'Plus Jakarta Sans','Inter',sans-serif" }}>
      {!available ? <div style={{ background: "#FBF4E4", border: "1px solid #E8D3A7", color: "#7A5200", borderRadius: 12, padding: "8px 12px", fontSize: 12, marginBottom: 8 }}>The AI assistant is not switched on for this site yet.</div> : null}
      <div style={row}>
        <div>
          <div style={{ fontWeight: 800, fontSize: 14, color: "#161816" }}>🤖 AI Matchmaker chat</div>
          <div style={{ fontSize: 12, color: "#6B7169" }}>Show the chat button and let the assistant search profiles for me.</div>
        </div>
        <Switch on={!!prefs.ai_chat_enabled} onChange={(v) => change({ ai_chat_enabled: v })} label="AI chat" />
      </div>
      <div style={row}>
        <div>
          <div style={{ fontWeight: 800, fontSize: 14, color: "#161816" }}>Use my profile for suggestions</div>
          <div style={{ fontSize: 12, color: "#6B7169" }}>Lets the assistant know my gender, age, city, community and religion to pick sensible filters. Off = it only knows what I type.</div>
        </div>
        <Switch on={!!prefs.ai_use_profile} onChange={(v) => change({ ai_use_profile: v })} label="Use my profile" />
      </div>
      <div style={{ padding: "12px 0" }}>
        <div style={{ fontWeight: 800, fontSize: 14, color: "#161816", marginBottom: 8 }}>Assistant language</div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {LANGS.map((l) => {
            const on = prefs.ai_lang === l.v;
            return <button key={l.v} type="button" onClick={() => change({ ai_lang: l.v })} style={{ padding: "7px 14px", borderRadius: 999, cursor: "pointer", fontFamily: "inherit", fontWeight: 700, fontSize: 12, border: on ? "2px solid #0A6B34" : "1px solid #EAE7DF", background: on ? "#E8F5EE" : "#fff", color: on ? "#05451F" : "#161816" }}>{l.t}</button>;
          })}
        </div>
      </div>
      <p style={{ fontSize: 11, color: "#6B7169", margin: 0 }}>The assistant never sees photos, phone numbers or private details — those stay behind each member's own privacy settings.</p>
    </div>
  );
}
