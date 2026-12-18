import React, { useState } from "react";
import supabase from "../supabaseClient";
import { apiFetch } from "../utils/api";

const OK = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
const MAX = 5 * 1024 * 1024;

// photos are shrunk on the phone first (a 12 MB camera picture becomes ~300 KB)
async function shrink(file) {
  if (!file.type.startsWith("image/") || file.size < 700 * 1024) return file;
  try {
    const url = URL.createObjectURL(file);
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const k = Math.min(1, 1800 / Math.max(img.width, img.height));
    const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
    const blob = await new Promise((res) => c.toBlob(res, "image/jpeg", 0.85));
    return blob ? new File([blob], "jathakam.jpg", { type: "image/jpeg" }) : file;
  } catch { return file; }
}

/** Uploads a jathakam file for the logged-in member. Throws Error(message) on problems. */
export async function uploadHoroscope(rawFile) {
  if (!OK.includes(rawFile.type)) throw new Error("Choose a JPG, PNG, WEBP or PDF file");
  const file = await shrink(rawFile);
  if (file.size > MAX) throw new Error("File is too big (max 5 MB)");
  const r = await apiFetch("/horoscope/upload-url", { method: "POST", body: JSON.stringify({ mime: file.type }) });
  const d = await r.json(); if (!r.ok) throw new Error(d.error || "Could not start upload");
  const up = await supabase.storage.from("horoscopes").uploadToSignedUrl(d.path, d.token, file, { contentType: file.type });
  if (up.error) throw new Error(up.error.message || "Upload failed");
  const c = await apiFetch("/horoscope/confirm", { method: "POST", body: JSON.stringify({ path: d.path }) });
  if (!c.ok) { const j = await c.json().catch(() => ({})); throw new Error(j.error || "Could not save"); }
}

const btn = (bg = "#0A6B34", fg = "#fff") => ({ border: bg === "#fff" ? "1px solid #EAE7DF" : 0, background: bg, color: fg, fontWeight: 800, borderRadius: 999, padding: "8px 14px", cursor: "pointer", fontFamily: "inherit", fontSize: 12 });

/** own = the member manages their jathakam; otherwise a "View jathakam" button */
export default function HoroscopeBox({ userId, own, has, privacy }) {
  const [hasFile, setHasFile] = useState(!!has);
  const [priv, setPriv] = useState(privacy || "everyone");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [view, setView] = useState(null);

  const pick = async (e) => {
    const f = e.target.files && e.target.files[0]; e.target.value = ""; if (!f) return;
    setBusy(true); setMsg("");
    try { await uploadHoroscope(f); setHasFile(true); setMsg("✅ Jathakam uploaded"); setView(null); } catch (er) { setMsg(er.message || "Upload failed"); }
    setBusy(false);
  };
  const open = async () => {
    setBusy(true); setMsg("");
    try {
      const r = await apiFetch(`/horoscope/${userId}`); const d = await r.json();
      if (!r.ok) setMsg(d.reason === "plan_upgrade" ? "⭐ Upgrade your plan to view jathakam" : (d.error || "Cannot open")); else setView(d);
    } catch { setMsg("Network error"); }
    setBusy(false);
  };
  const remove = async () => { if (!window.confirm("Remove your jathakam?")) return; const r = await apiFetch("/horoscope/mine", { method: "DELETE" }); if (r.ok) { setHasFile(false); setView(null); setMsg("Removed"); } };
  const setPrivacy = async (v) => { setPriv(v); await apiFetch("/horoscope/privacy", { method: "PUT", body: JSON.stringify({ privacy: v }) }); };

  if (!own && !hasFile) return null;
  return (
    <div data-vg-skip="1" style={{ background: "#FBF9F4", border: "1px solid #EAE7DF", borderRadius: 14, padding: 12, margin: "8px 0" }}>
      <div style={{ fontWeight: 800, fontSize: 13, color: "#05451F" }}>📜 Jathakam (horoscope)</div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8, alignItems: "center" }}>
        {hasFile ? <button type="button" style={btn()} onClick={view ? () => setView(null) : open} disabled={busy}>{view ? "Hide" : "👁 View jathakam"}</button> : null}
        {own ? (
          <label style={{ ...btn(hasFile ? "#fff" : "#0A6B34", hasFile ? "#0A6B34" : "#fff"), display: "inline-block", opacity: busy ? 0.6 : 1 }}>
            {busy ? "Uploading…" : hasFile ? "🔄 Replace" : "⬆ Upload jathakam"}
            <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={pick} disabled={busy} style={{ display: "none" }} />
          </label>
        ) : null}
        {own && hasFile ? <button type="button" style={btn("#fff", "#991B1B")} onClick={remove}>Remove</button> : null}
      </div>
      {own ? (
        <div style={{ marginTop: 8, fontSize: 12 }}>
          Who can view:{" "}
          <select value={priv} onChange={(e) => setPrivacy(e.target.value)} style={{ border: "1px solid #EAE7DF", borderRadius: 8, padding: "5px 8px", fontFamily: "inherit", fontSize: 12, background: "#fff" }}>
            <option value="everyone">Members whose plan allows horoscope</option>
            <option value="matches">Only my matches</option>
            <option value="off">Nobody (private)</option>
          </select>
        </div>
      ) : null}
      {msg ? <div style={{ marginTop: 6, fontSize: 12, fontWeight: 700, color: msg.startsWith("✅") ? "#0A6B34" : "#991B1B" }}>{msg}</div> : null}
      {view ? (view.pdf
        ? <a href={view.url} target="_blank" rel="noreferrer" style={{ display: "inline-block", marginTop: 8, fontWeight: 800, color: "#0A6B34" }}>📄 Open jathakam PDF</a>
        : <a href={view.url} target="_blank" rel="noreferrer"><img src={view.url} alt="Jathakam" style={{ width: "100%", maxWidth: 520, marginTop: 8, borderRadius: 10, border: "1px solid #EAE7DF" }} /></a>) : null}
      {own ? <div style={{ fontSize: 11, color: "#6B7169", marginTop: 6 }}>JPG, PNG or PDF, up to 5 MB. Stored privately.</div> : null}
    </div>
  );
}
