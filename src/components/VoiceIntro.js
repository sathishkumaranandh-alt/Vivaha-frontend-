import React, { useEffect, useRef, useState } from "react";
import supabase from "../supabaseClient";
import { apiFetch } from "../utils/api";
import { toast } from "../utils/toast";

const MAX_SECONDS = 60;
const PRIVACY = [
  { v: "matches", t: "Only my matches", d: "After an interest is accepted" },
  { v: "everyone", t: "All members", d: "Any logged-in member can listen" },
  { v: "off", t: "Nobody", d: "Keep it saved but hidden" },
];

const box = { background: "#fff", border: "1px solid #EAE7DF", borderRadius: 18, padding: 18, marginTop: 16, boxShadow: "0 6px 20px rgba(0,0,0,0.04)", fontFamily: "'Plus Jakarta Sans','Inter',sans-serif" };
const title = { margin: "0 0 4px", fontFamily: "'Catamaran','Plus Jakarta Sans',sans-serif", fontSize: 18, fontWeight: 800, color: "#05451F" };
const sub = { margin: "0 0 14px", fontSize: 13, color: "#6B7169", lineHeight: 1.5 };
const btn = (primary, disabled) => ({ padding: "10px 18px", borderRadius: 999, border: primary ? "0" : "1.5px solid #0A6B34", background: primary ? "linear-gradient(135deg,#0A6B34,#05451F)" : "#fff", color: primary ? "#fff" : "#0A6B34", fontWeight: 800, fontSize: 13, cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.6 : 1, fontFamily: "inherit" });
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/* ============ Record / replace / delete my voice intro + choose who can listen ============ */
export function VoiceRecorder() {
  const [prefs, setPrefs] = useState(null);
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [draft, setDraft] = useState(null); // { blob, url, seconds, ext }
  const [busy, setBusy] = useState(false);
  const recRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const startedRef = useRef(0);

  const load = async () => {
    try {
      const res = await apiFetch("/assistant/prefs");
      if (res.ok) { const d = await res.json(); setPrefs(d.prefs); }
    } catch { /* ignore */ }
  };
  useEffect(() => {
    load();
    return () => {
      clearInterval(timerRef.current);
      try { if (recRef.current && recRef.current.state !== "inactive") recRef.current.stop(); } catch { /* ignore */ }
    };
  }, []);

  const stop = () => {
    clearInterval(timerRef.current);
    try { if (recRef.current && recRef.current.state !== "inactive") recRef.current.stop(); } catch { /* ignore */ }
  };

  const start = async () => {
    if (!navigator.mediaDevices || !window.MediaRecorder) { toast.error("This browser cannot record audio. Please use Chrome or Safari (latest)."); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((m) => window.MediaRecorder.isTypeSupported && window.MediaRecorder.isTypeSupported(m)) || "";
      const rec = new window.MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      chunksRef.current = [];
      rec.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunksRef.current.push(e.data); };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const type = rec.mimeType || mime || "audio/webm";
        const blob = new Blob(chunksRef.current, { type });
        const secs = Math.max(1, Math.round((Date.now() - startedRef.current) / 1000));
        setDraft({ blob, url: URL.createObjectURL(blob), seconds: Math.min(secs, MAX_SECONDS), ext: type.includes("mp4") ? "m4a" : "webm", type });
        setRecording(false);
      };
      recRef.current = rec;
      startedRef.current = Date.now();
      setElapsed(0);
      setDraft(null);
      rec.start();
      setRecording(true);
      timerRef.current = setInterval(() => {
        const s = (Date.now() - startedRef.current) / 1000;
        setElapsed(s);
        if (s >= MAX_SECONDS) stop();
      }, 250);
    } catch {
      toast.error("Microphone permission is needed to record.");
    }
  };

  const save = async () => {
    if (!draft) return;
    setBusy(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Please log in again");
      const mime = String(draft.type || "audio/webm").split(";")[0];
      const rUrl = await apiFetch("/assistant/voice-upload-url", { method: "POST", body: JSON.stringify({ mime }) });
      const info = await rUrl.json();
      if (!rUrl.ok) throw new Error(info.error || "Could not start upload");
      const { error } = await supabase.storage.from("voices").uploadToSignedUrl(info.path, info.token, draft.blob, { contentType: info.mime });
      if (error) throw error;
      const urlData = { publicUrl: info.publicUrl };
      const res = await apiFetch("/assistant/voice", { method: "PUT", body: JSON.stringify({ url: urlData.publicUrl, seconds: draft.seconds }) });
      if (!res.ok) throw new Error("Could not save voice intro");
      toast.success("Voice intro saved!");
      setDraft(null);
      await load();
    } catch (e) {
      toast.error(e.message || "Upload failed");
    } finally { setBusy(false); }
  };

  const remove = async () => {
    if (!window.confirm("Remove your voice intro?")) return;
    setBusy(true);
    try {
      const res = await apiFetch("/assistant/voice", { method: "DELETE" });
      if (res.ok) { toast.success("Voice intro removed"); await load(); }
    } finally { setBusy(false); }
  };

  const setPrivacy = async (v) => {
    setPrefs((p) => ({ ...p, voice_privacy: v }));
    const res = await apiFetch("/assistant/prefs", { method: "PUT", body: JSON.stringify({ voice_privacy: v }) });
    if (!res.ok) { toast.error("Could not save"); load(); }
  };

  if (!prefs) return null;
  return (
    <div data-vg-skip="1" style={box}>
      <h3 style={title}>🎙️ Voice Introduction</h3>
      <p style={sub}>Say hello in your own voice (up to {MAX_SECONDS} seconds) — families like hearing who you are. You decide who can listen.</p>

      {prefs.has_voice && !draft && !recording ? (
        <div style={{ marginBottom: 12 }}>
          <audio controls src={prefs.voice_url} style={{ width: "100%" }} preload="none" />
          <div style={{ fontSize: 12, color: "#6B7169", marginTop: 4 }}>Your current intro{prefs.voice_seconds ? ` · ${fmt(prefs.voice_seconds)}` : ""}</div>
        </div>
      ) : null}

      {recording ? (
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
          <span style={{ width: 12, height: 12, borderRadius: "50%", background: "#DC2626", display: "inline-block" }} />
          <b style={{ color: "#161816" }}>{fmt(elapsed)} / {fmt(MAX_SECONDS)}</b>
          <button type="button" style={btn(true)} onClick={stop}>⏹ Stop</button>
        </div>
      ) : null}

      {draft ? (
        <div style={{ marginBottom: 12 }}>
          <audio controls src={draft.url} style={{ width: "100%" }} />
          <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
            <button type="button" style={btn(true, busy)} disabled={busy} onClick={save}>{busy ? "Saving…" : "✅ Save this intro"}</button>
            <button type="button" style={btn(false, busy)} disabled={busy} onClick={() => setDraft(null)}>Discard</button>
          </div>
        </div>
      ) : null}

      {!recording && !draft ? (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
          <button type="button" style={btn(true, busy)} disabled={busy} onClick={start}>{prefs.has_voice ? "🎙️ Record again" : "🎙️ Record my intro"}</button>
          {prefs.has_voice ? <button type="button" style={btn(false, busy)} disabled={busy} onClick={remove}>🗑 Remove</button> : null}
        </div>
      ) : null}

      <div style={{ fontSize: 13, fontWeight: 800, color: "#161816", marginBottom: 8 }}>Who can listen?</div>
      <div style={{ display: "grid", gap: 8 }}>
        {PRIVACY.map((o) => {
          const on = prefs.voice_privacy === o.v;
          return (
            <button key={o.v} type="button" onClick={() => setPrivacy(o.v)} style={{ textAlign: "left", padding: "10px 12px", borderRadius: 12, cursor: "pointer", fontFamily: "inherit", border: on ? "2px solid #0A6B34" : "1px solid #EAE7DF", background: on ? "#E8F5EE" : "#fff" }}>
              <div style={{ fontWeight: 800, fontSize: 13, color: "#161816" }}>{on ? "✓ " : ""}{o.t}</div>
              <div style={{ fontSize: 12, color: "#6B7169" }}>{o.d}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ============ Listen to someone's voice intro (respects THEIR privacy choice) ============ */
export function VoicePlayer({ userId }) {
  const [info, setInfo] = useState(null);
  useEffect(() => {
    let alive = true;
    if (!userId) return undefined;
    (async () => {
      try {
        const res = await apiFetch(`/assistant/voice/${userId}`);
        if (res.ok) { const d = await res.json(); if (alive) setInfo(d); }
      } catch { /* ignore */ }
    })();
    return () => { alive = false; };
  }, [userId]);

  if (!info || !info.has_voice) return null;
  return (
    <div data-vg-skip="1" style={box}>
      <h3 style={title}>🎙️ Voice Introduction</h3>
      {info.url ? (
        <>
          <audio controls src={info.url} style={{ width: "100%" }} preload="none" />
          {info.seconds ? <div style={{ fontSize: 12, color: "#6B7169", marginTop: 4 }}>{fmt(info.seconds)}</div> : null}
        </>
      ) : (
        <p style={{ ...sub, margin: 0 }}>🔒 This member shares their voice intro only with matches. It unlocks once an interest is accepted.</p>
      )}
    </div>
  );
            }
                                             
