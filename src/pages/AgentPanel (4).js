import React, { useCallback, useEffect, useRef, useState } from "react";
import { apiFetch } from "../utils/api";
import supabase, { setActAs } from "../supabaseClient";
import { useCommunities } from "../utils/communities";
import QuickFill from "../components/QuickFill";

const G = "#0A6B34", INK = "#161816", BORDER = "#EAE7DF";
const card = { background: "#fff", border: `1px solid ${BORDER}`, borderRadius: 16, padding: 14 };
const inp = { width: "100%", boxSizing: "border-box", height: 42, borderRadius: 10, border: `1px solid ${BORDER}`, padding: "0 12px", fontSize: 14, fontFamily: "inherit", background: "#fff", color: INK };
const btn = (bg = G, fg = "#fff") => ({ border: bg === "#fff" ? `1px solid ${BORDER}` : 0, background: bg, color: fg, fontWeight: 800, borderRadius: 999, padding: "9px 14px", cursor: "pointer", fontFamily: "inherit", fontSize: 12, textDecoration: "none", display: "inline-block" });
const EMPTY = { name: "", gender: "female", dob: "", marital_status: "Never Married", religion: "Hindu", community: "", mother_tongue: "Tamil", education: "", occupation: "", income: "", location: "", mobile: "", rasi: "", bio: "", profile_for: "Client", consent: false };

// do one request AS a managed profile (the server checks the agent owns it)
const asProfile = (profileId, path, options = {}) => apiFetch(path, { ...options, headers: { ...(options.headers || {}), "X-Act-As": profileId } });
const ago = (t) => { if (!t) return ""; const m = Math.max(0, Math.round((Date.now() - new Date(t).getTime()) / 60000)); return m < 1 ? "now" : m < 60 ? `${m}m` : m < 1440 ? `${Math.round(m / 60)}h` : `${Math.round(m / 1440)}d`; };
const waLink = (m) => `https://wa.me/91${m}`;

