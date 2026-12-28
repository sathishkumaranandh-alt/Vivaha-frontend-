import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../utils/api";

const G = "#0A6B34", BORDER = "#EAE7DF";
const card = { background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 16, padding: 14 };
const inp = { width: "100%", boxSizing: "border-box", height: 42, borderRadius: 10, border: `1px solid ${BORDER}`, padding: "0 12px", fontSize: 14, fontFamily: "inherit", background: "#fff", color: "#161816" };
const btn = (bg = G, fg = "#fff") => ({ border: 0, background: bg, color: fg, fontWeight: 800, borderRadius: 999, padding: "8px 13px", cursor: "pointer", fontFamily: "inherit", fontSize: 12 });
const EMPTY = { name: "", email: "", password: "", mobile: "", city: "", business: "", max_profiles: "", note: "" };
const STC = { verified: ["✅ Verified", "#0A6B34"], pending: ["⏳ Pending", "#B8862B"], rejected: ["❌ Rejected", "#991B1B"] };


const RULES = [["create_profiles", "➕ Create profiles"], ["edit_profiles", "✏️ Edit profiles & photos"], ["delete_profiles", "🗑 Delete profiles"], ["chat", "💬 Chat as profile"], ["interests", "💌 Send / answer interests"], ["search", "🔍 Search members"]];
const PERMS = [["can_view_paid_profiles", "⭐ View paid-member profiles"], ["contact_access", "📱 See contact numbers"], ["see_full_photo", "🖼 See full photos (no blur)"], ["advanced_search", "🔎 Advanced search"], ["see_horoscope", "🔯 See horoscope"], ["see_income", "💰 See income"], ["see_dob", "🎂 See date of birth"], ["unlimited_chat", "♾ Unlimited chat"], ["interest_to_anyone", "🌐 Interest to any community"], ["see_visitors", "👀 See visitors"]];

