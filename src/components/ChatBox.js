import compressImage from "../utils/compressImage";
import React, { useState, useEffect, useRef } from "react";
import { useBrand } from "../utils/brand";
import { Link } from "react-router-dom";
import supabase from "../supabaseClient";
import { toast } from "../utils/toast";
import { apiFetch } from "../utils/api";
import ReportModal from "./ReportModal";
import { AgentCard, AgentChip } from "./AgentBadge";

const TYPING_TIMEOUT = 3000;
const POLL_INTERVAL = 5000;
const SCROLL_BOTTOM_THRESHOLD = 120;

function ChatBox({
  userId,
  partnerId,
  partnerName,
  partnerPhoto,
  onMessageSent,
  hideHeader = false,
  onBack,
  isMobile = false,
}) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [connStatus, setConnStatus] = useState(null);
  const [partnerOnline, setPartnerOnline] = useState(false);
  const [partnerVerified, setPartnerVerified] = useState(null);
  const [partnerNew, setPartnerNew] = useState(false);
  const [partnerAgent, setPartnerAgent] = useState(null);
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [lightboxUrl, setLightboxUrl] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [isBlocked, setIsBlocked] = useState(false);
  const [blockerId, setBlockerId] = useState(null);
  const [blockBusy, setBlockBusy] = useState(false);
  const [showScrollBtn, setShowScrollBtn] = useState(false);

  const messagesAreaRef = useRef(null);
  const fileInputRef = useRef(null);
  const typingTimerRef = useRef(null);
  const lastTypingSentRef = useRef(0);
  const pollRef = useRef(null);
  const isAtBottomRef = useRef(true);
  const initialScrollDoneRef = useRef(false);

  // ============================================================
  // SCROLL HELPERS
  // ============================================================
  const checkAtBottom = () => {
    const el = messagesAreaRef.current;
    if (!el) return true;
    return (
      el.scrollHeight - el.scrollTop - el.clientHeight < SCROLL_BOTTOM_THRESHOLD
    );
  };

  const scrollToBottom = (smooth = true) => {
    const el = messagesAreaRef.current;
    if (!el) return;
    requestAnimationFrame(() => {
      el.scrollTo({
        top: el.scrollHeight,
        behavior: smooth ? "smooth" : "auto",
      });
      setShowScrollBtn(false);
      isAtBottomRef.current = true;
    });
  };

  const handleScroll = () => {
    const atBottom = checkAtBottom();
    isAtBottomRef.current = atBottom;
    if (atBottom) setShowScrollBtn(false);
  };

  // ============================================================
  // CHECK CONNECTION STATUS
  // ============================================================
  useEffect(() => {
    async function checkConnection() {
      try {
        // 🛡️ Switched to apiFetch
        const res = await apiFetch(`/interests/status/${userId}/${partnerId}`);
        if (res.ok) {
          const data = await res.json();
          setConnStatus(data);
        } else {
          setConnStatus({ status: "none" });
        }
      } catch {
        setConnStatus({ status: "none" });
      }
    }
    if (userId && partnerId) checkConnection();
  }, [userId, partnerId]);

  // ============================================================
  // CHECK BLOCK STATUS
  // ============================================================
  useEffect(() => {
    async function checkBlock() {
      try {
        // 🛡️ Switched to apiFetch
        const res = await apiFetch(`/blocks/any/${userId}/${partnerId}`);
        if (res.ok) {
          const data = await res.json();
          setIsBlocked(!!data.isBlocked);
          setBlockerId(data.blockerId || null);
        }
      } catch {}
    }
    if (userId && partnerId) checkBlock();
  }, [userId, partnerId]);

  // ============================================================
  // LOAD MESSAGES
  // ============================================================
  useEffect(() => {
    async function loadMessages() {
      if (!connStatus || connStatus.status !== "accepted") {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        // 🛡️ Switched to apiFetch
        const res = await apiFetch(`/messages/chat/${userId}/${partnerId}`);
        if (res.ok) {
          const data = await res.json();
          setMessages(data.messages || []);
          if (typeof data.partnerOnline === "boolean") {
            setPartnerOnline(data.partnerOnline);
          }
          if (typeof data.partnerVerified === "boolean") setPartnerVerified(data.partnerVerified);
          if (typeof data.partnerNew === "boolean") setPartnerNew(data.partnerNew);
          setPartnerAgent(data.partnerAgent || null);
        }
      } catch (err) {
        console.error("Load chat error:", err);
      } finally {
        setLoading(false);
      }
    }
    loadMessages();
  }, [userId, partnerId, connStatus]);

  // ============================================================
  // INITIAL SCROLL — after first load
  // ============================================================
  useEffect(() => {
    if (!loading && messages.length > 0 && !initialScrollDoneRef.current) {
      scrollToBottom(false);
      initialScrollDoneRef.current = true;
    }
  }, [loading, messages.length]);

  // ============================================================
  // NEW MESSAGES SCROLL — only if user at bottom
  // ============================================================
  useEffect(() => {
    if (!initialScrollDoneRef.current) return;
    if (messages.length === 0) return;

    if (isAtBottomRef.current) {
      scrollToBottom(true);
    } else {
      setShowScrollBtn(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages.length]);

  // ============================================================
  // HEARTBEAT
  // ============================================================
  useEffect(() => {
    if (!userId || connStatus?.status !== "accepted") return;

    const sendHeartbeat = () => {
      apiFetch("/messages/heartbeat", { method: "POST" }).catch(() => {});
    };

    sendHeartbeat();
    const interval = setInterval(sendHeartbeat, 60000);
    return () => clearInterval(interval);
  }, [userId, connStatus]);

  // ============================================================
  // POLLING
  // ============================================================
  useEffect(() => {
    if (connStatus?.status !== "accepted") return;
    if (!userId || !partnerId) return;

    // 🛡️ Switched to apiFetch
    apiFetch(`/messages/mark-read/${userId}/${partnerId}`, {
      method: "PATCH",
    })
      .then(() => window.dispatchEvent(new Event("badge-refresh")))
      .catch(() => {});

    apiFetch(`/notifications/read-by-actor/${userId}/${partnerId}`, {
      method: "PATCH",
    }).catch(() => {});

    const poll = async () => {
      try {
        // 🛡️ Switched to apiFetch
        const res = await apiFetch(`/messages/chat/${userId}/${partnerId}`);
        if (res.ok) {
          const data = await res.json();
          setMessages(data.messages || []);
          if (typeof data.partnerOnline === "boolean") {
            setPartnerOnline(data.partnerOnline);
          }
          if (typeof data.partnerVerified === "boolean") setPartnerVerified(data.partnerVerified);
          if (typeof data.partnerNew === "boolean") setPartnerNew(data.partnerNew);
          setPartnerAgent(data.partnerAgent || null);
        }

        const typRes = await apiFetch(`/messages/typing-status/${partnerId}/${userId}`);
        if (typRes.ok) {
          const typData = await typRes.json();
          setPartnerTyping(!!typData.isTyping);
        }

        apiFetch(`/messages/mark-read/${userId}/${partnerId}`, {
          method: "PATCH",
        }).catch(() => {});
      } catch {}
    };

    pollRef.current = setInterval(poll, POLL_INTERVAL);
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [userId, partnerId, connStatus]);

  // ============================================================
  // TYPING
  // ============================================================
  const handleTyping = (value) => {
    setText(value);
    if (!value.trim()) return;
    if (connStatus?.status !== "accepted") return;

    const now = Date.now();
    if (now - lastTypingSentRef.current > TYPING_TIMEOUT) {
      lastTypingSentRef.current = now;
      apiFetch("/messages/typing", {
        method: "POST",
        body: JSON.stringify({ typing_to: partnerId }),
      }).catch(() => {});
    }

    clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      lastTypingSentRef.current = 0;
    }, TYPING_TIMEOUT);
  };

  // ============================================================
  // SEND TEXT
  // ============================================================
  const sendMessage = async (e) => {
    e.preventDefault();
    if (!text.trim() || sending) return;

    try {
      setSending(true);
      const msgText = text.trim();
      setText("");

      const res = await apiFetch("/messages/send", {
        method: "POST",
        body: JSON.stringify({
          receiver_id: partnerId,
          text: msgText,
          message_type: "text",
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setMessages((prev) => [...prev, data.data]);
        if (onMessageSent) onMessageSent();
        scrollToBottom(true);
        if (data.safety && data.safety.masked) toast.info("🔒 " + data.safety.note, 5000);
      } else {
        setText(msgText);
        const unsafe = data.code === "UNSAFE_MESSAGE" || data.code === "SPAM" || data.code === "MUTED" || data.code === "RATE_LIMIT";
        toast.error((unsafe ? "🛡️ " : "") + (data.error || "Failed to send message."), unsafe ? 6000 : undefined);
      }
    } catch (err) {
      console.error("Send error:", err);
      toast.error("Network error. Please try again.");
    } finally {
      setSending(false);
    }
  };

  // ============================================================
  // SEND PHOTO
  // ============================================================
  const handlePhotoUpload = async (e) => {
    const origFile = e.target.files?.[0];
    const file = origFile;
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Only images allowed");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Max 5MB");
      return;
    }

    setUploading(true);
    try {
      const upFile = await compressImage(file); // ⚡ smaller + faster
      const fileExt = upFile.name.split(".").pop();
      const fileName = `chat-${userId}-${Date.now()}-${Math.random()
        .toString(36)
        .substr(2, 6)}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(fileName, upFile, { cacheControl: "31536000", upsert: true });
      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from("avatars")
        .getPublicUrl(fileName);

      const res = await apiFetch("/messages/send", {
        method: "POST",
        body: JSON.stringify({
          receiver_id: partnerId,
          text: "",
          image_url: urlData.publicUrl,
          message_type: "image",
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setMessages((prev) => [...prev, data.data]);
        if (onMessageSent) onMessageSent();
        scrollToBottom(true);
      } else {
        toast.error(data.error || "Failed to send photo");
      }
    } catch (err) {
      console.error("Photo send error:", err);
      toast.error("Photo send failed");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // ============================================================
  // CLEAR CHAT
  // ============================================================
  const handleClearChat = async () => {
    if (!window.confirm("Clear all messages? This cannot be undone.")) return;
    try {
      // 🛡️ Switched to apiFetch
      const res = await apiFetch(`/messages/chat/${userId}/${partnerId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setMessages([]);
        setShowMenu(false);
        toast.success("Chat cleared");
      } else {
        toast.error("Failed to clear chat");
      }
    } catch {
      toast.error("Network error");
    }
  };

  // ============================================================
  // BLOCK USER
  // ============================================================
  const reportMessage = async (msg) => {
    if (!msg || !msg.id) return;
    if (!window.confirm("Indha message-ai Report pannattuma?")) return;
    try {
      const res = await apiFetch("/messages/report", {
        method: "POST",
        body: JSON.stringify({ message_id: msg.id, reason: "Abusive / suspicious chat message" }),
      });
      if (res.ok) toast.success("Report anuppappattadhu. Nandri.");
      else {
        const d = await res.json().catch(() => ({}));
        toast.error(d.error || "Report failed");
      }
    } catch (e) {
      toast.error("Network error. Please try again.");
    }
  };

  const handleBlock = async () => {
    setShowMenu(false);

    const confirmBlock = window.confirm(
      `Block ${partnerName}?\n\nThey won't be able to message you or see your profile. You can unblock later.`
    );
    if (!confirmBlock) return;

    setBlockBusy(true);
    try {
      const res = await apiFetch("/blocks/block", {
        method: "POST",
        body: JSON.stringify({
          blocked_id: partnerId,
          reason: "Blocked from chat",
        }),
      });

      if (res.ok) {
        setIsBlocked(true);
        setBlockerId(userId);
        toast.success(`${partnerName} blocked`);
      } else {
        const data = await res.json();
        toast.error(data.error || "Block failed");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setBlockBusy(false);
    }
  };

  // ============================================================
  // UNBLOCK USER
  // ============================================================
  const handleUnblock = async () => {
    setShowMenu(false);
    setBlockBusy(true);
    try {
      const res = await apiFetch("/blocks/unblock", {
        method: "POST",
        body: JSON.stringify({
          blocked_id: partnerId,
        }),
      });

      if (res.ok) {
        setIsBlocked(false);
        setBlockerId(null);
        toast.success(`${partnerName} unblocked`);
      } else {
        toast.error("Unblock failed");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setBlockBusy(false);
    }
  };

  // ============================================================
  // REPORT USER
  // ============================================================
  const handleReportClick = () => {
    setShowMenu(false);
    setShowReportModal(true);
  };

  // ============================================================
  // LOADING
  // ============================================================
  if (!connStatus) {
    return (
      <div style={wrapperStyle}>
        <div style={{ padding: "40px", textAlign: "center", color: "#888" }}>
          Checking connection...
        </div>
      </div>
    );
  }

  // ============================================================
  // BLOCKED STATE
  // ============================================================
  if (isBlocked) {
    const iBlockedThem = blockerId === userId;

    return (
      <div style={wrapperStyle}>
        {onBack && (
          <div
            style={{
              padding: "10px 14px",
              background: "white",
              borderBottom: "1px solid #e5e7eb",
            }}
          >
            <button onClick={onBack} style={backBtnStyle} aria-label="Back">
              ←
            </button>
          </div>
        )}
        <div style={lockedContainerStyle}>
          <div style={{ fontSize: "56px", marginBottom: "16px" }}>
            {iBlockedThem ? "🚫" : "🔒"}
          </div>
          <h3 style={{ margin: "0 0 12px 0", color: "#1e3a8a", fontSize: "18px" }}>
            {iBlockedThem ? "You Blocked This User" : "You've Been Blocked"}
          </h3>
          <p
            style={{
              margin: "0 0 24px 0",
              color: "#666",
              fontSize: "14px",
              lineHeight: 1.6,
              maxWidth: 340,
            }}
          >
            {iBlockedThem
              ? `You've blocked ${partnerName}. They can no longer message you or view your profile. You can unblock anytime.`
              : `${partnerName} has blocked you. You cannot send messages or view their profile.`}
          </p>

          {iBlockedThem ? (
            <button
              onClick={handleUnblock}
              disabled={blockBusy}
              style={{
                ...lockedSecondaryBtn,
                cursor: blockBusy ? "wait" : "pointer",
                opacity: blockBusy ? 0.6 : 1,
              }}
            >
              {blockBusy ? "Unblocking..." : "🔓 Unblock User"}
            </button>
          ) : (
            <Link to="/search" style={lockedPrimaryBtn}>
              🔍 Find Other Matches
            </Link>
          )}

          <p
            style={{
              marginTop: "24px",
              fontSize: "12px",
              color: "#aaa",
              maxWidth: 340,
            }}
          >
            {iBlockedThem
              ? "🔒 You can unblock this user anytime from chat menu."
              : "🔒 If you believe this was a mistake, contact support."}
          </p>
        </div>
      </div>
    );
  }

  // ============================================================
  // NOT CONNECTED
  // ============================================================
  if (connStatus.status !== "accepted") {
    return (
      <LockedChat
        partnerName={partnerName}
        partnerId={partnerId}
        status={connStatus.status}
        direction={connStatus.direction}
        onBack={onBack}
        isMobile={isMobile}
      />
    );
  }

  // ============================================================
  // GROUP BY DATE
  // ============================================================
  const groupedMessages = (() => {
    const groups = [];
    let lastDate = null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    messages.forEach((msg) => {
      const d = new Date(msg.timestamp);
      const day = new Date(d);
      day.setHours(0, 0, 0, 0);
      let label = "";
      if (day.getTime() === today.getTime()) label = "Today";
      else if (day.getTime() === yesterday.getTime()) label = "Yesterday";
      else
        label = d.toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        });

      if (label !== lastDate) {
        groups.push({ type: "separator", label });
        lastDate = label;
      }
      groups.push({ type: "message", msg });
    });
    return groups;
  })();

  return (
    <div style={wrapperStyle}>
      {!hideHeader && (
        <div style={headerStyle}>
          {onBack && (
            <button onClick={onBack} style={backBtnStyle} aria-label="Back">
              ←
            </button>
          )}

          <div style={headerAvatarStyle}>
            {partnerPhoto ? (
              <img
                src={partnerPhoto}
                alt={partnerName}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              "👤"
            )}
            {partnerOnline && <span style={headerOnlineDotStyle} />}
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={headerNameStyle}>{partnerName}</p>
            <p style={headerStatusStyle}>
              {partnerTyping ? (
                <span style={{ color: "#16a34a", fontStyle: "italic" }}>
                  typing...
                </span>
              ) : partnerOnline ? (
                <span style={{ color: "#16a34a" }}>🟢 Online</span>
              ) : (
                <span style={{ color: "#888" }}>Offline</span>
              )}
            </p>
          </div>

          <div style={{ position: "relative" }}>
            <button
              onClick={() => setShowMenu((v) => !v)}
              style={menuBtnStyle}
              aria-label="Menu"
            >
              ⋮
            </button>
            {showMenu && (
              <>
                <div
                  style={menuBackdropStyle}
                  onClick={() => setShowMenu(false)}
                />
                <div style={menuDropdownStyle}>
                  <button onClick={handleClearChat} style={menuItemStyle}>
                    🗑️ Clear Chat
                  </button>
                  <button onClick={handleBlock} style={menuItemStyle}>
                    🚫 Block {partnerName?.split(" ")[0] || "User"}
                  </button>
                  <button onClick={handleReportClick} style={menuItemStyle}>
                    ⚐ Report User
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* MESSAGES AREA */}
      <div
        ref={messagesAreaRef}
        onScroll={handleScroll}
        style={messagesAreaStyle}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px", padding: "9px 12px", marginBottom: "12px", borderRadius: "14px", background: "#E8F5EE", color: "#0A6B34", fontSize: "12px", fontWeight: 700, lineHeight: 1.4 }}>
          <span aria-hidden="true">🛡️</span>
          <span>Never share OTP, bank or card details in chat.</span>
        </div>
        {partnerAgent && (
          <AgentCard
            style={{ marginBottom: "12px" }}
            agent={partnerAgent}
            forProfile={{ name: partnerName }}
            label="You are chatting with an Agent"
          >
            <div style={{ marginTop: 8, fontSize: 12, color: "#5C4A1A", lineHeight: 1.45 }}>
              {partnerName}'s profile is managed by this agent. Replies come from the agent on behalf of the family.
            </div>
          </AgentCard>
        )}
        {(partnerVerified === false || partnerNew) && (
          <div data-vg-skip="1" style={{ display: "flex", alignItems: "center", gap: "8px", padding: "9px 12px", marginBottom: "12px", borderRadius: "14px", background: "#FEF3C7", color: "#92400E", fontSize: "12px", fontWeight: 700, lineHeight: 1.4 }}>
            <span aria-hidden="true">⚠️</span>
            <span>
              {partnerNew ? "Pudhu member" : ""}
              {partnerNew && partnerVerified === false ? " · " : ""}
              {partnerVerified === false ? "Innum verify aagala" : ""}
              . Kavanamaaga pesunga, personal/paisa vishayam share pannaadheenga.
            </span>
          </div>
        )}
        {loading ? (
          <p style={{ textAlign: "center", color: "#888" }}>
            Loading messages...
          </p>
        ) : messages.length === 0 ? (
          <div style={{ textAlign: "center", padding: "40px 20px" }}>
            <div style={{ fontSize: "40px", marginBottom: "8px" }}>👋</div>
            <p style={{ color: "#888", marginBottom: "6px" }}>No messages yet</p>
            <p style={{ color: "#aaa", fontSize: "13px" }}>
              Say hi to {partnerName} to start the conversation!
            </p>
          </div>
        ) : (
          groupedMessages.map((item, idx) => {
            if (item.type === "separator") {
              return (
                <div key={`sep-${idx}`} style={dateSeparatorStyle}>
                  <span style={dateSeparatorTextStyle}>{item.label}</span>
                </div>
              );
            }
            return (
              <MessageBubble
                key={item.msg.id}
                message={item.msg}
                isOwn={item.msg.sender_id === userId}
                viaAgent={!!partnerAgent && item.msg.sender_id !== userId}
                agent={partnerAgent}
                onImageClick={(url) => setLightboxUrl(url)}
                onReport={reportMessage}
              />
            );
          })
        )}

        {partnerTyping && (
          <div
            style={{
              display: "flex",
              justifyContent: "flex-start",
              marginBottom: "8px",
            }}
          >
            <div style={typingBubbleStyle}>
              <span style={typingDotStyle} />
              <span style={{ ...typingDotStyle, animationDelay: "0.15s" }} />
              <span style={{ ...typingDotStyle, animationDelay: "0.3s" }} />
            </div>
          </div>
        )}

        <div style={{ height: "1px" }} />
      </div>

      {/* NEW MESSAGES SCROLL BUTTON */}
      {showScrollBtn && (
        <button
          onClick={() => scrollToBottom(true)}
          style={scrollBottomBtnStyle}
          aria-label="Scroll to new messages"
        >
          ↓ New messages
        </button>
      )}

      {/* QUICK REPLIES (only at the start of a conversation) */}
      {!loading && messages.length < 4 && connStatus?.status === "accepted" && (
        <div style={{ display: "flex", gap: "8px", overflowX: "auto", padding: "8px 12px 0", background: "white" }}>
          {["Vanakkam!", "Can we talk to parents?", "Share jathakam", "Call tomorrow?"].map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => setText(q)}
              style={{ flex: "0 0 auto", minHeight: "40px", padding: "0 14px", borderRadius: "999px", border: "1px solid #0A6B34", background: "white", color: "#0A6B34", fontSize: "13px", fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {/* INPUT */}
      <form onSubmit={sendMessage} style={inputBarStyle}>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          style={attachBtnStyle}
          aria-label="Attach"
        >
          {uploading ? "⏳" : "📎"}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handlePhotoUpload}
          style={{ display: "none" }}
        />
        <input
          type="text"
          placeholder="Type a message..."
          value={text}
          onChange={(e) => handleTyping(e.target.value)}
          disabled={sending}
          style={textInputStyle}
        />
        <button
          type="submit"
          disabled={sending || !text.trim()}
          style={{
            ...sendButtonStyle,
            opacity: sending || !text.trim() ? 0.5 : 1,
            cursor: sending || !text.trim() ? "not-allowed" : "pointer",
          }}
        >
          {sending ? "..." : "➤"}
        </button>
      </form>

      {/* LIGHTBOX */}
      {lightboxUrl && (
        <div onClick={() => setLightboxUrl(null)} style={lightboxStyle}>
          <button
            onClick={() => setLightboxUrl(null)}
            style={lightboxCloseStyle}
            aria-label="Close"
          >
            ✕
          </button>
          <img
            src={lightboxUrl}
            alt=""
            onClick={(e) => e.stopPropagation()}
            style={lightboxImgStyle}
          />
        </div>
      )}

      {/* REPORT MODAL */}
      {showReportModal && (
        <ReportModal
          reportedUserId={partnerId}
          reportedUserName={partnerName}
          onClose={() => setShowReportModal(false)}
        />
      )}

      <style>{`
        @keyframes typingBounce {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
          40% { transform: translateY(-4px); opacity: 1; }
        }
      `}</style>
    </div>
  );
}

// ============================================================
// LOCKED CHAT
// ============================================================
function LockedChat({ partnerName, partnerId, status, direction, onBack }) {
  const brand = useBrand();
  let icon = "🔒";
  let title = "Messaging Locked";
  let message = "";
  let actionBtn = null;

  if (status === "none") {
    title = "Send Interest First";
    message = `You need to send ${partnerName} an interest before you can message them.`;
    actionBtn = (
      <Link to={`/profile/${partnerId}`} style={lockedPrimaryBtn}>
        💌 View Profile & Send Interest
      </Link>
    );
  } else if (status === "pending" && direction === "sent") {
    icon = "⏳";
    title = "Waiting for Acceptance";
    message = `${partnerName} hasn't accepted your interest yet.`;
    actionBtn = (
      <Link to="/interests" style={lockedSecondaryBtn}>
        📤 View Sent Interests
      </Link>
    );
  } else if (status === "pending" && direction === "received") {
    icon = "📥";
    title = "Respond to Interest";
    message = `${partnerName} sent you an interest. Accept it to start messaging.`;
    actionBtn = (
      <Link to="/interests" style={lockedPrimaryBtn}>
        📥 Respond in Interests
      </Link>
    );
  } else if (status === "declined") {
    icon = "🚫";
    title = "Conversation Unavailable";
    message = "This connection was declined.";
    actionBtn = (
      <Link to="/search" style={lockedSecondaryBtn}>
        🔍 Find Other Matches
      </Link>
    );
  }

  return (
    <div style={wrapperStyle}>
      {onBack && (
        <div
          style={{
            padding: "10px 14px",
            background: "white",
            borderBottom: "1px solid #e5e7eb",
          }}
        >
          <button onClick={onBack} style={backBtnStyle} aria-label="Back">
            ←
          </button>
        </div>
      )}
      <div style={lockedContainerStyle}>
        <div style={{ fontSize: "56px", marginBottom: "16px" }}>{icon}</div>
        <h3 style={{ margin: "0 0 12px 0", color: "#1e3a8a", fontSize: "18px" }}>
          {title}
        </h3>
        <p
          style={{
            margin: "0 0 24px 0",
            color: "#666",
            fontSize: "14px",
            lineHeight: 1.6,
            maxWidth: 340,
          }}
        >
          {message}
        </p>
        {actionBtn}
        <p
          style={{
            marginTop: "24px",
            fontSize: "12px",
            color: "#aaa",
            maxWidth: 340,
          }}
        >
          🔒 For safety, {brand.short} only allows messaging between users who have
          both accepted each other's interest.
        </p>
      </div>
    </div>
  );
}

// ============================================================
// MESSAGE BUBBLE
// ============================================================
function MessageBubble({ message, isOwn, viaAgent, agent, onImageClick, onReport }) {
  const isImage = message.message_type === "image" || message.image_url;
  const readStatus = message.is_read ? "read" : "sent";

  return (
    <div
      style={{
        display: "flex",
        justifyContent: isOwn ? "flex-end" : "flex-start",
        marginBottom: "8px",
      }}
    >
      <div
        style={{
          maxWidth: "72%",
          padding: isImage ? "4px 4px 6px 4px" : "8px 12px 6px 12px",
          borderRadius: isOwn
            ? "16px 16px 4px 16px"
            : "16px 16px 16px 4px",
          background: isOwn
            ? "linear-gradient(135deg, #0A6B34, #05451F)"
            : "white",
          color: isOwn ? "#ffffff" : "#1f2937",
          fontSize: "14px",
          lineHeight: 1.5,
          wordWrap: "break-word",
          boxShadow: "0 1px 2px rgba(0,0,0,0.06)",
          border: isOwn ? "1px solid #0A6B34" : "1px solid #EAE7DF",
        }}
      >
        {isImage && message.image_url ? (
          <div
            onClick={() => onImageClick && onImageClick(message.image_url)}
            style={{
              cursor: "pointer",
              borderRadius: "12px",
              overflow: "hidden",
              marginBottom: "4px",
              maxWidth: "240px",
            }}
          >
            <img
              src={message.image_url}
              alt="Attachment"
              style={{
                width: "100%",
                height: "auto",
                maxHeight: "300px",
                objectFit: "cover",
                display: "block",
              }}
            />
          </div>
        ) : (
          <p style={{ margin: 0, padding: isImage ? "0 8px" : 0 }}>
            {message.text}
          </p>
        )}
        {viaAgent && agent && (
          <div data-vg-skip="1" style={{ marginTop: "4px" }}>
            <AgentChip agent={agent} />
          </div>
        )}
        {!isOwn && message.safe_flag && (
          <div
            data-vg-skip="1"
            style={{
              marginTop: "6px",
              padding: "6px 8px",
              borderRadius: "8px",
              background: "#FEF3C7",
              color: "#92400E",
              fontSize: "11px",
              lineHeight: 1.4,
              fontWeight: 600,
            }}
          >
            ⚠️ Idhu sandhegamaana message. Paisa, OTP, bank/UPI details yaarukkum kudukkaadheenga. Thondharavu irundhaa Report pannunga.
          </div>
        )}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            gap: "4px",
            marginTop: "3px",
            padding: isImage ? "0 4px" : 0,
          }}
        >
          {!isOwn && onReport && (
            <button
              type="button"
              onClick={() => onReport(message)}
              aria-label="Report message"
              style={{ border: "none", background: "transparent", color: "#9ca3af", fontSize: "10px", cursor: "pointer", padding: "0 4px", fontFamily: "inherit" }}
            >
              ⚑ Report
            </button>
          )}
          <span style={{ fontSize: "10px", color: isOwn ? "rgba(255,255,255,0.75)" : "#6b7280", opacity: 0.9 }}>
            {formatTime(message.timestamp)}
          </span>
          {isOwn && (
            <span
              style={{
                fontSize: "11px",
                color: readStatus === "read" ? "#F3D37A" : "rgba(255,255,255,0.6)",
                fontWeight: 700,
                marginLeft: "2px",
              }}
            >
              {readStatus === "read" ? "✓✓" : "✓"}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function formatTime(ts) {
  if (!ts) return "";
  const d = new Date(ts);
  return d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
}

// ============================================================
// STYLES
// ============================================================
const wrapperStyle = {
  display: "flex",
  flexDirection: "column",
  height: "100%",
  overflow: "hidden",
  background: "white",
  position: "relative",
};

const headerStyle = {
  display: "flex",
  alignItems: "center",
  gap: "10px",
  padding: "10px 14px",
  borderBottom: "1px solid #e5e7eb",
  background: "white",
  position: "relative",
};

const backBtnStyle = {
  background: "#f3f4f6",
  border: "none",
  width: "34px",
  height: "34px",
  borderRadius: "50%",
  fontSize: "18px",
  cursor: "pointer",
  color: "#1e3a8a",
  fontFamily: "inherit",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
};

const headerAvatarStyle = {
  width: "42px",
  height: "42px",
  borderRadius: "50%",
  background: "#e5e7eb",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: "20px",
  overflow: "hidden",
  flexShrink: 0,
  position: "relative",
};

const headerOnlineDotStyle = {
  position: "absolute",
  bottom: "1px",
  right: "1px",
  width: "11px",
  height: "11px",
  borderRadius: "50%",
  background: "#16a34a",
  border: "2px solid white",
};

const headerNameStyle = {
  margin: 0,
  fontWeight: 700,
  color: "#1e3a8a",
  fontSize: "15px",
  whiteSpace: "nowrap",
  overflow: "hidden",
  textOverflow: "ellipsis",
};

const headerStatusStyle = {
  margin: 0,
  fontSize: "11px",
  color: "#888",
  fontWeight: 500,
};

const menuBtnStyle = {
  background: "transparent",
  border: "none",
  width: "34px",
  height: "34px",
  borderRadius: "50%",
  fontSize: "20px",
  cursor: "pointer",
  color: "#666",
  fontFamily: "inherit",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

const menuBackdropStyle = {
  position: "fixed",
  inset: 0,
  zIndex: 90,
};

const menuDropdownStyle = {
  position: "absolute",
  top: "40px",
  right: 0,
  background: "white",
  borderRadius: "12px",
  boxShadow: "0 8px 30px rgba(0,0,0,0.15)",
  border: "1px solid #e5e7eb",
  minWidth: "180px",
  zIndex: 100,
  overflow: "hidden",
};

const menuItemStyle = {
  display: "block",
  width: "100%",
  background: "transparent",
  border: "none",
  padding: "12px 16px",
  textAlign: "left",
  fontSize: "13px",
  fontWeight: 600,
  cursor: "pointer",
  fontFamily: "inherit",
  color: "#374151",
  borderBottom: "1px solid #f3f4f6",
};

const messagesAreaStyle = {
  flex: 1,
  overflowY: "auto",
  padding: "14px",
  background: "linear-gradient(180deg, #E8F5EE 0%, #FBF9F4 100%)",
  WebkitOverflowScrolling: "touch",
};

const scrollBottomBtnStyle = {
  position: "absolute",
  bottom: "80px",
  right: "20px",
  background: "linear-gradient(135deg, #0A6B34, #05451F)",
  color: "white",
  border: "none",
  padding: "10px 18px",
  borderRadius: "24px",
  fontSize: "13px",
  fontWeight: 700,
  cursor: "pointer",
  fontFamily: "inherit",
  boxShadow: "0 8px 24px rgba(10,107,52,0.4)",
  zIndex: 20,
  display: "flex",
  alignItems: "center",
  gap: "6px",
  animation: "fadeIn 0.3s ease",
};

const inputBarStyle = {
  display: "flex",
  gap: "6px",
  padding: "10px 12px",
  borderTop: "1px solid #e5e7eb",
  background: "white",
  alignItems: "center",
};

const attachBtnStyle = {
  background: "#f3f4f6",
  border: "none",
  width: "40px",
  height: "40px",
  borderRadius: "50%",
  fontSize: "18px",
  cursor: "pointer",
  fontFamily: "inherit",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
};

const textInputStyle = {
  flex: 1,
  padding: "10px 16px",
  borderRadius: "24px",
  border: "1.5px solid #e5e7eb",
  fontSize: "14px",
  fontFamily: "inherit",
  outline: "none",
  background: "#fafafa",
  minWidth: 0,
};

const sendButtonStyle = {
  background: "linear-gradient(135deg, #0A6B34, #05451F)",
  color: "white",
  border: "none",
  width: "40px",
  height: "40px",
  borderRadius: "50%",
  fontWeight: "bold",
  fontSize: "16px",
  cursor: "pointer",
  fontFamily: "inherit",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
};

const dateSeparatorStyle = {
  textAlign: "center",
  margin: "14px 0 10px 0",
};

const dateSeparatorTextStyle = {
  background: "rgba(10,107,52,0.08)",
  color: "#6B7169",
  fontSize: "11px",
  fontWeight: 700,
  padding: "4px 14px",
  borderRadius: "12px",
  letterSpacing: "0.3px",
};

const typingBubbleStyle = {
  background: "white",
  border: "1px solid #e5e7eb",
  borderRadius: "16px 16px 16px 4px",
  padding: "10px 14px",
  display: "flex",
  gap: "4px",
  alignItems: "center",
  boxShadow: "0 1px 2px rgba(0,0,0,0.06)",
};

const typingDotStyle = {
  width: "6px",
  height: "6px",
  borderRadius: "50%",
  background: "#6B7169",
  display: "inline-block",
  animation: "typingBounce 1.2s infinite ease-in-out",
};

const lockedContainerStyle = {
  flex: 1,
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  padding: "40px 24px",
  textAlign: "center",
  background: "#fafafa",
};

const lockedPrimaryBtn = {
  background: "linear-gradient(135deg, #0A6B34, #05451F)",
  color: "white",
  padding: "12px 24px",
  borderRadius: "10px",
  textDecoration: "none",
  fontWeight: "bold",
  fontSize: "14px",
  display: "inline-block",
  boxShadow: "0 4px 12px rgba(10,107,52,0.3)",
};

const lockedSecondaryBtn = {
  background: "white",
  color: "#1e3a8a",
  padding: "12px 24px",
  borderRadius: "10px",
  textDecoration: "none",
  fontWeight: "bold",
  fontSize: "14px",
  display: "inline-block",
  border: "1px solid #d1d5db",
  cursor: "pointer",
  fontFamily: "inherit",
};

const lightboxStyle = {
  position: "fixed",
  inset: 0,
  background: "rgba(0,0,0,0.92)",
  zIndex: 9999,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "20px",
};

const lightboxCloseStyle = {
  position: "absolute",
  top: "20px",
  right: "20px",
  background: "rgba(255,255,255,0.2)",
  color: "white",
  border: "none",
  width: "40px",
  height: "40px",
  borderRadius: "50%",
  fontSize: "20px",
  cursor: "pointer",
  fontFamily: "inherit",
};

const lightboxImgStyle = {
  maxWidth: "100%",
  maxHeight: "90vh",
  objectFit: "contain",
  borderRadius: "8px",
};

export default ChatBox;