function Avatar({ p, size = 46 }) {
  return (
    <div style={{ width: size, height: size, borderRadius: 14, background: "#E8F5EE", overflow: "hidden", flex: `0 0 ${size}px`, display: "grid", placeItems: "center", fontSize: size * 0.45 }}>
      {p && p.photo_url ? <img src={p.photo_url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : (p && p.gender === "male" ? "👨" : "👩")}
    </div>
  );
}

function ContactButtons({ person }) {
  if (!person) return null;
  if (person.mobile) return (<><a href={`tel:${person.mobile}`} style={btn()}>📞 Call {person.mobile}</a><a href={waLink(person.mobile)} target="_blank" rel="noreferrer" style={btn("#fff", "#128C7E")}>WhatsApp</a></>);
  return <span style={{ fontSize: 11, color: "#6B7169", alignSelf: "center" }}>{person.contact_locked === "plan" ? "🔒 Contact needs the 'contact access' permission" : "🔒 Member keeps contact private"}</span>;
}

/* one chat: managed profile <-> other member, sent as that profile */
function Thread({ profileId, profileName, other, onBack, onChanged }) {
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState("");
  const [err, setErr] = useState("");
  const endRef = useRef(null);
  const load = useCallback(async () => {
    try {
      const r = await asProfile(profileId, `/messages/chat/${profileId}/${other.id}`); const d = await r.json();
      if (r.ok) { setMsgs(d.messages || []); asProfile(profileId, `/messages/mark-read/${profileId}/${other.id}`, { method: "PATCH" }).then(() => onChanged && onChanged()).catch(() => {}); }
      else setErr(d.error || "Could not load chat");
    } catch { setErr("Network error"); }
  }, [profileId, other.id, onChanged]);
  useEffect(() => { load(); const t = setInterval(load, 8000); return () => clearInterval(t); }, [load]);
  useEffect(() => { if (endRef.current) endRef.current.scrollIntoView({ block: "end" }); }, [msgs.length]);
  const send = async () => {
    const t = text.trim(); if (!t) return; setText(""); setErr("");
    const r = await asProfile(profileId, "/messages/send", { method: "POST", body: JSON.stringify({ receiver_id: other.id, text: t }) });
    if (!r.ok) { const d = await r.json().catch(() => ({})); setErr(d.error || "Could not send"); setText(t); } else load();
  };
  return (
    <div style={card}>
      <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 10 }}>
        <button type="button" style={btn("#fff", G)} onClick={onBack}>← Back</button>
        <div style={{ fontSize: 13 }}><b>{other.name}</b> <span style={{ color: "#6B7169" }}>chatting with</span> <b style={{ color: G }}>{profileName}</b></div>
      </div>
      <div style={{ height: 320, overflowY: "auto", background: "#FBF9F4", borderRadius: 12, padding: 10, display: "flex", flexDirection: "column", gap: 6 }}>
        {msgs.length === 0 ? <div style={{ color: "#6B7169", fontSize: 13, margin: "auto" }}>No messages yet. Say hello 👋</div> : msgs.map((m) => {
          const mine = m.sender_id === profileId;
          return (
            <div key={m.id || m.timestamp} style={{ alignSelf: mine ? "flex-end" : "flex-start", maxWidth: "80%", background: mine ? G : "#fff", color: mine ? "#fff" : INK, border: mine ? 0 : `1px solid ${BORDER}`, borderRadius: 14, padding: "8px 12px", fontSize: 14 }}>
              {m.image_url ? <img src={m.image_url} alt="" style={{ maxWidth: "100%", borderRadius: 8 }} /> : m.text}
              <div style={{ fontSize: 10, opacity: 0.7, marginTop: 2 }}>{ago(m.timestamp)}</div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>
      {err ? <div style={{ color: "#991B1B", fontSize: 12, fontWeight: 700, marginTop: 6 }}>{err}</div> : null}
      <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
        <input style={inp} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") send(); }} placeholder={`Message as ${profileName}…`} maxLength={1000} />
        <button type="button" style={btn()} onClick={send}>Send</button>
      </div>
    </div>
  );
}


// ---- agent's own minimum details (security) ----
const STATUS = { verified: ["✅ Verified", "#0A6B34"], pending: ["⏳ Waiting for admin approval", "#B8862B"], rejected: ["❌ Rejected", "#991B1B"] };
function MyDetails({ onChanged }) {
  const [me, setMe] = useState(null);
  const [types, setTypes] = useState([]);
  const [f, setF] = useState({ business: "", city: "", address: "", id_type: "Aadhaar", id_last4: "", mobile: "" });
  const [note, setNote] = useState({ t: "", ok: true });
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    try {
      const r = await apiFetch("/agent/me"); const d = await r.json();
      if (!r.ok) { setNote({ t: d.error || "Could not load", ok: false }); return; }
      setMe(d.me); setTypes(d.idTypes || []);
      setF({ business: d.me.agent_business || "", city: d.me.agent_city || "", address: d.me.agent_address || "", id_type: d.me.agent_id_type || "Aadhaar", id_last4: d.me.agent_id_last4 || "", mobile: d.me.mobile || "" });
    } catch { setNote({ t: "Network error", ok: false }); }
  }, []);
  useEffect(() => { load(); }, [load]);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  const save = async () => {
    setBusy(true); setNote({ t: "", ok: true });
    try {
      const r = await apiFetch("/agent/me", { method: "PUT", body: JSON.stringify(f) }); const d = await r.json().catch(() => ({}));
      setNote(r.ok ? { t: "Saved ✅ — admin will verify you.", ok: true } : { t: d.error || "Save failed", ok: false });
      if (r.ok) { load(); onChanged(); }
    } catch { setNote({ t: "Network error", ok: false }); }
    setBusy(false);
  };
  const pick = async (e) => {
    const file = e.target.files && e.target.files[0]; e.target.value = ""; if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp", "application/pdf"].includes(file.type)) { setNote({ t: "Choose a JPG, PNG, WEBP or PDF", ok: false }); return; }
    if (file.size > 8 * 1024 * 1024) { setNote({ t: "File too big (max 8 MB)", ok: false }); return; }
    setBusy(true); setNote({ t: "", ok: true });
    try {
      const r = await apiFetch("/agent/me/id-upload-url", { method: "POST", body: JSON.stringify({ mime: file.type }) }); const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Could not start upload");
      const up = await supabase.storage.from("agent-kyc").uploadToSignedUrl(d.path, d.token, file, { contentType: file.type });
      if (up.error) throw new Error(up.error.message || "Upload failed");
      const c = await apiFetch("/agent/me/id-confirm", { method: "POST", body: JSON.stringify({ path: d.path }) });
      if (!c.ok) throw new Error("Could not save");
      setNote({ t: "ID proof uploaded ✅", ok: true }); load(); onChanged();
    } catch (er) { setNote({ t: er.message || "Upload failed", ok: false }); }
    setBusy(false);
  };
  if (!me) return <div style={card}>{note.t || "Loading…"}</div>;
  const st = STATUS[me.agent_status] || STATUS.pending;
  const lab = (l, n) => <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#6B7169" }}>{l}<div style={{ marginTop: 4 }}>{n}</div></label>;
  return (
    <div style={card}>
      <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <div style={{ background: "#05451F", color: "#fff", borderRadius: 12, padding: "8px 14px", fontWeight: 800, letterSpacing: 1 }}>{me.agent_code || "—"}</div>
        <div><div style={{ fontWeight: 800 }}>{me.name}</div><div style={{ fontSize: 12, color: st[1], fontWeight: 800 }}>{st[0]}</div></div>
      </div>
      {me.agent_status === "rejected" && me.agent_reject_reason ? <div style={{ marginTop: 8, fontSize: 13, color: "#991B1B" }}>Reason: {me.agent_reject_reason}. Correct the details and save again.</div> : null}
      <div style={{ fontSize: 12, color: "#6B7169", margin: "10px 0" }}>Only the minimum details are asked. Do NOT type your full ID number — only the last 4 characters. Verified agents can create profiles.</div>
      <div style={{ display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))" }}>
        {lab("Mobile *", <input style={inp} inputMode="numeric" maxLength={10} value={f.mobile} onChange={set("mobile")} />)}
        {lab("City *", <input style={inp} value={f.city} onChange={set("city")} />)}
        {lab("Business / agency name (optional)", <input style={inp} value={f.business} onChange={set("business")} />)}
        {lab("Address (optional)", <input style={inp} value={f.address} onChange={set("address")} />)}
        {lab("ID type *", <select style={inp} value={f.id_type} onChange={set("id_type")}>{types.map((t) => <option key={t}>{t}</option>)}</select>)}
        {lab("ID — last 4 characters only *", <input style={inp} maxLength={4} value={f.id_last4} onChange={set("id_last4")} placeholder="e.g. 4821" />)}
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12, alignItems: "center" }}>
        <button type="button" style={{ ...btn(), opacity: busy ? 0.6 : 1 }} disabled={busy} onClick={save}>{busy ? "Please wait…" : "💾 Save details"}</button>
        <label style={{ ...btn("#fff", G), opacity: busy ? 0.6 : 1 }}>
          {me.has_id_proof ? "🔄 Replace ID photo" : "⬆ Upload ID photo *"}
          <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={pick} disabled={busy} style={{ display: "none" }} />
        </label>
        {me.has_id_proof ? <span style={{ fontSize: 12, color: G, fontWeight: 700 }}>✓ ID photo uploaded (only admin can see it)</span> : null}
      </div>
      {note.t ? <div style={{ marginTop: 8, fontSize: 13, fontWeight: 700, color: note.ok ? G : "#991B1B" }}>{note.t}</div> : null}
    </div>
  );
}