function RulesPanel({ agent, onDone }) {
  const [d, setD] = useState(null);
  const [plan, setPlan] = useState("");
  const [days, setDays] = useState("");
  const [note, setNote] = useState("");
  const load = useCallback(async () => {
    const r = await apiFetch(`/agent/admin/agents/${agent.id}/rules`); const j = await r.json();
    if (r.ok) { setD(j); setPlan((j.plans[0] || {}).name || ""); } else setNote(j.error || "Could not load");
  }, [agent.id]);
  useEffect(() => { load(); }, [load]);
  if (!d) return <div style={{ marginTop: 10, fontSize: 12 }}>{note || "Loading…"}</div>;
  const tog = (grp, k) => setD((x) => ({ ...x, [grp]: { ...x[grp], [k]: !x[grp][k] } }));
  const save = async () => {
    const r = await apiFetch(`/agent/admin/agents/${agent.id}/rules`, { method: "PUT", body: JSON.stringify({ rules: { ...d.rules, interest_cap: Number(d.rules.interest_cap) || 0, msg_cap: Number(d.rules.msg_cap) || 0 }, perms: d.perms }) });
    setNote(r.ok ? "Saved ✅" : "Save failed"); if (r.ok) onDone();
  };
  const give = async () => {
    const r = await apiFetch(`/agent/admin/grant-plan/${agent.id}`, { method: "POST", body: JSON.stringify({ plan, days: days ? Number(days) : null }) });
    const j = await r.json().catch(() => ({})); setNote(r.ok ? (j.message || "Plan given ✅") : (j.error || "Failed")); if (r.ok) load();
  };
  const remove = async () => { const r = await apiFetch(`/agent/admin/grant-plan/${agent.id}`, { method: "DELETE" }); setNote(r.ok ? "Plan removed" : "Failed"); if (r.ok) load(); };
  const chk = (grp, [k, l]) => (
    <label key={k} style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13, padding: "5px 0" }}>
      <input type="checkbox" checked={!!d[grp][k]} onChange={() => tog(grp, k)} style={{ width: 18, height: 18, accentColor: G }} /> {l}
    </label>
  );
  return (
    <div style={{ marginTop: 10, borderTop: `1px dashed ${BORDER}`, paddingTop: 10 }}>
      <div style={{ fontWeight: 800, fontSize: 13, marginBottom: 4 }}>What can this agent do?</div>
      {RULES.map((x) => chk("rules", x))}
      <div style={{ fontWeight: 800, fontSize: 13, margin: "10px 0 4px" }}>Daily limits (spam control) · 0 = default</div>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        {[["interest_cap", "💌 Interests / day (default 30)"], ["msg_cap", "💬 Messages / day (default 150)"]].map(([k, l]) => (
          <label key={k} style={{ fontSize: 12, fontWeight: 700, display: "grid", gap: 4 }}>{l}
            <input type="number" min="0" max="5000" value={d.rules[k] || ""} placeholder="default" onChange={(e) => setD((x) => ({ ...x, rules: { ...x.rules, [k]: e.target.value } }))} style={{ height: 40, width: 150, borderRadius: 10, border: `1px solid ${BORDER}`, padding: "0 10px", fontSize: 14 }} />
          </label>
        ))}
      </div>
      <div style={{ fontWeight: 800, fontSize: 13, margin: "10px 0 4px" }}>What can their profiles see? (same as a member plan)</div>
      {PERMS.map((x) => chk("perms", x))}
      <button type="button" style={{ ...btn(), marginTop: 8 }} onClick={save}>💾 Save rules</button>
      <div style={{ fontWeight: 800, fontSize: 13, margin: "14px 0 4px" }}>Paid plan {d.plan ? <span style={{ color: G }}>· now: {d.plan.plan} till {String(d.plan.expires_at).slice(0, 10)}</span> : <span style={{ color: "#6B7169" }}>· now: Free</span>}</div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
        <select style={{ ...inp, width: "auto", height: 38 }} value={plan} onChange={(e) => setPlan(e.target.value)}>{d.plans.map((p) => <option key={p.name}>{p.name}</option>)}</select>
        <input style={{ ...inp, width: 110, height: 38 }} inputMode="numeric" placeholder="Days" value={days} onChange={(e) => setDays(e.target.value)} />
        <button type="button" style={btn()} onClick={give}>🎁 Give plan</button>
        {d.plan ? <button type="button" style={btn("#fff", "#991B1B")} onClick={remove}>Remove</button> : null}
      </div>
      <div style={{ fontSize: 11, color: "#6B7169", marginTop: 6 }}>Agent's plan + permissions also apply to every profile they manage. <Link to={`/admin-user-permissions/${agent.id}`} style={{ color: G, fontWeight: 700 }}>Full permission page →</Link></div>
      {note ? <div style={{ marginTop: 6, fontSize: 12, fontWeight: 700, color: note.includes("fail") || note.includes("Fail") ? "#991B1B" : G }}>{note}</div> : null}
    </div>
  );
}

