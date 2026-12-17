import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import supabase from "../supabaseClient";
import { apiFetch } from "../utils/api";
import AssistantPrefs from "./AssistantPrefs";

const KEY = "ai_chat_v1";
const QUICK = ["Find me a match in Chennai", "How does porutham work?", "Who can see my photos?"];
const ERR = {
  ai_unavailable: "The AI assistant is not switched on for this site yet.",
  ai_off: "You turned the AI chat off. Turn it on in ⚙ settings.",
  limit: "You have reached today's chat limit. Please come back tomorrow.",
  ai_failed: "Sorry, the assistant could not answer right now. Please try again.",
};

/* ============ Floating AI matchmaker (logged-in members only) ============ */
export default function AiChat() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState("chat");
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [siteName, setSiteName] = useState("");
  const endRef = useRef(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setLoggedIn(!!(data && data.session))).catch(() => {});
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => setLoggedIn(!!session));
    return () => { try { sub.subscription.unsubscribe(); } catch { /* ignore */ } };
  }, []);

  useEffect(() => {
    try { const raw = sessionStorage.getItem(KEY); if (raw) setMsgs(JSON.parse(raw)); } catch { /* ignore */ }
    (async () => {
      try {
        const res = await apiFetch("/settings");
        if (res.ok) {
          const d = await res.json();
          const s = d.settings || {};
          if (s.home_ai_chat === "false") setHidden(true);
          setSiteName(s.site_name || "");
        }
      } catch { /* ignore */ }
    })();
  }, []);

  useEffect(() => {
    try { sessionStorage.setItem(KEY, JSON.stringify(msgs.slice(-30))); } catch { /* ignore */ }
    if (endRef.current) endRef.current.scrollIntoView({ block: "end" });
  }, [msgs, open, view]);

  const send = async (raw) => {
    const content = String(raw || "").trim();
    if (!content || busy) return;
    const next = [...msgs, { role: "user", content }];
    setMsgs(next);
    setText("");
    setBusy(true);
    try {
      const res = await apiFetch("/assistant/chat", {
        method: "POST",
        body: JSON.stringify({ messages: next.map((m) => ({ role: m.role, content: m.content })), site_name: siteName }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMsgs([...next, { role: "assistant", content: (ERR[d.error] || ERR.ai_failed) + (d.reason ? `\n(${d.reason})` : ""), error: true }]);
      } else {
        setMsgs([...next, { role: "assistant", content: d.reply, profiles: d.profiles || [], suggestions: d.suggestions || [] }]);
      }
    } catch {
      setMsgs([...next, { role: "assistant", content: ERR.ai_failed, error: true }]);
    } finally { setBusy(false); }
  };

  if (!loggedIn || hidden) return null;

  const fab = { position: "fixed", left: 14, bottom: 96, zIndex: 80, width: 54, height: 54, borderRadius: "50%", border: 0, cursor: "pointer", background: "linear-gradient(135deg,#0A6B34,#05451F)", color: "#fff", fontSize: 24, boxShadow: "0 10px 24px rgba(10,107,52,.35)" };
  const panel = { position: "fixed", left: 10, right: 10, bottom: 86, zIndex: 90, maxWidth: 420, height: "min(72vh, 560px)", display: "flex", flexDirection: "column", background: "#FBF9F4", border: "1px solid #EAE7DF", borderRadius: 22, boxShadow: "0 24px 60px rgba(0,0,0,.25)", overflow: "hidden", fontFamily: "'Plus Jakarta Sans','Inter',sans-serif", color: "#161816" };

  return (
    <>
      {!open ? <button type="button" data-vg-skip="1" style={fab} onClick={() => setOpen(true)} aria-label="Open AI matchmaker">🤖</button> : null}
      {open ? (
        <div data-vg-skip="1" style={panel} role="dialog" aria-label="AI matchmaker">
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 14px", background: "linear-gradient(135deg,#0A6B34,#05451F)", color: "#fff" }}>
            <span style={{ fontSize: 22 }}>🤖</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: "'Catamaran',sans-serif", fontWeight: 800, fontSize: 16, lineHeight: 1.1 }}>AI Matchmaker</div>
              <div style={{ fontSize: 11, opacity: 0.85 }}>Ask in Tamil, Tanglish or English</div>
            </div>
            <button type="button" onClick={() => setView(view === "chat" ? "prefs" : "chat")} aria-label="Settings" style={{ background: "rgba(255,255,255,.18)", border: 0, color: "#fff", borderRadius: 10, width: 34, height: 34, cursor: "pointer", fontSize: 16 }}>{view === "chat" ? "⚙" : "💬"}</button>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close" style={{ background: "rgba(255,255,255,.18)", border: 0, color: "#fff", borderRadius: 10, width: 34, height: 34, cursor: "pointer", fontSize: 16 }}>✕</button>
          </div>

          {view === "prefs" ? (
            <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
              <h4 style={{ margin: "0 0 6px", fontFamily: "'Catamaran',sans-serif", color: "#05451F" }}>My AI preferences</h4>
              <AssistantPrefs />
              <button type="button" onClick={() => { setMsgs([]); try { sessionStorage.removeItem(KEY); } catch { /* ignore */ } }} style={{ marginTop: 14, padding: "8px 14px", borderRadius: 999, border: "1px solid #EAE7DF", background: "#fff", cursor: "pointer", fontWeight: 700, fontSize: 12, fontFamily: "inherit" }}>🗑 Clear this chat</button>
            </div>
          ) : (
            <>
              <div style={{ flex: 1, overflowY: "auto", padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
                {msgs.length === 0 ? (
                  <div style={{ background: "#fff", border: "1px solid #EAE7DF", borderRadius: 16, padding: 12, fontSize: 13, lineHeight: 1.5 }}>
                    வணக்கம்! 👋 I can search profiles for you and answer questions about the site. Try: <i>"Nadar groom, 26-30, Madurai"</i>.
                  </div>
                ) : null}
                {msgs.map((m, i) => (
                  <div key={i} style={{ alignSelf: m.role === "user" ? "flex-end" : "flex-start", maxWidth: "88%" }}>
                    <div style={{ padding: "9px 12px", borderRadius: 16, fontSize: 13, lineHeight: 1.5, whiteSpace: "pre-wrap", background: m.role === "user" ? "#0A6B34" : "#fff", color: m.role === "user" ? "#fff" : m.error ? "#991B1B" : "#161816", border: m.role === "user" ? "0" : "1px solid #EAE7DF" }}>{m.content}</div>
                    {(m.profiles || []).length > 0 ? (
                      <div style={{ display: "grid", gap: 6, marginTop: 6 }}>
                        {m.profiles.map((p) => (
                          <Link key={p.id} to={`/profile/${p.id}`} onClick={() => setOpen(false)} style={{ display: "block", textDecoration: "none", background: "#fff", border: "1px solid #EAE7DF", borderRadius: 12, padding: "8px 10px", color: "#161816" }}>
                            <div style={{ fontWeight: 800, fontSize: 13 }}>{p.name || "Member"}{p.age ? `, ${p.age}` : ""} {p.is_verified ? <span style={{ color: "#0A6B34" }}>✔</span> : null}</div>
                            <div style={{ fontSize: 11, color: "#6B7169" }}>{[p.location, p.community, p.occupation].filter(Boolean).join(" · ")}</div>
                          </Link>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ))}
                {busy ? <div style={{ alignSelf: "flex-start", fontSize: 12, color: "#6B7169" }}>Thinking…</div> : null}
                <div ref={endRef} />
              </div>
              {(() => { const lastM = msgs[msgs.length - 1]; const chips = msgs.length === 0 ? QUICK : ((!busy && lastM && lastM.suggestions) || []); return chips.length > 0 ? (
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap", padding: "0 14px 8px" }}>
                  {chips.map((q) => <button key={q} type="button" onClick={() => send(q)} style={{ padding: "6px 11px", borderRadius: 999, border: "1px solid #0A6B34", background: "#fff", color: "#0A6B34", fontWeight: 700, fontSize: 11, cursor: "pointer", fontFamily: "inherit" }}>{q}</button>)}
                </div>
              ) : null; })()}
              <div style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: 8, padding: 10, borderTop: "1px solid #EAE7DF", background: "#fff" }}>
                <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); send(text); } }} placeholder="Type your question…" maxLength={500} style={{ flex: "1 1 0", minWidth: 0, width: "auto", boxSizing: "border-box", height: 42, borderRadius: 999, border: "1px solid #EAE7DF", padding: "0 14px", fontSize: 14, fontFamily: "inherit", outline: "none", background: "#fff", color: "#161816" }} />
                <button type="button" onClick={() => send(text)} disabled={busy || !text.trim()} style={{ flex: "0 0 62px", width: 62, height: 42, borderRadius: 999, border: 0, background: "#0A6B34", color: "#fff", fontWeight: 800, cursor: busy ? "not-allowed" : "pointer", opacity: busy || !text.trim() ? 0.6 : 1 }}>Send</button>
              </div>
            </>
          )}
        </div>
      ) : null}
    </>
  );
      }
    
