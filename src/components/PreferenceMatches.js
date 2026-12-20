// PreferenceMatches.js — Dashboard section: "Your Preferred Bride / Groom"
// The member describes the partner they want (a short sentence in Tamil or English, or the quick form);
// we read it into the existing pref_* fields, save it, and score real profiles against it.
// No new database column and no paid AI key: the sentence is saved in custom_fields.pref_description.
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../utils/api";
import ProfileCard from "./ProfileCard";
import { matchCity, distanceKm } from "../utils/cities";

/* ---------- reading a sentence (Tamil / English) ---------- */
// every group = words that mean the same thing, so "engineer" also finds "B.E" or "பொறியாளர்"
const GROUPS = [
  { key: "Engineering", words: ["engineer", "engineering", "b.e", "be ", "b.tech", "btech", "m.e", "m.tech", "mtech", "பொறியாளர்", "பொறியியல்"] },
  { key: "Doctor", words: ["doctor", "mbbs", "md", "dentist", "bds", "medical", "டாக்டர்", "மருத்துவர்"] },
  { key: "IT", words: ["it ", "software", "developer", "programmer", "tech", "மென்பொருள்"] },
  { key: "Government", words: ["government", "govt", "gov ", "central govt", "state govt", "அரசு", "அரசாங்க"] },
  { key: "Teacher", words: ["teacher", "professor", "lecturer", "ஆசிரியர்", "பேராசிரியர்"] },
  { key: "Bank", words: ["bank", "வங்கி"] },
  { key: "Business", words: ["business", "own business", "self employed", "தொழில்", "வியாபாரம்"] },
  { key: "Degree", words: ["degree", "graduate", "b.sc", "bsc", "b.com", "bcom", "b.a", "m.sc", "msc", "m.com", "mba", "mca", "bca", "பட்டதாரி", "பட்டம்"] },
  { key: "Postgraduate", words: ["post graduate", "postgraduate", "master", "pg", "mba", "m.e", "m.sc", "முதுகலை"] },
];
const GROUP_LABEL = { Engineering: "Engineer", Doctor: "Doctor", IT: "IT / Software", Government: "Government job", Teacher: "Teacher", Bank: "Bank", Business: "Business", Degree: "Graduate", Postgraduate: "Post graduate" };
const EDU_KEYS = ["Engineering", "Doctor", "Degree", "Postgraduate"];
const JOB_KEYS = ["IT", "Government", "Teacher", "Bank", "Business", "Doctor", "Engineering"];

const hasWord = (text, w) => (w.endsWith(" ") ? ` ${text} `.includes(` ${w}`) : text.includes(w));
const groupsIn = (text, keys) => GROUPS.filter((g) => keys.includes(g.key) && g.words.some((w) => hasWord(String(text || "").toLowerCase(), w))).map((g) => g.key);
const tamilNums = (s) => String(s).replace(/[\u0BE6-\u0BEF]/g, (d) => String(d.charCodeAt(0) - 0x0BE6));