function HelpRequests() {
  const [rows, setRows] = useState([]);
  const load = useCallback(async () => { try { const r = await apiFetch("/help-requests/admin"); const d = await r.json(); if (r.ok) setRows(d.requests || []); } catch { /* ignore */ } }, []);
  useEffect(() => { load(); }, [load]);
  const mark = async (x, status) => { await apiFetch(`/help-requests/admin/${x.id}`, { method: "PATCH", body: JSON.stringify({ status }) }); load(); };
  const del = async (x) => { await apiFetch(`/help-requests/admin/${x.id}`, { method: "DELETE" }); load(); };
  const open = rows.filter((x) => x.status === "new");
  return (
    <div style={{ ...card, marginBottom: 16 }}>
      <div style={{ fontWeight: 800, marginBottom: 8 }}>📞 Help requests from registration {open.length ? <span style={{ background: "#B8862B", color: "#fff", borderRadius: 999, padding: "2px 9px", fontSize: 12, marginLeft: 6 }}>{open.length} new</span> : null}</div>
      {rows.length === 0 ? <div style={{ fontSize: 13, color: "#6B7169" }}>No requests yet.</div> : rows.slice(0, 20).map((x) => (
        <div key={x.id} style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", padding: "8px 0", borderTop: `1px solid ${BORDER}`, opacity: x.status === "done" ? 0.55 : 1 }}>
          <div style={{ flex: 1, minWidth: 160 }}>
            <div style={{ fontWeight: 700, fontSize: 14 }}>{x.name || "—"} · <a href={`tel:${x.mobile}`} style={{ color: G }}>{x.mobile}</a></div>
            <div style={{ fontSize: 11, color: "#6B7169" }}>{String(x.created_at).slice(0, 16).replace("T", " ")} · {x.note || ""}</div>
          </div>
          <a href={`tel:${x.mobile}`} style={{ ...btn(), textDecoration: "none" }}>📞 Call</a>
          <button type="button" style={btn(x.status === "done" ? "#fff" : G, x.status === "done" ? G : "#fff")} onClick={() => mark(x, x.status === "done" ? "new" : "done")}>{x.status === "done" ? "Reopen" : "✓ Done"}</button>
          <button type="button" style={btn("#fff", "#991B1B")} onClick={() => del(x)}>🗑</button>
        </div>
      ))}
    </div>
  );
}