export default function AgentPanel() {
  const { communities } = useCommunities();
  const [tab, setTab] = useState("overview");
  const [data, setData] = useState({ profiles: [], report: null, rules: {} });
  const [inbox, setInbox] = useState(null);
  const [convs, setConvs] = useState([]);
  const [filter, setFilter] = useState("pending");
  const [thread, setThread] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY);
  const [msg, setMsg] = useState({ t: "", ok: true });
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState(null);

  const load = useCallback(async () => {
    try {
      const [a, b, c] = await Promise.all([apiFetch("/agent/profiles"), apiFetch("/agent/inbox"), apiFetch("/agent/conversations")]);
      const da = await a.json(); if (a.ok) setData(da); else setMsg({ t: da.error || "Could not load", ok: false });
      const db = await b.json(); if (b.ok) setInbox(db);
      const dc = await c.json(); if (c.ok) setConvs(dc.conversations || []);
    } catch { setMsg({ t: "Network error", ok: false }); }
    setLoading(false);
  }, []);
  useEffect(() => { setActAs(null); load(); const t = setInterval(load, 30000); return () => clearInterval(t); }, [load]);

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
  const respond = async (i, status) => {
    const r = await asProfile(i.profile.id, `/interests/respond/${i.id}`, { method: "PATCH", body: JSON.stringify({ status }) });
    const d = await r.json().catch(() => ({}));
    setMsg(r.ok ? { t: status === "accepted" ? `Accepted for ${i.profile.name} ✅` : "Declined", ok: true } : { t: d.error || "Could not update", ok: false });
    load();
  };
  const answerContact = async (c, status) => {
    const r = await asProfile(c.profile.id, `/contact-requests/respond/${c.id}`, { method: "PUT", body: JSON.stringify({ status }) });
    const d = await r.json().catch(() => ({}));
    setMsg(r.ok ? { t: status === "approved" ? "Contact approved ✅" : "Denied", ok: true } : { t: d.error || "Could not update", ok: false });
    load();
  };
  const openChat = (profile, other) => { setThread({ profileId: profile.id, profileName: profile.name, other }); setTab("messages"); };

  const rep = data.report;
  const R = data.rules || {};
  const can = (k) => R[k] !== false;
  const T = (inbox && inbox.totals) || { pending: 0, unread: 0, contact: 0, matches: 0 };
  const unreadFor = (pid, oid) => (inbox && inbox.unread && inbox.unread[`${pid}|${oid}`]) || 0;
  const tabBtn = (k, label, badge) => (
    <button type="button" onClick={() => { setTab(k); if (k !== "messages") setThread(null); }} style={{ ...btn(tab === k ? G : "#fff", tab === k ? "#fff" : G), border: `1px solid ${G}`, position: "relative" }}>
      {label}{badge ? <span style={{ background: "#B8862B", color: "#fff", borderRadius: 999, padding: "1px 7px", marginLeft: 6, fontSize: 11 }}>{badge}</span> : null}
    </button>
  );
  const field = (label, node) => <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: "#6B7169" }}>{label}<div style={{ marginTop: 4 }}>{node}</div></label>;

  const ints = ((inbox && inbox.interests) || []).filter((i) => filter === "all" || i.status === filter);
  const empty = (t) => <div style={card}>{t}</div>;

  return (
    <div data-vg-skip="1" style={{ background: "#FBF9F4", minHeight: "70vh", padding: "88px 16px 120px", color: INK, fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        <h1 style={{ fontFamily: "'Catamaran',sans-serif", fontSize: 28, margin: "0 0 4px" }}>🤝 Agent Panel</h1>
        <p style={{ margin: "0 0 14px", color: "#6B7169", fontSize: 13 }}>{data.agent && data.agent.code ? <b style={{ color: G }}>{data.agent.code} · </b> : null}All your clients' interests, chats and calls in one place. No need to switch profiles.</p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
          {tabBtn("overview", "🏠 Overview")}
          {tabBtn("interests", "💌 Interests", T.pending + T.contact)}
          {tabBtn("messages", "💬 Messages", T.unread)}
          {tabBtn("calls", "📞 Calls", T.matches)}
          {tabBtn("profiles", "👥 Profiles")}
          {can("create_profiles") ? tabBtn("add", "➕ Add") : null}
          {tabBtn("report", "📊 Report")}
          {tabBtn("me", "🪪 My details")}
        </div>
        {msg.t ? <div style={{ ...card, marginBottom: 12, color: msg.ok ? G : "#991B1B", fontWeight: 700, fontSize: 13 }}>{msg.t}</div> : null}

        {data.agent && data.agent.status !== "verified" && tab !== "me" ? (
          <div style={{ ...card, marginBottom: 12, background: "#FFF8E6", borderColor: "#E9D59B", fontSize: 13 }}>
            ⏳ Your account is <b>not verified yet</b>, so you cannot create profiles. <button type="button" style={{ ...btn(), marginLeft: 6 }} onClick={() => setTab("me")}>Fill my details</button>
          </div>
        ) : null}
        {tab === "me" ? <MyDetails onChanged={load} /> : null}

        {tab === "overview" ? (
          loading ? empty("Loading…") : (
            <div style={{ display: "grid", gap: 10 }}>
              <div style={{ display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))" }}>
                {[["💌 New interests", T.pending, "interests"], ["💬 Unread messages", T.unread, "messages"], ["🔓 Contact requests", T.contact, "interests"], ["🤝 Matches to call", T.matches, "calls"], ["👥 Profiles", data.profiles.length, "profiles"]].map(([l, v, to]) => (
                  <button key={l} type="button" onClick={() => setTab(to)} style={{ ...card, textAlign: "left", cursor: "pointer", fontFamily: "inherit" }}>
                    <div style={{ fontSize: 12, color: "#6B7169", fontWeight: 700 }}>{l}</div><div style={{ fontSize: 28, fontWeight: 800, color: v ? "#B8862B" : G }}>{v}</div>
                  </button>
                ))}
              </div>
              {T.pending > 0 ? (
                <div style={card}>
                  <div style={{ fontWeight: 800, marginBottom: 8 }}>⏳ Waiting for your answer</div>
                  {((inbox && inbox.interests) || []).filter((i) => i.status === "pending").slice(0, 3).map((i) => (
                    <div key={i.id} style={{ display: "flex", gap: 10, alignItems: "center", padding: "6px 0", borderTop: `1px solid ${BORDER}` }}>
                      <Avatar p={i.sender} size={38} />
                      <div style={{ flex: 1, fontSize: 13 }}><b>{i.sender && i.sender.name}</b> → <b style={{ color: G }}>{i.profile.name}</b></div>
                      <button type="button" style={btn()} onClick={() => setTab("interests")}>Open</button>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          )
        ) : null}

        {tab === "interests" ? (
          <div style={{ display: "grid", gap: 10 }}>
            {((inbox && inbox.contactRequests) || []).length > 0 ? (
              <div style={card}>
                <div style={{ fontWeight: 800, marginBottom: 8 }}>🔓 Contact requests</div>
                {inbox.contactRequests.map((c) => (
                  <div key={c.id} style={{ display: "flex", gap: 10, alignItems: "center", padding: "8px 0", borderTop: `1px solid ${BORDER}`, flexWrap: "wrap" }}>
                    <Avatar p={c.requester} size={38} />
                    <div style={{ flex: 1, minWidth: 160, fontSize: 13 }}><b>{c.requester && c.requester.name}</b> wants the contact of <b style={{ color: G }}>{c.profile.name}</b><div style={{ fontSize: 11, color: "#6B7169" }}>{ago(c.created_at)} ago</div></div>
                    <button type="button" style={btn()} onClick={() => answerContact(c, "approved")}>✓ Approve</button>
                    <button type="button" style={btn("#fff", "#991B1B")} onClick={() => answerContact(c, "denied")}>Deny</button>
                  </div>
                ))}
              </div>
            ) : null}
            <div style={{ display: "flex", gap: 6 }}>
              {[["pending", "Waiting"], ["accepted", "Accepted"], ["declined", "Declined"], ["all", "All"]].map(([k, l]) => <button key={k} type="button" onClick={() => setFilter(k)} style={btn(filter === k ? G : "#fff", filter === k ? "#fff" : G)}>{l}</button>)}
            </div>
            {!inbox ? empty("Loading…") : ints.length === 0 ? empty("No interests here.") : ints.map((i) => (
              <div key={i.id} style={card}>
                <div style={{ display: "flex", gap: 12 }}>
                  <Avatar p={i.sender} size={56} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 800 }}>{i.sender && i.sender.name}{i.sender && i.sender.age ? `, ${i.sender.age}` : ""} {i.sender && i.sender.is_verified ? <span style={{ color: G }}>✔</span> : null}</div>
                    <div style={{ fontSize: 12, color: "#6B7169" }}>{i.sender ? [i.sender.community, i.sender.location, i.sender.occupation, i.sender.education].filter(Boolean).join(" · ") : ""}</div>
                    <div style={{ fontSize: 12, marginTop: 4 }}>sent interest to <b style={{ color: G }}>{i.profile.name}</b> · {ago(i.created_at)} ago · <b style={{ color: i.status === "pending" ? "#B8862B" : i.status === "accepted" ? G : "#991B1B" }}>{i.status}</b></div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 10 }}>
                  {i.status === "pending" && can("interests") ? (<><button type="button" style={btn()} onClick={() => respond(i, "accepted")}>✓ Accept for {i.profile.name}</button><button type="button" style={btn("#fff", "#991B1B")} onClick={() => respond(i, "declined")}>Decline</button></>) : null}
                  {i.status === "accepted" && can("chat") && i.sender ? <button type="button" style={btn()} onClick={() => openChat(i.profile, i.sender)}>💬 Message</button> : null}
                  <ContactButtons person={i.sender} />
                  {i.sender ? <a href={`/profile/${i.sender.id}`} style={btn("#fff", G)}>View profile</a> : null}
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {tab === "messages" ? (
          thread ? <Thread profileId={thread.profileId} profileName={thread.profileName} other={thread.other} onBack={() => { setThread(null); load(); }} onChanged={load} /> : (
            <div style={{ display: "grid", gap: 8 }}>
              {convs.length === 0 ? empty("No chats yet. Accept an interest, then message the family from here.") : convs.map((c) => (
                <button key={c.profile_id + c.other_id} type="button" onClick={() => setThread({ profileId: c.profile_id, profileName: c.profile_name, other: c.other })} style={{ ...card, display: "flex", gap: 12, alignItems: "center", textAlign: "left", cursor: "pointer", fontFamily: "inherit", width: "100%" }}>
                  <Avatar p={c.other} size={46} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 800, fontSize: 14 }}>{c.other.name} <span style={{ fontWeight: 600, color: "#6B7169", fontSize: 12 }}>↔ {c.profile_name}</span></div>
                    <div style={{ fontSize: 13, color: "#6B7169", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.last}</div>
                  </div>
                  <div style={{ textAlign: "right", fontSize: 11, color: "#6B7169" }}>{ago(c.at)}{c.unread ? <div style={{ background: "#B8862B", color: "#fff", borderRadius: 999, padding: "1px 8px", marginTop: 4, fontWeight: 800 }}>{c.unread}</div> : null}</div>
                </button>
              ))}
            </div>
          )
        ) : null}

        {tab === "calls" ? (
          <div style={{ display: "grid", gap: 10 }}>
            {!inbox ? empty("Loading…") : inbox.matches.length === 0 ? empty("No matches yet. When an interest is accepted, the family appears here to call.") : inbox.matches.map((m) => (
              <div key={m.profile.id + (m.other && m.other.id)} style={card}>
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                  <Avatar p={m.other} size={50} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 800 }}>{m.other && m.other.name}{m.other && m.other.age ? `, ${m.other.age}` : ""} <span style={{ color: "#6B7169", fontWeight: 600, fontSize: 12 }}>↔ {m.profile.name}</span></div>
                    <div style={{ fontSize: 12, color: "#6B7169" }}>{m.other ? [m.other.community, m.other.location, m.other.occupation].filter(Boolean).join(" · ") : ""}</div>
                  </div>
                  {unreadFor(m.profile.id, m.other && m.other.id) ? <span style={{ background: "#B8862B", color: "#fff", borderRadius: 999, padding: "2px 9px", fontSize: 11, fontWeight: 800 }}>{unreadFor(m.profile.id, m.other.id)} new</span> : null}
                </div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 10 }}>
                  <ContactButtons person={m.other} />
                  {can("chat") && m.other ? <button type="button" style={btn("#fff", G)} onClick={() => openChat(m.profile, m.other)}>💬 Message</button> : null}
                </div>
              </div>
            ))}
          </div>
        ) : null}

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
            <label style={{ display: "flex", gap: 8, alignItems: "flex-start", marginTop: 12, fontSize: 13, lineHeight: 1.4, fontWeight: 600 }}>
              <input type="checkbox" checked={!!form.consent} onChange={(e) => setForm((f) => ({ ...f, consent: e.target.checked }))} style={{ width: 20, height: 20, marginTop: 1, accentColor: G, flexShrink: 0 }} />
              <span>The profile owner / family has agreed to create this profile and let me contact members on their behalf. Members will see my name as the agent. *</span>
            </label>
            <button type="button" style={{ ...btn(), marginTop: 12, padding: "12px 20px", fontSize: 14, opacity: busy || !form.consent ? 0.6 : 1 }} disabled={busy || !form.consent} onClick={create}>{busy ? "Creating…" : "Create profile"}</button>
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