export function parseWish(raw) {
  const text = tamilNums(raw || "").toLowerCase();
  const out = {};
  // age: "25 to 30", "25-30", "25 முதல் 30", "age 28", "28 வயசு"
  let m = text.match(/(\d{2})\s*(?:to|-|–|—|and|முதல்|இருந்து)\s*(\d{2})/);
  if (m) { out.pref_age_min = Number(m[1]); out.pref_age_max = Number(m[2]); }
  else if ((m = text.match(/(?:age|வயது|வயசு)\D{0,6}(\d{2})/) || text.match(/(\d{2})\s*(?:yrs|years|வயது|வயசு)/))) {
    out.pref_age_min = Math.max(18, Number(m[1]) - 2); out.pref_age_max = Number(m[1]) + 2;
  }
  // height: 5'6, 5.6 ft, 170 cm
  if ((m = text.match(/\b([4-6])\s*(?:'|ft|feet|\.)\s*(\d{1,2})?/))) out.pref_height = `${m[1]}'${m[2] || 0}"`;
  else if ((m = text.match(/\b(1[4-9]\d)\s*cm/))) out.pref_height = `${m[1]} cm`;
  // education / job words
  const edu = groupsIn(text, EDU_KEYS); if (edu.length) out.pref_education = edu.map((k) => GROUP_LABEL[k]).join(", ");
  const job = groupsIn(text, JOB_KEYS).filter((k) => !edu.includes(k) || k === "Doctor"); if (job.length) out.pref_occupation = job.map((k) => GROUP_LABEL[k]).join(", ");
  // place: any known Tamil Nadu place named in the sentence (Tamil or English)
  const c = matchCity(text);
  if (c) out.pref_location = c.name;
  return out;
}

/* ---------- scoring a profile against the preference ---------- */
const heightCm = (h) => {
  const t = String(h || "").toLowerCase();
  let m = t.match(/(\d{3})\s*cm/); if (m) return Number(m[1]);
  m = t.match(/([4-6])\s*(?:'|ft|feet|\.)\s*(\d{1,2})?/); if (m) return Math.round((Number(m[1]) * 12 + Number(m[2] || 0)) * 2.54);
  m = t.match(/^(1[4-9]\d)$/); return m ? Number(m[1]) : null;
};
const STOP = new Set(["with", "good", "need", "want", "should", "have", "and", "the", "for", "who", "from", "very", "like", "also", "must", "age", "years", "groom", "bride", "boy", "girl", "family", "person"]);
const words = (s) => String(s || "").toLowerCase().split(/[^a-z\u0B80-\u0BFF.]+/).filter((w) => w.length >= 4 && !STOP.has(w));

export function scoreProfile(p, pref, description) {
  let got = 0, max = 0; const why = [];
  const add = (w, ok, label, partial) => { max += w; if (ok) { got += w; why.push(label); } else if (partial) { got += w * partial; } };
  const a = Number(p.age);
  const amin = Number(pref.pref_age_min) || 0, amax = Number(pref.pref_age_max) || 0;
  if (amin || amax) add(25, a && a >= (amin || 18) && a <= (amax || 80), `Age ${a || "?"}`, a && (a >= (amin || 18) - 2 && a <= (amax || 80) + 2) ? 0.4 : 0);
  if (pref.pref_location) {
    const want = matchCity(pref.pref_location), have = matchCity(p.location || (p.custom_fields && p.custom_fields.place));
    let near = 0, ok = false;
    if (want && have) { const d = distanceKm(want, have); ok = d <= 40; near = d <= 120 ? 0.5 : 0; }
    else ok = String(p.location || "").toLowerCase().includes(String(pref.pref_location).toLowerCase());
    add(20, ok, p.location ? String(p.location).split(",")[0] : "Location", near);
  }
  if (pref.pref_education) {
    const want = groupsIn(pref.pref_education, GROUPS.map((g) => g.key)); const hay = `${p.education || ""} ${p.college || ""}`;
    const ok = want.length ? want.some((k) => groupsIn(hay, [k]).length) : hay.toLowerCase().includes(String(pref.pref_education).toLowerCase());
    add(18, ok, p.education ? String(p.education).split(",")[0] : "Education");
  }
  if (pref.pref_occupation) {
    const want = groupsIn(pref.pref_occupation, GROUPS.map((g) => g.key)); const hay = `${p.occupation || ""} ${p.company || ""}`;
    const ok = want.length ? want.some((k) => groupsIn(hay, [k]).length) : hay.toLowerCase().includes(String(pref.pref_occupation).toLowerCase());
    add(18, ok, p.occupation ? String(p.occupation).split(",")[0] : "Job");
  }
  if (pref.pref_height) {
    const need = heightCm(pref.pref_height), has = heightCm(p.height);
    if (need) add(10, has && has >= need - 2, "Height", has && has >= need - 6 ? 0.4 : 0);
  }
  const wish = words(description);
  if (wish.length) {
    const hay = `${p.bio || ""} ${p.occupation || ""} ${p.education || ""} ${p.company || ""}`.toLowerCase();
    const hits = wish.filter((w) => hay.includes(w)).length;
    if (hits) { max += 9; got += Math.min(9, hits * 3); }
  }
  if (!max) return { pct: 0, why };
  return { pct: Math.round((got / max) * 100), why };
}

/* ---------- the section ---------- */
const field = { width: "100%", boxSizing: "border-box", padding: "10px 12px", borderRadius: 12, border: "1px solid var(--vg-border, #E3DFD4)", background: "rgba(255,255,255,.7)", fontSize: 14, fontFamily: "inherit", color: "inherit" };
const FIELDS = [
  ["pref_age_min", "Age from", "number"], ["pref_age_max", "Age to", "number"], ["pref_height", "Height (e.g. 5'6)", "text"],
  ["pref_education", "Education", "text"], ["pref_occupation", "Job", "text"], ["pref_location", "Place / district", "text"],
];
const btn = (primary) => ({ border: primary ? "0" : "1px solid var(--vg-accent, #0A6B34)", background: primary ? "var(--vg-accent, #0A6B34)" : "transparent", color: primary ? "#fff" : "var(--vg-accent, #0A6B34)", borderRadius: 999, padding: "9px 16px", fontWeight: 800, fontSize: 13, cursor: "pointer", fontFamily: "inherit" });

export default function PreferenceMatches({ profile, isMobile, onSaved }) {
  const me = useMemo(() => profile || {}, [profile]);
  const wantWord = String(me.gender || "").toLowerCase() === "male" ? "Bride" : "Groom";
  const opposite = String(me.gender || "").toLowerCase() === "male" ? "female" : "male";
  const savedWish = (me.custom_fields && me.custom_fields.pref_description) || "";
  const savedPref = useMemo(() => {
    const o = {}; FIELDS.forEach(([k]) => { if (me[k] !== undefined && me[k] !== null && me[k] !== "") o[k] = me[k]; }); return o;
  }, [me]);
  const savedKw = (me.custom_fields && Array.isArray(me.custom_fields.pref_keywords)) ? me.custom_fields.pref_keywords.join(" ") : "";
  const hasPref = Object.keys(savedPref).some((k) => k !== "pref_community") || !!savedWish;

  const [editing, setEditing] = useState(false);
  const [wish, setWish] = useState(savedWish);
  const [form, setForm] = useState(savedPref);
  const [kw, setKw] = useState([]);          // extra wishes the AI picked out (e.g. "family oriented")
  const [reading, setReading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");
  const [raw, setRaw] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => { setWish(savedWish); setForm(savedPref); }, [savedWish, savedPref]);
  useEffect(() => { if (!hasPref) setEditing(true); }, [hasPref]);

  useEffect(() => {
    if (!me.id || !hasPref || !opposite || !me.gender) return undefined;
    let dead = false; setLoading(true);
    Promise.all([1, 2, 3].map((pg) => apiFetch(`/profile/search?gender=${opposite}&page=${pg}`).then((r) => (r.ok ? r.json() : { results: [] })).catch(() => ({ results: [] }))))
      .then((pages) => { if (!dead) setRaw(pages.flatMap((d) => d.results || []).filter((p) => p && p.id && p.id !== me.id && !p.hidden_by_owner)); })
      .finally(() => { if (!dead) setLoading(false); });
    return () => { dead = true; };
  }, [me.id, me.gender, opposite, hasPref]);

  const ranked = useMemo(() => {
    if (!hasPref) return [];
    return raw.map((p) => ({ p, ...scoreProfile(p, savedPref, `${savedWish} ${savedKw}`) })).filter((r) => r.pct > 0).sort((a, b) => b.pct - a.pct).slice(0, 12);
  }, [raw, savedPref, savedWish, savedKw, hasPref]);

  const understand = async () => {   // AI reads the sentence when the server has one; otherwise the built-in keyword reader does. Typed boxes are never overwritten.
    if (!wish.trim()) { setErr("Write a few words first."); return; }
    setReading(true); setErr("");
    let got = null, words2 = [];
    try {
      const r = await apiFetch("/assistant/parse-preference", { method: "POST", body: JSON.stringify({ text: wish }) });
      if (r.ok) { const d = await r.json(); if (d && d.ai && d.prefs && Object.keys(d.prefs).length) { got = d.prefs; words2 = d.keywords || []; } }
    } catch (e) { /* use the keyword reader below */ }
    if (!got) got = parseWish(wish);
    setReading(false);
    if (!Object.keys(got).length && !words2.length) { setErr("Could not find details in that sentence. Fill the boxes below."); return; }
    setKw(words2);
    setForm((f) => ({ ...got, ...Object.fromEntries(Object.entries(f).filter(([, v]) => v !== "" && v !== undefined && v !== null)) }));
  };

  const save = async () => {
    setSaving(true); setErr("");
    try {
      const body = { custom_fields: { ...(me.custom_fields || {}), pref_description: wish.trim(), pref_keywords: kw.length ? kw : ((me.custom_fields && me.custom_fields.pref_keywords) || []) } };
      FIELDS.forEach(([k, , type]) => {
        const v = form[k];
        body[k] = v === undefined || v === "" ? (type === "number" ? null : "") : (type === "number" ? Number(v) : String(v));
      });
      const res = await apiFetch(`/profile/${me.id}`, { method: "PUT", body: JSON.stringify(body) });
      if (!res.ok) { const e = await res.json().catch(() => ({})); throw new Error(e.error || "Could not save"); }
      const data = await res.json();
      if (onSaved) onSaved(data.profile || { ...me, ...body });
      setEditing(false);
    } catch (e) { setErr(e.message || "Could not save"); }
    finally { setSaving(false); }
  };

  if (!me.id || !me.gender) return null;
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const chips = [];
  if (savedPref.pref_age_min || savedPref.pref_age_max) chips.push(`${savedPref.pref_age_min || "18"}–${savedPref.pref_age_max || "—"} yrs`);
  ["pref_height", "pref_education", "pref_occupation", "pref_location"].forEach((k) => { if (savedPref[k]) chips.push(savedPref[k]); });

  return (
    <div data-vg-skip="1" style={{ marginBottom: 24, padding: isMobile ? 16 : 24, borderRadius: 22, border: "1px solid var(--vg-border, #EAE7DF)", background: "var(--vg-card, rgba(255,255,255,.72))" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 6 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: isMobile ? 18 : 22, color: "var(--vg-accent, #0A6B34)" }}>&#127919; Your Preferred {wantWord}</h2>
          <p style={{ margin: "4px 0 0", fontSize: 12, color: "var(--vg-muted, #5C635D)" }}>Profiles that fit what you are looking for</p>
        </div>
        {hasPref && !editing ? <button type="button" style={btn(false)} onClick={() => setEditing(true)}>Edit</button> : null}
      </div>

      {editing ? (
        <div>
          <label style={{ display: "block", fontSize: 13, fontWeight: 800, margin: "10px 0 6px" }}>Tell us in a few words who you are looking for</label>
          <textarea rows={3} value={wish} onChange={(e) => setWish(e.target.value)} style={{ ...field, resize: "vertical" }}
            placeholder={wantWord === "Bride" ? "Example: 24 to 28 age, degree padichava, Chennai la irukkanum, family-ah paathukkanum" : "Example: 27 to 32 age, engineer, government job, Madurai side, 5'8 height"} />
          <div style={{ display: "flex", gap: 8, margin: "8px 0 12px", flexWrap: "wrap" }}>
            <button type="button" style={btn(false)} onClick={understand} disabled={reading}>{reading ? "Reading…" : "\u2728 Fill the boxes from this"}</button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(3,1fr)", gap: 8 }}>
            {FIELDS.map(([k, label, type]) => (
              <div key={k}>
                <div style={{ fontSize: 11, fontWeight: 800, marginBottom: 3, color: "var(--vg-muted, #5C635D)" }}>{label}</div>
                <input style={field} type={type} inputMode={type === "number" ? "numeric" : undefined} value={form[k] === undefined || form[k] === null ? "" : form[k]} onChange={(e) => set(k, e.target.value)} />
              </div>
            ))}
          </div>
          {err ? <div style={{ color: "#B42318", fontSize: 12.5, marginTop: 8 }}>{err}</div> : null}
          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            <button type="button" style={btn(true)} onClick={save} disabled={saving}>{saving ? "Saving…" : "Save & show matches"}</button>
            {hasPref ? <button type="button" style={btn(false)} onClick={() => { setEditing(false); setErr(""); }}>Cancel</button> : null}
          </div>
        </div>
      ) : (
        <div>
          {savedWish ? <p style={{ fontSize: 13, fontStyle: "italic", margin: "8px 0", color: "var(--vg-text, #161816)" }}>&ldquo;{savedWish}&rdquo;</p> : null}
          {chips.length ? <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>{chips.map((c) => <span key={c} style={{ fontSize: 11.5, fontWeight: 800, padding: "4px 10px", borderRadius: 999, background: "var(--vg-chip, #E8F5EE)", color: "var(--vg-accent, #0A6B34)" }}>{c}</span>)}</div> : null}
          {loading ? <div style={{ fontSize: 13, color: "var(--vg-muted, #5C635D)", padding: 10 }}>Finding profiles…</div>
            : ranked.length === 0 ? <div style={{ fontSize: 13, color: "var(--vg-muted, #5C635D)", padding: 10 }}>No profiles fit yet. Try widening the age or place, then Save again.</div>
              : (
                <div style={{ display: "flex", gap: 0, overflowX: "auto", scrollSnapType: "x mandatory", paddingBottom: 8, WebkitOverflowScrolling: "touch" }}>
                  {ranked.map((r) => (
                    <div key={r.p.id} style={{ flex: "0 0 auto", width: isMobile ? 150 : 190, scrollSnapAlign: "start" }}>
                      <ProfileCard user={r.p} isMobile={isMobile} />
                      <div style={{ padding: "0 8px 6px", textAlign: "center" }}>
                        <span style={{ display: "inline-block", fontSize: 11.5, fontWeight: 800, padding: "3px 10px", borderRadius: 999, background: r.pct >= 70 ? "#0A6B34" : r.pct >= 40 ? "#B8862B" : "#6B7280", color: "#fff" }}>{r.pct}% match</span>
                        {r.why.length ? <div style={{ fontSize: 10.5, marginTop: 3, color: "var(--vg-muted, #5C635D)", lineHeight: 1.3 }}>&#10003; {r.why.slice(0, 3).join(" · ")}</div> : null}
                      </div>
                    </div>
                  ))}
                </div>
              )}
          <div style={{ textAlign: "right" }}><Link to="/search" style={{ fontSize: 12.5, fontWeight: 800, color: "var(--vg-accent, #0A6B34)", textDecoration: "none" }}>Search all &rarr;</Link></div>
        </div>
      )}
    </div>
  );
}