function ActivityLog({ agents }) {
  const [type, setType] = useState("messages");
  const [agent, setAgent] = useState("");
  const [items, setItems] = useState(null);
  const [err, setErr] = useState("");
  const [open, setOpen] = useState(false);
  const load = useCallback(async () => {
    setErr("");
    try {
      const r = await apiFetch(`/agent/admin/activity?type=${type}${agent ? `&agent=${agent}` : ""}`); const d = await r.json();
      if (r.ok) setItems(d.items || []); else setErr(d.error || "Could not load");
    } catch { setErr("Network error"); }
  }, [type, agent]);
  useEffect(() => { if (open) load(); }, [open, load]);
  return (
    <div style={{ ...card, marginBottom: 16 }}>
      <button type="button" onClick={() => setOpen((o) => !o)} style={{ ...btn("#fff", G), border: `1px solid ${G}`, width: "100%", padding: "11px 14px", fontSize: 14 }}>🕵️ Who sent? Agent / admin activity {open ? "▲" : "▼"}</button>
      {open ? (
        <div style={{ marginTop: 12 }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
            <button type="button" style={btn(type === "messages" ? G : "#EAE7DF", type === "messages" ? "#fff" : "#161816")} onClick={() => setType("messages")}>💬 Messages</button>
            <button type="button" style={btn(type === "interests" ? G : "#EAE7DF", type === "interests" ? "#fff" : "#161816")} onClick={() => setType("interests")}>💌 Interests</button>
            <select value={agent} onChange={(e) => setAgent(e.target.value)} style={{ ...inp, width: "auto", height: 36, fontSize: 12 }}>
              <option value="">All agents + admin</option>
              {agents.map((a) => <option key={a.id} value={a.id}>{a.name} {a.agent_code ? `· ${a.agent_code}` : ""}</option>)}
            </select>
            <button type="button" style={btn("#EAE7DF", "#161816")} onClick={load}>↻</button>
          </div>
          {err ? <div style={{ color: "#991B1B", fontSize: 13, fontWeight: 700 }}>{err}</div> : null}
          {items && items.length === 0 ? <div style={{ fontSize: 13, color: "#6B7169" }}>No agent / admin activity yet.</div> : null}
          {(items || []).map((i) => (
            <div key={i.id} style={{ borderTop: `1px solid ${BORDER}`, padding: "9px 0", fontSize: 13, lineHeight: 1.45 }}>
              <div style={{ fontWeight: 800 }}>
                <span style={{ background: i.by && i.by.role === "admin" ? "#161816" : "#FFF6DA", color: i.by && i.by.role === "admin" ? "#fff" : "#7A5A12", borderRadius: 999, padding: "2px 9px", fontSize: 11, marginRight: 6 }}>{i.by ? `${i.by.name}${i.by.code && i.by.role !== "admin" ? ` · ${i.by.code}` : ""}` : "?"}</span>
                {i.direction === "sent" ? `${i.profile} → ${i.partner}` : `${i.partner} → ${i.profile}`}
              </div>
              {i.text ? <div style={{ color: "#3B3F3A" }}>“{i.text}”</div> : null}
              {i.status ? <div style={{ color: "#6B7169" }}>Status: {i.status}</div> : null}
              <div style={{ color: "#6B7169", fontSize: 11 }}>{new Date(i.at).toLocaleString()}</div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default function AdminAgents() {
  const [agents, setAgents] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [msg, setMsg] = useState({ t: "", ok: true });
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(null);

  const load = useCallback(async () => {
    try { const r = await apiFetch("/agent/admin/agents"); const d = await r.json(); if (r.ok) setAgents(d.agents || []); else setMsg({ t: d.error || "Could not load", ok: false }); }
    catch { setMsg({ t: "Network error", ok: false }); }
  }, []);
  useEffect(() => { load(); }, [load]);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const create = async () => {
    setBusy(true); setMsg({ t: "", ok: true });
    try {
      const r = await apiFetch("/agent/admin/agents", { method: "POST", body: JSON.stringify({ ...form, max_profiles: form.max_profiles ? Number(form.max_profiles) : null }) });
      const d = await r.json();
      if (!r.ok) setMsg({ t: d.error || "Failed", ok: false }); else { setMsg({ t: "Agent created ✅ — share the email & password privately. Status is Pending until you verify.", ok: true }); setForm(EMPTY); load(); }
    } catch { setMsg({ t: "Network error", ok: false }); }
    setBusy(false);
  };
  const patch = async (a, body) => { const r = await apiFetch(`/agent/admin/agents/${a.id}`, { method: "PATCH", body: JSON.stringify(body) }); if (r.ok) load(); };
  const viewId = async (a) => { const r = await apiFetch(`/agent/admin/agents/${a.id}/id-proof`); const d = await r.json().catch(() => ({})); if (r.ok) window.open(d.url, "_blank", "noopener"); else setMsg({ t: d.error || "Cannot open", ok: false }); };
  const reject = (a) => { const v = window.prompt("Reason for rejecting:", ""); if (v === null) return; patch(a, { agent_status: "rejected", reason: v }); };
  const changeLimit = (a) => { const v = window.prompt("Max profiles for this agent (blank = unlimited):", a.agent_max_profiles || ""); if (v === null) return; patch(a, { max_profiles: v === "" ? null : Number(v) }); };
  const f = (l, n) => <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#6B7169" }}>{l}<div style={{ marginTop: 4 }}>{n}</div></label>;

  return (
    <div data-vg-skip="1" style={{ background: "#FBF9F4", minHeight: "70vh", padding: "88px 16px 120px", fontFamily: "'Plus Jakarta Sans',sans-serif", color: "#161816" }}>
      <div style={{ maxWidth: 860, margin: "0 auto" }}>
        <h1 style={{ fontFamily: "'Catamaran',sans-serif", fontSize: 28, margin: "0 0 14px" }}>🤝 Agents / Brokers</h1>
        <HelpRequests />
        <ActivityLog agents={agents} />
        {msg.t ? <div style={{ ...card, marginBottom: 12, color: msg.ok ? G : "#991B1B", fontWeight: 700, fontSize: 13 }}>{msg.t}</div> : null}
        <div style={{ ...card, marginBottom: 16 }}>
          <div style={{ fontWeight: 800, marginBottom: 10 }}>➕ Create new agent</div>
          <div style={{ display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))" }}>
            {f("Name *", <input style={inp} value={form.name} onChange={set("name")} />)}
            {f("Login email *", <input style={inp} type="email" value={form.email} onChange={set("email")} />)}
            {f("Password * (8+, letter & number)", <input style={inp} type="text" value={form.password} onChange={set("password")} />)}
            {f("Mobile * (10 digits)", <input style={inp} inputMode="numeric" value={form.mobile} onChange={set("mobile")} maxLength={10} />)}
            {f("City *", <input style={inp} value={form.city} onChange={set("city")} />)}
            {f("Business / agency (optional)", <input style={inp} value={form.business} onChange={set("business")} />)}
            {f("Max profiles (blank = unlimited)", <input style={inp} inputMode="numeric" value={form.max_profiles} onChange={set("max_profiles")} />)}
            {f("Note", <input style={inp} value={form.note} onChange={set("note")} />)}
          </div>
          <button type="button" style={{ ...btn(), marginTop: 12, padding: "11px 18px", opacity: busy ? 0.6 : 1 }} disabled={busy} onClick={create}>{busy ? "Creating…" : "Create agent"}</button>
        </div>
        <div style={{ display: "grid", gap: 10 }}>
          {agents.length === 0 ? <div style={card}>No agents yet.</div> : agents.map((a) => (
            <div key={a.id} style={card}>
              <div style={{ fontWeight: 800 }}><span style={{ background: "#05451F", color: "#fff", borderRadius: 8, padding: "2px 8px", fontSize: 12, marginRight: 6 }}>{a.agent_code || "—"}</span>{a.name} <span style={{ fontSize: 12, color: (STC[a.agent_status] || STC.pending)[1] }}>{(STC[a.agent_status] || STC.pending)[0]}</span> {a.is_suspended ? <span style={{ color: "#991B1B", fontSize: 12 }}>· suspended</span> : null}</div>
              <div style={{ fontSize: 12, color: "#6B7169" }}>{a.email}{a.mobile ? ` · ${a.mobile}` : ""}</div>
              <div style={{ fontSize: 12, marginTop: 4, color: "#161816" }}>📍 {a.agent_city || "—"}{a.agent_business ? ` · ${a.agent_business}` : ""} · 🪪 {a.agent_id_type ? `${a.agent_id_type} ••••${a.agent_id_last4 || ""}` : "ID details not filled"}{a.has_id_proof ? " · photo ✓" : " · no photo"}</div>
              {a.agent_reject_reason ? <div style={{ fontSize: 12, color: "#991B1B" }}>Rejected: {a.agent_reject_reason}</div> : null}
              <div style={{ fontSize: 12, marginTop: 4 }}>👥 {a.profiles} profiles{a.agent_max_profiles ? ` / limit ${a.agent_max_profiles}` : " (no limit)"}{a.agent_note ? ` · ${a.agent_note}` : ""}</div>
              <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
                {a.has_id_proof ? <button type="button" style={btn("#fff", G)} onClick={() => viewId(a)}>🪪 View ID</button> : null}
                {a.agent_status !== "verified" ? <button type="button" style={btn()} onClick={() => patch(a, { agent_status: "verified" })}>✅ Verify</button> : <button type="button" style={btn("#fff", "#B8862B")} onClick={() => patch(a, { agent_status: "pending" })}>Un-verify</button>}
                {a.agent_status !== "rejected" ? <button type="button" style={btn("#fff", "#991B1B")} onClick={() => reject(a)}>Reject</button> : null}
                <button type="button" style={btn()} onClick={() => setOpen(open === a.id ? null : a.id)}>{open === a.id ? "Close" : "⚙ Rules & plan"}</button>
                <button type="button" style={btn()} onClick={() => changeLimit(a)}>Set limit</button>
                <button type="button" style={btn(a.is_suspended ? G : "#fff", a.is_suspended ? "#fff" : "#991B1B")} onClick={() => patch(a, { is_suspended: !a.is_suspended })}>{a.is_suspended ? "Unsuspend" : "Suspend"}</button>
              </div>
              {open === a.id ? <RulesPanel agent={a} onDone={load} /> : null}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
