import React, { useCallback, useEffect, useState } from "react";
import { apiFetch } from "../utils/api";

const G = "#0A6B34", BORDER = "#EAE7DF";
const card = { background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 16, padding: 14 };
const inp = { width: "100%", boxSizing: "border-box", height: 42, borderRadius: 10, border: `1px solid ${BORDER}`, padding: "0 12px", fontSize: 14, fontFamily: "inherit", background: "#fff", color: "#161816" };
const btn = (bg = G, fg = "#fff") => ({ border: 0, background: bg, color: fg, fontWeight: 800, borderRadius: 999, padding: "8px 13px", cursor: "pointer", fontFamily: "inherit", fontSize: 12 });
const EMPTY = { name: "", email: "", password: "", mobile: "", max_profiles: "", note: "" };

export default function AdminAgents() {
  const [agents, setAgents] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [msg, setMsg] = useState({ t: "", ok: true });
  const [busy, setBusy] = useState(false);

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
      if (!r.ok) setMsg({ t: d.error || "Failed", ok: false }); else { setMsg({ t: "Agent created ✅ — share the email & password with them privately.", ok: true }); setForm(EMPTY); load(); }
    } catch { setMsg({ t: "Network error", ok: false }); }
    setBusy(false);
  };
  const patch = async (a, body) => { const r = await apiFetch(`/agent/admin/agents/${a.id}`, { method: "PATCH", body: JSON.stringify(body) }); if (r.ok) load(); };
  const changeLimit = (a) => { const v = window.prompt("Max profiles for this agent (blank = unlimited):", a.agent_max_profiles || ""); if (v === null) return; patch(a, { max_profiles: v === "" ? null : Number(v) }); };
  const f = (l, n) => <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#6B7169" }}>{l}<div style={{ marginTop: 4 }}>{n}</div></label>;

  return (
    <div data-vg-skip="1" style={{ background: "#FBF9F4", minHeight: "70vh", padding: "88px 16px 120px", fontFamily: "'Plus Jakarta Sans',sans-serif", color: "#161816" }}>
      <div style={{ maxWidth: 860, margin: "0 auto" }}>
        <h1 style={{ fontFamily: "'Catamaran',sans-serif", fontSize: 28, margin: "0 0 14px" }}>🤝 Agents / Brokers</h1>
        {msg.t ? <div style={{ ...card, marginBottom: 12, color: msg.ok ? G : "#991B1B", fontWeight: 700, fontSize: 13 }}>{msg.t}</div> : null}
        <div style={{ ...card, marginBottom: 16 }}>
          <div style={{ fontWeight: 800, marginBottom: 10 }}>➕ Create new agent</div>
          <div style={{ display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))" }}>
            {f("Name *", <input style={inp} value={form.name} onChange={set("name")} />)}
            {f("Login email *", <input style={inp} type="email" value={form.email} onChange={set("email")} />)}
            {f("Password * (8+, letter & number)", <input style={inp} type="text" value={form.password} onChange={set("password")} />)}
            {f("Mobile", <input style={inp} value={form.mobile} onChange={set("mobile")} maxLength={10} />)}
            {f("Max profiles (blank = unlimited)", <input style={inp} inputMode="numeric" value={form.max_profiles} onChange={set("max_profiles")} />)}
            {f("Note", <input style={inp} value={form.note} onChange={set("note")} />)}
          </div>
          <button type="button" style={{ ...btn(), marginTop: 12, padding: "11px 18px", opacity: busy ? 0.6 : 1 }} disabled={busy} onClick={create}>{busy ? "Creating…" : "Create agent"}</button>
        </div>
        <div style={{ display: "grid", gap: 10 }}>
          {agents.length === 0 ? <div style={card}>No agents yet.</div> : agents.map((a) => (
            <div key={a.id} style={card}>
              <div style={{ fontWeight: 800 }}>{a.name} {a.is_suspended ? <span style={{ color: "#991B1B", fontSize: 12 }}>· suspended</span> : null}</div>
              <div style={{ fontSize: 12, color: "#6B7169" }}>{a.email}{a.mobile ? ` · ${a.mobile}` : ""}</div>
              <div style={{ fontSize: 12, marginTop: 4 }}>👥 {a.profiles} profiles{a.agent_max_profiles ? ` / limit ${a.agent_max_profiles}` : " (no limit)"}{a.agent_note ? ` · ${a.agent_note}` : ""}</div>
              <div style={{ display: "flex", gap: 6, marginTop: 8, flexWrap: "wrap" }}>
                <button type="button" style={btn()} onClick={() => changeLimit(a)}>Set limit</button>
                <button type="button" style={btn(a.is_suspended ? G : "#fff", a.is_suspended ? "#fff" : "#991B1B")} onClick={() => patch(a, { is_suspended: !a.is_suspended })}>{a.is_suspended ? "Unsuspend" : "Suspend"}</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
