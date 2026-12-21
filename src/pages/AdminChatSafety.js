import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { toast } from "../utils/toast";
import { adminApiFetch } from "../utils/api";

const CAT_LABEL = {
  abuse: "Abuse",
  threat: "Threat",
  sexual: "Sexual",
  sexual_soft: "Sensitive",
  scam: "Scam",
  spam: "Spam",
  ai: "AI",
  reported: "Reported",
  split_number: "Split number",
  image_nudity: "Photo: nudity",
  image_contact: "Photo: contact",
};

function when(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}

const card = { background: "#fff", border: "1px solid #E5E7EB", borderRadius: 16, padding: 14, marginBottom: 12, boxShadow: "0 1px 3px rgba(0,0,0,.05)" };
const pill = (bg, fg) => ({ display: "inline-block", padding: "2px 9px", borderRadius: 999, background: bg, color: fg, fontSize: 11, fontWeight: 700, marginRight: 6 });
const btn = (bg, fg) => ({ border: "none", borderRadius: 999, padding: "8px 14px", background: bg, color: fg, fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" });

export default function AdminChatSafety() {
  const [tab, setTab] = useState("new");
  const [flags, setFlags] = useState([]);
  const [mutes, setMutes] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      if (tab === "muted") {
        const r = await adminApiFetch("/messages/admin/mutes");
        const d = await r.json();
        setMutes(d.mutes || []);
      } else {
        const r = await adminApiFetch(`/messages/admin/flags?status=${tab}`);
        const d = await r.json();
        setFlags(d.flags || []);
      }
    } catch (e) {
      toast.error("Load failed");
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => {
    load();
  }, [load]);

  const setStatus = async (id, status) => {
    const r = await adminApiFetch(`/messages/admin/flags/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });
    if (r.ok) {
      setFlags((f) => f.filter((x) => x.id !== id));
    } else toast.error("Failed");
  };

  const muteUser = async (userId, hours, label) => {
    if (!window.confirm(`${label}?`)) return;
    const r = await adminApiFetch("/messages/admin/mute", { method: "POST", body: JSON.stringify({ user_id: userId, hours, reason: "admin" }) });
    if (r.ok) toast.success("Done");
    else toast.error("Failed");
  };

  const unmute = async (userId) => {
    const r = await adminApiFetch(`/messages/admin/mute/${userId}`, { method: "DELETE" });
    if (r.ok) {
      setMutes((m) => m.filter((x) => x.user_id !== userId));
      toast.success("Unmuted");
    } else toast.error("Failed");
  };

  const tabBtn = (id, label) => (
    <button
      key={id}
      onClick={() => setTab(id)}
      style={{ ...btn(tab === id ? "#0A6B34" : "#F3F4F6", tab === id ? "#fff" : "#374151"), marginRight: 8, marginBottom: 6 }}
    >
      {label}
    </button>
  );

  return (
    <div style={{ maxWidth: 760, margin: "0 auto", padding: "16px 16px 80px", background: "#fff", minHeight: "100vh" }}>
      <Link to="/admin" style={{ color: "#0A6B34", fontWeight: 700, fontSize: 13, textDecoration: "none" }}>
        ← Admin
      </Link>
      <h1 style={{ fontSize: 22, margin: "10px 0 4px" }}>🛡️ Chat Safety</h1>
      <p style={{ color: "#6B7280", fontSize: 13, margin: "0 0 14px" }}>Blocked / flagged / reported chat messages.</p>

      <div style={{ marginBottom: 14 }}>
        {tabBtn("new", "New")}
        {tabBtn("reviewed", "Reviewed")}
        {tabBtn("dismissed", "Dismissed")}
        {tabBtn("muted", "Muted users")}
      </div>

      {loading ? (
        <p style={{ color: "#6B7280" }}>Loading…</p>
      ) : tab === "muted" ? (
        mutes.length === 0 ? (
          <p style={{ color: "#6B7280" }}>Yaarum mute-la illai.</p>
        ) : (
          mutes.map((m) => (
            <div key={m.user_id} style={card}>
              <div style={{ fontWeight: 700 }}>{m.name || m.user_id}</div>
              <div style={{ fontSize: 12, color: "#6B7280", margin: "4px 0 10px" }}>
                {new Date(m.until).getFullYear() > 2100 ? "Chat ban (permanent)" : `Until ${when(m.until)}`} · {m.reason || ""}
              </div>
              <button style={btn("#0A6B34", "#fff")} onClick={() => unmute(m.user_id)}>
                Unmute
              </button>
            </div>
          ))
        )
      ) : flags.length === 0 ? (
        <p style={{ color: "#6B7280" }}>Onnum illai 🎉</p>
      ) : (
        flags.map((f) => (
          <div key={f.id} style={card}>
            <div style={{ marginBottom: 6 }}>
              <span style={pill(f.action === "blocked" ? "#FEE2E2" : "#FEF3C7", f.action === "blocked" ? "#B91C1C" : "#92400E")}>
                {f.action === "blocked" ? "Blocked" : "Flagged"}
              </span>
              {String(f.categories || "")
                .split(",")
                .filter(Boolean)
                .map((c) => (
                  <span key={c} style={pill("#E8F5EE", "#0A6B34")}>
                    {CAT_LABEL[c] || c}
                  </span>
                ))}
              <span style={{ fontSize: 11, color: "#9CA3AF" }}>{when(f.created_at)}</span>
            </div>
            <div style={{ fontSize: 13, marginBottom: 6 }}>
              <b>{f.sender_name || "Unknown"}</b> → {f.receiver_name || "Unknown"}
            </div>
            <div style={{ background: "#F9FAFB", border: "1px solid #E5E7EB", borderRadius: 10, padding: "8px 10px", fontSize: 13, wordBreak: "break-word", marginBottom: 10 }}>
              {f.excerpt}
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {f.sender_id && (
                <>
                  <button style={btn("#FEF3C7", "#92400E")} onClick={() => muteUser(f.sender_id, 24, "Mute sender for 24h")}>
                    Mute 24h
                  </button>
                  <button style={btn("#FEE2E2", "#B91C1C")} onClick={() => muteUser(f.sender_id, 0, "Chat-ban this sender (permanent)")}>
                    Chat ban
                  </button>
                </>
              )}
              {tab === "new" && (
                <>
                  <button style={btn("#E8F5EE", "#0A6B34")} onClick={() => setStatus(f.id, "reviewed")}>
                    Reviewed
                  </button>
                  <button style={btn("#F3F4F6", "#374151")} onClick={() => setStatus(f.id, "dismissed")}>
                    Dismiss
                  </button>
                </>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
