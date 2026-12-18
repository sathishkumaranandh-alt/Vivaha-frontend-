import React, { useCallback, useEffect, useState } from "react";
import { apiFetch } from "../utils/api";
import { setActAs } from "../supabaseClient";
import { useCommunities } from "../utils/communities";
import QuickFill from "../components/QuickFill";

const G = "#0A6B34", INK = "#161816", BORDER = "#EAE7DF";
const card = { background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 16, padding: 14 };
const inp = { width: "100%", boxSizing: "border-box", height: 42, borderRadius: 10, border: `1px solid ${BORDER}`, padding: "0 12px", fontSize: 14, fontFamily: "inherit", background: "#fff", color: INK };
const btn = (bg = G, fg = "#fff") => ({ border: 0, background: bg, color: fg, fontWeight: 800, borderRadius: 999, padding: "9px 14px", cursor: "pointer", fontFamily: "inherit", fontSize: 12 });
const EMPTY = { name: "", gender: "female", dob: "", marital_status: "Never Married", religion: "Hindu", community: "", mother_tongue: "Tamil", education: "", occupation: "", income: "", location: "", mobile: "", rasi: "", bio: "", profile_for: "Client" };

export default function AgentPanel() {
  const { communities } = useCommunities();
  const [tab, setTab] = useState("profiles");
  const [data, setData] = useState({ profiles: [], report: null, rules: {} });
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY);
  const [msg, setMsg] = useState({ t: "", ok: true });
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try { const r = await apiFetch("/agent/profiles"); const d = await r.json(); if (r.ok) setData(d); else setMsg({ t: d.error || "Could not load", ok: false }); }
    catch { setMsg({ t: "Network error", ok: false }); }
    setLoading(false);
  }, []);
  useEffect(() => { setActAs(null); load(); }, [load]);

  const actAs = (p, to) => { setActAs({ id: p.id, name: p.name }); window.location.href = to; };
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const create = async () => {
    setMsg({ t: "", ok: true }); setBusy(true);
    try {
      const r = await apiFetch("/agent/profiles", { method: "POST", body: JSON.stringify(form) });
      const d = await r.json();
      if (!r.ok) setMsg({ t: d.error || "Could not create", ok: false });
      else { setCreated(d.profile); setForm(EMPTY); load(); setMsg({ t: "Profile created ✅", ok: true }); }
    } catch { setMsg({ t: "Network error", ok: false }); }
    setBusy(false);
  };
  const remove = async (p) => {
    if (!window.confirm(`Delete ${p.name}'s profile permanently?`)) return;
    const r = await apiFetch(`/agent/profiles/${p.id}`, { method: "DELETE" });
    if (r.ok) load(); else { const d = await r.json().catch(() => ({})); setMsg({ t: d.error || "Delete failed", ok: false }); }
  };

  const rep = data.report;
  const R = data.rules || {};
  const can = (k) => R[k] !== false;
  const tabBtn = (k, label) => <button type="button" onClick={() => setTab(k)} style={{ ...btn(tab === k ? G : "#fff", tab === k ? "#fff" : G), border: `1px solid ${G}` }}>{label}</button>;
  const field = (label, node) => <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#6B7169" }}>{label}<div style={{ marginTop: 4 }}>{node}</div></label>;

  return (
    <div data-vg-skip="1" style={{ background: "#FBF9F4", minHeight: "70vh", padding: "88px 16px 120px", color: INK, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
      <div style={{ maxWidth: 860, margin: "0 auto" }}>
        <h1 style={{ fontFamily: "'Catamaran',sans-serif", fontSize: 28, margin: "0 0 4px" }}>🤝 Agent Panel</h1>
        <p style={{ margin: "0 0 14px", color: "#6B7169", fontSize: 13 }}>Create and manage profiles for your clients. Open any profile to edit it, add photos, handle interests and chat.</p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>{tabBtn("profiles", "👥 My profiles")}{can("create_profiles") ? tabBtn("add", "➕ Add profile") : null}{tabBtn("report", "📊 Report")}</div>
        {msg.t ? <div style={{ ...card, marginBottom: 12, color: msg.ok ? G : "#991B1B", fontWeight: 700, fontSize: 13 }}>{msg.t}</div> : null}

        {tab === "profiles" ? (
          loading ? <div style={card}>Loading…</div> :
          data.profiles.length === 0 ? <div style={card}>No profiles yet. Tap <b>➕ Add profile</b> to create the first one.</div> :
          <div style={{ display: "grid", gap: 10 }}>
            {data.profiles.map((p) => (
              <div key={p.id} style={card}>
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <div style={{ width: 54, height: 54, borderRadius: 14, background: "#E8F5EE", overflow: "hidden", flex: "0 0 54px", display: "grid", placeItems: "center", fontSize: 22 }}>
                    {p.photo_url ? <img src={p.photo_url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : (p.gender === "male" ? "👨" : "👩")}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 800, fontSize: 15 }}>{p.name}{p.age ? `, ${p.age}` : ""} {p.is_verified ? <span style={{ color: G }}>✔</span> : null}</div>
                    <div style={{ fontSize: 12, color: "#6B7169" }}>{[p.community, p.location, p.occupation].filter(Boolean).join(" · ") || "Details not added yet"}</div>
                    <div style={{ fontSize: 11, marginTop: 3 }}>💌 {p.stats.received} received{p.stats.pending ? <b style={{ color: "#B8862B" }}> · {p.stats.pending} waiting</b> : ""} · 🤝 {p.stats.accepted} matched · 📤 {p.stats.sent} sent</div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 10 }}>
                  <button type="button" style={btn()} onClick={() => actAs(p, "/profile")}>{can("edit_profiles") ? "✏️ Edit & photos" : "👁 View profile"}</button>
                  {can("interests") ? <button type="button" style={btn()} onClick={() => actAs(p, "/interests")}>💌 Interests</button> : null}
                  {can("chat") ? <button type="button" style={btn()} onClick={() => actAs(p, "/messages")}>💬 Chat</button> : null}
                  {can("search") ? <button type="button" style={btn()} onClick={() => actAs(p, "/search")}>🔍 Find matches</button> : null}
                  {can("delete_profiles") ? <button type="button" style={btn("#fff", "#991B1B")} onClick={() => remove(p)}>🗑 Delete</button> : null}
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {tab === "add" ? (
          <div style={card}>
            {created ? (
              <div style={{ background: "#E8F5EE", borderRadius: 12, padding: 12, marginBottom: 12, fontSize: 13 }}>
                ✅ <b>{created.name}</b> created. Now add photos, horoscope and more details:
                <div style={{ marginTop: 8 }}><button type="button" style={btn()} onClick={() => actAs(created, "/profile")}>✏️ Open profile & add photos</button></div>
              </div>
            ) : null}
            <QuickFill communities={communities} example="Example: Priya, female, born 05/06/1999, Mudaliyar, B.E, software engineer, Madurai, mobile 9876543210" onFill={(f) => setForm((x) => ({ ...x, ...f }))} />
            <div style={{ display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))" }}>
              {field("Name *", <input style={inp} value={form.name} onChange={set("name")} maxLength={50} />)}
              {field("Gender *", <select style={inp} value={form.gender} onChange={set("gender")}><option value="female">Bride (Female)</option><option value="male">Groom (Male)</option></select>)}
              {field("Date of birth *", <input style={inp} type="date" value={form.dob} onChange={set("dob")} />)}
              {field("Marital status", <select style={inp} value={form.marital_status} onChange={set("marital_status")}>{["Never Married", "Divorced", "Widowed", "Awaiting Divorce"].map((x) => <option key={x}>{x}</option>)}</select>)}
              {field("Community", <select style={inp} value={form.community} onChange={set("community")}><option value="">Select</option>{communities.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select>)}
              {field("Religion", <select style={inp} value={form.religion} onChange={set("religion")}>{["Hindu", "Christian", "Muslim", "Other"].map((x) => <option key={x}>{x}</option>)}</select>)}
              {field("Mother tongue", <input style={inp} value={form.mother_tongue} onChange={set("mother_tongue")} />)}
              {field("City / Location", <input style={inp} value={form.location} onChange={set("location")} placeholder="Madurai" />)}
              {field("Education", <input style={inp} value={form.education} onChange={set("education")} placeholder="B.E, MBA…" />)}
              {field("Occupation", <input style={inp} value={form.occupation} onChange={set("occupation")} placeholder="Software Engineer" />)}
              {field("Income", <input style={inp} value={form.income} onChange={set("income")} placeholder="6 LPA" />)}
              {field("Rasi", <input style={inp} value={form.rasi} onChange={set("rasi")} />)}
              {field("Family contact mobile (optional)", <input style={inp} inputMode="numeric" value={form.mobile} onChange={set("mobile")} maxLength={10} placeholder="10 digits" />)}
            </div>
            <div style={{ marginTop: 10 }}>{field("About / bio", <textarea style={{ ...inp, height: 90, padding: 10 }} value={form.bio} onChange={set("bio")} maxLength={500} />)}</div>
            <button type="button" style={{ ...btn(), marginTop: 12, padding: "12px 20px", fontSize: 14, opacity: busy ? 0.6 : 1 }} disabled={busy} onClick={create}>{busy ? "Creating…" : "Create profile"}</button>
          </div>
        ) : null}

        {tab === "report" ? (
          <div style={card}>
            {rep ? (
              <div style={{ display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fit,minmax(130px,1fr))" }}>
                {[["👥 Profiles", rep.profiles + (rep.limit ? ` / ${rep.limit}` : "")], ["💌 Interests received", rep.received], ["⏳ Waiting reply", rep.pending], ["🤝 Matches", rep.accepted], ["📤 Interests sent", rep.sent]].map(([l, v]) => (
                  <div key={l} style={{ background: "#FBF9F4", border: `1px solid ${BORDER}`, borderRadius: 12, padding: 12 }}><div style={{ fontSize: 11, color: "#6B7169", fontWeight: 700 }}>{l}</div><div style={{ fontSize: 24, fontWeight: 800, color: G }}>{v}</div></div>
                ))}
              </div>
            ) : <div>Loading…</div>}
          </div>
        ) : null}
      </div>
    </div>
  );
}
