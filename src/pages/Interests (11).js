import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation, useSearchParams } from "react-router-dom";
import supabase from "../supabaseClient";
import { toast } from "../utils/toast";
import BackButton from "../components/BackButton";
import SwipeableInterestCards from "../components/SwipeableInterestCards";
import { apiFetch } from "../utils/api";
import { AgentCard } from "../components/AgentBadge";

function Interests() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const [userId, setUserId] = useState(null);
  const [tab, setTab] = useState(() => {
    const t = searchParams.get("tab");
    return ["received", "sent", "shortlisted"].includes(t) ? t : "received";
  });
  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [shortlisted, setShortlisted] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(null);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  const [swipeMode, setSwipeMode] = useState(false);

  useEffect(() => {
    const h = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", h);
    return () => window.removeEventListener("resize", h);
  }, []);

  useEffect(() => {
    const current = searchParams.get("tab");
    if (current !== tab) {
      const next = new URLSearchParams(searchParams);
      next.set("tab", tab);
      setSearchParams(next, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  useEffect(() => {
    async function init() {
      try {
        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          navigate("/login");
          return;
        }
        setUserId(user.id);
        await loadAll(user.id);
      } catch (err) {
        console.error(err);
        setError("Failed to load interests.");
      } finally {
        setLoading(false);
      }
    }
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadAll = async (uid) => {
    // 🛡️ Switched to apiFetch for JWT security
    const [r1, r2, r3] = await Promise.all([
      apiFetch(`/interests/received/${uid}`),
      apiFetch(`/interests/sent/${uid}`),
      apiFetch(`/interests/shortlisted/${uid}`),
    ]);
    if (r1.ok) setReceived((await r1.json()).interests || []);
    if (r2.ok) setSent((await r2.json()).interests || []);
    if (r3.ok) setShortlisted((await r3.json()).shortlisted || []);
  };

  const respond = async (interestId, status, senderName) => {
    let reason = null;
    if (status === "declined") {
      reason = window.prompt(
        `Decline interest from ${senderName || "this user"}?\n\nOptional: Give a reason`,
        ""
      );
    }

    setBusy(interestId);
    try {
      const res = await apiFetch(`/interests/respond/${interestId}`, {
        method: "PATCH",
        body: JSON.stringify({ status, reason }),
      });
      if (res.ok) {
        toast.success(
          status === "accepted" ? "Interest accepted! 💕" : "Interest declined"
        );
        window.dispatchEvent(new Event("badge-refresh"));
        await loadAll(userId);
      } else {
        toast.error("Failed to respond");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error");
    } finally {
      setBusy(null);
    }
  };

  const removeShortlist = async (targetId, name) => {
    if (!window.confirm(`Remove ${name || "this user"} from shortlist?`)) return;
    setBusy(targetId);
    try {
      await apiFetch("/interests/shortlist", {
        method: "POST",
        body: JSON.stringify({ shortlisted_user_id: targetId }),
      });
      toast.info("Removed from shortlist");
      await loadAll(userId);
    } catch (err) {
      console.error(err);
    } finally {
      setBusy(null);
    }
  };

  const handleSwipeAccept = async (interest) => {
    await respond(interest.id, "accepted", interest.sender?.name);
  };

  const handleSwipeDecline = async (interest) => {
    setBusy(interest.id);
    try {
      const res = await apiFetch(`/interests/respond/${interest.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "declined", reason: "Declined via swipe" }),
      });
      if (res.ok) {
        toast.success("Interest declined");
        window.dispatchEvent(new Event("badge-refresh"));
        await loadAll(userId);
      }
    } catch {
      toast.error("Failed");
    } finally {
      setBusy(null);
    }
  };

  const handleSuperLike = async (interest) => {
    await respond(interest.id, "accepted", interest.sender?.name);
    try {
      await apiFetch("/interests/shortlist", {
        method: "POST",
        body: JSON.stringify({
          shortlisted_user_id: interest.sender_id,
        }),
      });
      toast.success("⭐ Super liked!");
    } catch {}
  };

  const fromPath = location.pathname + location.search;
  const pendingReceived = received.filter((i) => i.status === "pending");

  if (loading) {
    return (
      <div style={pageBgStyle}>
        <div style={containerStyle}>
          <BackButton />
          <div style={{ padding: "60px 20px", textAlign: "center" }}>
            <div style={spinnerStyle} />
            <p style={{ color: "#6B7169", marginTop: "16px" }}>Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={pageBgStyle}>
        <div style={containerStyle}>
          <BackButton />
          <div style={errorCardStyle}>
            <div style={{ fontSize: "56px", marginBottom: "12px" }}>⚠️</div>
            <p style={{ color: "#b91c1c", fontWeight: 600 }}>{error}</p>
          </div>
        </div>
      </div>
    );
  }

  const tabs = [
    { key: "received", label: "Received", icon: "📥", count: pendingReceived.length, color: "#0A6B34" },
    { key: "sent", label: "Sent", icon: "📤", count: sent.length, color: "#05451F" },
    { key: "shortlisted", label: "Shortlisted", icon: "❤️", count: shortlisted.length, color: "#dc2626" },
  ];

  return (
    <div style={pageBgStyle}>
      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .interest-card-hover {
          transition: transform 0.25s ease, box-shadow 0.25s ease;
        }
        .interest-card-hover:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 30px rgba(10,107,52,0.12) !important;
        }
        .interest-tab-btn { transition: all 0.25s ease; }
        .interest-tab-btn:hover { transform: translateY(-1px); }
      `}</style>

      <div style={containerStyle}>
        <BackButton />

        <div style={headerCardStyle}>
          <div style={headerPatternStyle} />
          <div style={headerContentStyle}>
            <div style={headerIconWrapStyle}>💌</div>
            <h1 style={headerTitleStyle}>Your Interests</h1>
            <p style={headerSubStyle}>Manage connections and shortlisted profiles</p>

            <div style={statsRowStyle}>
              <StatPill icon="📥" label="Pending" value={pendingReceived.length} color="#fef3c7" textColor="#92400e" />
              <StatPill icon="💕" label="Accepted" value={received.filter((i) => i.status === "accepted").length} color="#dcfce7" textColor="#166534" />
              <StatPill icon="❤️" label="Shortlisted" value={shortlisted.length} color="#fee2e2" textColor="#991b1b" />
            </div>
          </div>
        </div>

        <div style={tabsWrapStyle}>
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className="interest-tab-btn"
              style={{
                ...tabPillStyle,
                background:
                  tab === t.key
                    ? `linear-gradient(135deg, ${t.color}, ${shadeColor(t.color)})`
                    : "white",
                color: tab === t.key ? "white" : "#374151",
                border: tab === t.key ? "none" : "1.5px solid #EAE7DF",
                boxShadow:
                  tab === t.key
                    ? `0 6px 20px ${t.color}40`
                    : "0 2px 8px rgba(0,0,0,0.04)",
              }}
            >
              <span style={{ fontSize: "16px" }}>{t.icon}</span>
              <span>{t.label}</span>
              {t.count > 0 && (
                <span
                  style={{
                    background: tab === t.key ? "rgba(255,255,255,0.25)" : t.color,
                    color: "white",
                    fontSize: "10px",
                    fontWeight: 800,
                    borderRadius: "10px",
                    padding: "2px 7px",
                    minWidth: "18px",
                    textAlign: "center",
                  }}
                >
                  {t.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {tab === "received" && pendingReceived.length > 0 && (
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              marginTop: "14px",
              marginBottom: "8px",
            }}
          >
            <button
              onClick={() => setSwipeMode((v) => !v)}
              style={{
                background: swipeMode
                  ? "linear-gradient(135deg, #0A6B34, #05451F)"
                  : "white",
                color: swipeMode ? "white" : "#0A6B34",
                border: "1.5px solid #0A6B34",
                padding: "8px 14px",
                borderRadius: "10px",
                fontSize: "12px",
                fontWeight: 800,
                cursor: "pointer",
                fontFamily: "inherit",
                display: "flex",
                alignItems: "center",
                gap: "6px",
              }}
            >
              {swipeMode ? "📋 List View" : "🃏 Swipe Mode"}
            </button>
          </div>
        )}

        <div style={{ marginTop: "12px" }}>
          {tab === "received" && (
            <ReceivedTab
              items={received}
              isMobile={isMobile}
              busy={busy}
              fromPath={fromPath}
              swipeMode={swipeMode}
              onAccept={(i) => respond(i.id, "accepted", i.sender?.name)}
              onDecline={(i) => respond(i.id, "declined", i.sender?.name)}
              onSwipeAccept={handleSwipeAccept}
              onSwipeDecline={handleSwipeDecline}
              onSuperLike={handleSuperLike}
            />
          )}
          {tab === "sent" && (
            <SentTab items={sent} isMobile={isMobile} fromPath={fromPath} />
          )}
          {tab === "shortlisted" && (
            <ShortlistedTab
              items={shortlisted}
              isMobile={isMobile}
              busy={busy}
              fromPath={fromPath}
              onRemove={removeShortlist}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function StatPill({ icon, label, value, color, textColor }) {
  return (
    <div style={statPillStyle}>
      <div
        style={{
          width: "32px",
          height: "32px",
          borderRadius: "10px",
          background: color,
          color: textColor,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "16px",
        }}
      >
        {icon}
      </div>
      <div>
        <div style={{ fontSize: "18px", fontWeight: 800, color: "#0A6B34", lineHeight: 1 }}>
          {value}
        </div>
        <div style={{ fontSize: "10px", color: "#6B7169", fontWeight: 600 }}>
          {label}
        </div>
      </div>
    </div>
  );
}

function ReceivedTab({
  items,
  isMobile,
  busy,
  fromPath,
  swipeMode,
  onAccept,
  onDecline,
  onSwipeAccept,
  onSwipeDecline,
  onSuperLike,
}) {
  const pending = items.filter((i) => i.status === "pending");
  const accepted = items.filter((i) => i.status === "accepted");
  const declined = items.filter((i) => i.status === "declined");

  if (items.length === 0) {
    return (
      <ElegantEmpty
        emoji="📭"
        title="No interests yet"
        subtitle="When someone sends you an interest, it'll appear here."
      />
    );
  }

  if (swipeMode && pending.length > 0) {
    return (
      <div style={{ animation: "fadeUp 0.4s ease-out" }}>
        <SwipeableInterestCards
          interests={pending}
          busy={busy}
          fromPath={fromPath}
          onAccept={onSwipeAccept}
          onDecline={onSwipeDecline}
          onSuperLike={onSuperLike}
        />

        {accepted.length > 0 && (
          <div style={{ marginTop: "32px" }}>
            <Section title="💕 Accepted" count={accepted.length}>
              {accepted.map((i) => (
                <InterestCard
                  key={i.id}
                  profile={i.sender}
                  agent={i.sender_agent}
                  status="accepted"
                  timestamp={i.responded_at || i.created_at}
                  isMobile={isMobile}
                  fromPath={fromPath}
                  actions={
                    <Link to={`/messages?to=${i.sender_id}`} style={messageBtnStyle}>
                      💬 Say vanakkam
                    </Link>
                  }
                />
              ))}
            </Section>
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{ animation: "fadeUp 0.4s ease-out" }}>
      {pending.length > 0 && (
        <Section title="🚨 New" count={pending.length}>
          {pending.map((i) => (
            <InterestCard
              key={i.id}
              profile={i.sender}
              agent={i.sender_agent}
              status="pending"
              timestamp={i.created_at}
              isMobile={isMobile}
              busy={busy === i.id}
              fromPath={fromPath}
              actions={
                <div style={{ display: "flex", gap: "8px", flex: 1 }}>
                  <button onClick={() => onAccept(i)} disabled={busy === i.id} style={acceptBtnStyle}>
                    Accept
                  </button>
                  <button onClick={() => onDecline(i)} disabled={busy === i.id} style={declineBtnStyle}>
                    Not now
                  </button>
                </div>
              }
            />
          ))}
        </Section>
      )}

      {accepted.length > 0 && (
        <Section title="💕 Accepted" count={accepted.length}>
          {accepted.map((i) => (
            <InterestCard
              key={i.id}
              profile={i.sender}
              agent={i.sender_agent}
              status="accepted"
              timestamp={i.responded_at || i.created_at}
              isMobile={isMobile}
              fromPath={fromPath}
              actions={
                <Link to={`/messages?to=${i.sender_id}`} style={messageBtnStyle}>
                  💬 Say vanakkam
                </Link>
              }
            />
          ))}
        </Section>
      )}

      {declined.length > 0 && (
        <Section title="✖️ Declined" count={declined.length} collapsed>
          {declined.map((i) => (
            <InterestCard
              key={i.id}
              profile={i.sender}
              agent={i.sender_agent}
              status="declined"
              timestamp={i.responded_at || i.created_at}
              isMobile={isMobile}
              fromPath={fromPath}
              actions={null}
            />
          ))}
        </Section>
      )}
    </div>
  );
}

function SentTab({ items, isMobile, fromPath }) {
  if (items.length === 0) {
    return (
      <ElegantEmpty
        emoji="📤"
        title="No interests sent"
        subtitle="Browse profiles and send interests from the Search page."
        buttonLabel="Find Matches"
        buttonLink="/search"
      />
    );
  }

  return (
    <div style={{ animation: "fadeUp 0.4s ease-out" }}>
      {items.map((i) => (
        <InterestCard
          key={i.id}
          profile={i.receiver}
          agent={i.receiver_agent}
          agentFor="sent"
          status={i.status}
          timestamp={i.created_at}
          isMobile={isMobile}
          fromPath={fromPath}
          actions={
            i.status === "accepted" ? (
              <Link to={`/messages?to=${i.receiver_id}`} style={messageBtnStyle}>
                💬 Say vanakkam
              </Link>
            ) : null
          }
        />
      ))}
    </div>
  );
}

function ShortlistedTab({ items, isMobile, busy, fromPath, onRemove }) {
  if (items.length === 0) {
    return (
      <ElegantEmpty
        emoji="🤍"
        title="No shortlisted profiles"
        subtitle="Tap the heart icon on any profile to save it here."
        buttonLabel="Browse Profiles"
        buttonLink="/search"
      />
    );
  }

  return (
    <div style={{ animation: "fadeUp 0.4s ease-out" }}>
      {items.map((s) => (
        <InterestCard
          key={s.id}
          profile={s.user}
          status="shortlisted"
          timestamp={s.created_at}
          isMobile={isMobile}
          busy={busy === s.shortlisted_user_id}
          fromPath={fromPath}
          actions={
            <>
              <Link
                to={`/profile/${s.shortlisted_user_id}`}
                state={{ from: fromPath }}
                style={viewBtnStyle}
              >
                👁️ View
              </Link>
              <button
                onClick={() => onRemove(s.shortlisted_user_id, s.user?.name)}
                disabled={busy === s.shortlisted_user_id}
                style={removeBtnStyle}
              >
                🗑️ Remove
              </button>
            </>
          }
        />
      ))}
    </div>
  );
}

function Section({ title, count, collapsed = false, children }) {
  const [open, setOpen] = useState(!collapsed);

  return (
    <div style={{ marginBottom: "24px" }}>
      <button
        onClick={() => setOpen((v) => !v)}
        style={{
          width: "100%",
          background: "transparent",
          border: "none",
          padding: "0 0 12px 0",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          cursor: "pointer",
          fontFamily: "inherit",
        }}
      >
        <h3
          style={{
            color: "#0A6B34",
            fontSize: "14px",
            margin: 0,
            textTransform: "uppercase",
            letterSpacing: "0.8px",
            fontWeight: 800,
          }}
        >
          {title} <span style={{ color: "#6B7169" }}>({count})</span>
        </h3>
        <span style={{ fontSize: "12px", color: "#6B7169" }}>
          {open ? "▲" : "▼"}
        </span>
      </button>

      {open && (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {children}
        </div>
      )}
    </div>
  );
}

function InterestCard({
  profile,
  status,
  timestamp,
  isMobile,
  actions,
  busy,
  fromPath,
  agent,
  agentFor,
}) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [hovered, setHovered] = useState(false);

  if (!profile) {
    return (
      <div style={cardStyle}>
        <p style={{ margin: 0, color: "#888" }}>User deleted</p>
      </div>
    );
  }

  const statusBadges = {
    pending: { bg: "linear-gradient(135deg, #fef3c7, #fde68a)", color: "#92400e", text: "⏳ Pending" },
    accepted: { bg: "linear-gradient(135deg, #dcfce7, #bbf7d0)", color: "#166534", text: "✅ Accepted" },
    declined: { bg: "linear-gradient(135deg, #fee2e2, #fecaca)", color: "#991b1b", text: "✖️ Declined" },
    shortlisted: { bg: "linear-gradient(135deg, #E8F5EE, #fbcfe8)", color: "#9f1239", text: "❤️ Shortlisted" },
  };
  const statusStyle = statusBadges[status] || statusBadges.pending;
  const isOnline = profile.is_online === true;

  return (
    <>
    {agent && (
      <AgentCard
        style={{ marginBottom: "-6px", borderRadius: "16px 16px 0 0" }}
        agent={agent}
        label={agentFor === "sent" ? (status === "accepted" ? "✅ Accepted by the Agent of this profile" : status === "declined" ? "Declined by the Agent of this profile" : "Agent is handling this profile") : "Interest sent by an Agent"}
        forProfile={{ name: profile.name }}
      />
    )}
    <div
      className="interest-card-hover"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        ...cardStyle,
        opacity: busy ? 0.5 : 1,
        boxShadow: hovered
          ? "0 12px 30px rgba(10,107,52,0.12)"
          : "0 4px 14px rgba(0,0,0,0.05)",
      }}
    >
      <div
        style={{
          display: "flex",
          gap: "14px",
          flexDirection: isMobile ? "column" : "row",
          alignItems: isMobile ? "center" : "flex-start",
          textAlign: isMobile ? "center" : "left",
        }}
      >
        <Link
          to={`/profile/${profile.id}`}
          state={{ from: fromPath }}
          style={{ position: "relative", flexShrink: 0 }}
        >
          <div
            style={{
              width: isMobile ? "88px" : "80px",
              height: isMobile ? "88px" : "80px",
              borderRadius: "50%",
              background: "linear-gradient(135deg, #E8F5EE, #EAE7DF)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "32px",
              overflow: "hidden",
              border: "3px solid white",
              boxShadow: "0 6px 20px rgba(10,107,52,0.12)",
            }}
          >
            {profile.photo_url ? (
              <img
                src={profile.photo_url}
                alt={profile.name}
                onLoad={() => setImgLoaded(true)}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  opacity: imgLoaded ? 1 : 0,
                  transition: "opacity 0.4s ease",
                }}
              />
            ) : (
              "👤"
            )}
          </div>
          {isOnline && (
            <span
              style={{
                position: "absolute",
                bottom: "2px",
                right: "2px",
                width: "16px",
                height: "16px",
                borderRadius: "50%",
                background: "#16a34a",
                border: "3px solid white",
              }}
            />
          )}
        </Link>

        <div style={{ flex: 1, minWidth: 0, width: isMobile ? "100%" : "auto" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              justifyContent: isMobile ? "center" : "flex-start",
              flexWrap: "wrap",
              marginBottom: "6px",
            }}
          >
            <h3 style={{ margin: 0, color: "#161816", fontSize: "17px", fontWeight: 800 }}>
              {profile.name || "Anonymous"}
            </h3>
            {profile.is_verified && (
              <span
                style={{
                  background: "#dbeafe",
                  color: "#1e40af",
                  fontSize: "10px",
                  fontWeight: 700,
                  padding: "2px 8px",
                  borderRadius: "10px",
                }}
              >
                ✓ Verified
              </span>
            )}
          </div>

          <div
            style={{
              fontSize: "13px",
              color: "#6B7169",
              marginBottom: "8px",
              display: "flex",
              gap: "10px",
              justifyContent: isMobile ? "center" : "flex-start",
              flexWrap: "wrap",
            }}
          >
            {profile.age && <span>🎂 {profile.age} yrs</span>}
            {profile.location && <span>📍 {profile.location}</span>}
          </div>

          {profile.community && (
            <div
              style={{
                display: "inline-block",
                background: "#E8F5EE",
                color: "#0A6B34",
                fontSize: "11px",
                fontWeight: 700,
                padding: "3px 10px",
                borderRadius: "20px",
                marginBottom: "10px",
                textTransform: "capitalize",
              }}
            >
              🏷️ {profile.community}
            </div>
          )}

          {profile.bio && (
            <p
              style={{
                margin: "6px 0 0 0",
                fontStyle: "italic",
                color: "#6b7280",
                fontSize: "12px",
                lineHeight: 1.5,
              }}
            >
              "{profile.bio.length > 90 ? profile.bio.slice(0, 90) + "..." : profile.bio}"
            </p>
          )}

          {timestamp && (
            <div style={{ marginTop: "8px", fontSize: "11px", color: "#aaa", fontWeight: 500 }}>
              🕐 {formatTime(timestamp)}
            </div>
          )}

          <div
            style={{
              marginTop: "10px",
              display: "inline-block",
              padding: "4px 12px",
              borderRadius: "12px",
              fontSize: "11px",
              fontWeight: 800,
              background: statusStyle.bg,
              color: statusStyle.color,
            }}
          >
            {statusStyle.text}
          </div>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          gap: "8px",
          flexWrap: "wrap",
          marginTop: "14px",
          justifyContent: isMobile ? "center" : "flex-start",
        }}
      >
        {actions}
        <Link
          to={`/profile/${profile.id}`}
          state={{ from: fromPath }}
          style={viewBtnStyle}
        >
          👁️ View Profile
        </Link>
      </div>
    </div>
    </>
  );
}

function ElegantEmpty({ emoji, title, subtitle, buttonLabel, buttonLink }) {
  return (
    <div
      style={{
        textAlign: "center",
        padding: "60px 24px",
        background: "white",
        borderRadius: "20px",
        boxShadow: "0 8px 30px rgba(10,107,52,0.06)",
        border: "1px solid #EAE7DF",
      }}
    >
      <div
        style={{
          width: "80px",
          height: "80px",
          margin: "0 auto 20px",
          borderRadius: "50%",
          background: "linear-gradient(135deg, #E8F5EE, #EAE7DF)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "36px",
        }}
      >
        {emoji}
      </div>
      <h3
        style={{
          color: "#0A6B34",
          margin: "0 0 10px 0",
          fontSize: "18px",
          fontFamily: "'Playfair Display', serif",
          fontWeight: 700,
        }}
      >
        {title}
      </h3>
      <p
        style={{
          color: "#6B7169",
          fontSize: "13px",
          margin: "0 0 24px 0",
          maxWidth: "360px",
          marginLeft: "auto",
          marginRight: "auto",
          lineHeight: 1.6,
        }}
      >
        {subtitle}
      </p>
      {buttonLabel && buttonLink && (
        <Link
          to={buttonLink}
          style={{
            background: "linear-gradient(135deg, #0A6B34, #05451F)",
            color: "white",
            padding: "12px 28px",
            borderRadius: "12px",
            textDecoration: "none",
            fontWeight: 700,
            fontSize: "14px",
            display: "inline-block",
            boxShadow: "0 8px 24px rgba(10,107,52,0.3)",
          }}
        >
          {buttonLabel}
        </Link>
      )}
    </div>
  );
}

function formatTime(ts) {
  if (!ts) return "";
  const d = new Date(ts);
  const now = new Date();
  const diffMins = Math.floor((now - d) / 60000);
  const diffHrs = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHrs / 24);
  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHrs < 24) return `${diffHrs}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

function shadeColor(hex) {
  const c = hex.replace("#", "");
  const num = parseInt(c, 16);
  const r = Math.max(0, (num >> 16) - 30);
  const g = Math.max(0, ((num >> 8) & 0xff) - 30);
  const b = Math.max(0, (num & 0xff) - 30);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

const pageBgStyle = {
  minHeight: "100vh",
  background: "linear-gradient(180deg, #FBF9F4 0%, #E8F5EE 100%)",
  paddingBottom: "40px",
};

const containerStyle = {
  maxWidth: "840px",
  margin: "0 auto",
  padding: "20px 16px",
};

const headerCardStyle = {
  position: "relative",
  overflow: "hidden",
  borderRadius: "24px",
  background: "linear-gradient(150deg, #05451F 0%, #0A6B34 100%)",
  padding: "28px 24px",
  marginBottom: "20px",
  boxShadow: "0 20px 50px rgba(10,107,52,0.25)",
};

const headerPatternStyle = {
  position: "absolute",
  top: "-60px",
  right: "-60px",
  width: "220px",
  height: "220px",
  borderRadius: "50%",
  background: "radial-gradient(circle, rgba(212,160,23,0.35), transparent 70%)",
  pointerEvents: "none",
};

const headerContentStyle = { position: "relative", zIndex: 1, textAlign: "center" };

const headerIconWrapStyle = {
  width: "56px",
  height: "56px",
  borderRadius: "16px",
  background: "rgba(255,255,255,0.15)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: "28px",
  margin: "0 auto 12px",
  border: "1px solid rgba(255,255,255,0.25)",
};

const headerTitleStyle = {
  fontFamily: "'Playfair Display', serif",
  fontSize: "26px",
  fontWeight: 900,
  color: "white",
  margin: "0 0 4px 0",
};

const headerSubStyle = {
  color: "rgba(255,255,255,0.85)",
  fontSize: "13px",
  margin: "0 0 20px 0",
  fontWeight: 500,
};

const statsRowStyle = {
  display: "flex",
  gap: "10px",
  justifyContent: "center",
  flexWrap: "wrap",
};

const statPillStyle = {
  background: "rgba(255,255,255,0.95)",
  backdropFilter: "blur(10px)",
  borderRadius: "12px",
  padding: "8px 14px",
  display: "flex",
  alignItems: "center",
  gap: "8px",
  boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
  minWidth: "100px",
};

const tabsWrapStyle = {
  display: "flex",
  gap: "8px",
  overflowX: "auto",
  paddingBottom: "6px",
  WebkitOverflowScrolling: "touch",
  scrollbarWidth: "none",
};

const tabPillStyle = {
  border: "none",
  padding: "12px 18px",
  borderRadius: "14px",
  fontSize: "13px",
  fontWeight: 800,
  cursor: "pointer",
  fontFamily: "inherit",
  display: "flex",
  alignItems: "center",
  gap: "8px",
  whiteSpace: "nowrap",
  flexShrink: 0,
};

const cardStyle = {
  background: "white",
  borderRadius: "22px",
  padding: "18px",
  boxShadow: "0 4px 14px rgba(0,0,0,0.05)",
  border: "1px solid #EAE7DF",
  transition: "opacity 0.2s",
};

const acceptBtnStyle = {
  background: "#0A6B34",
  color: "white",
  border: "none",
  minHeight: "44px",
  padding: "10px 18px",
  borderRadius: "999px",
  fontSize: "13px",
  fontWeight: 800,
  cursor: "pointer",
  fontFamily: "inherit",
  flex: 1,
};

const declineBtnStyle = {
  background: "white",
  color: "#161816",
  border: "1.5px solid #EAE7DF",
  minHeight: "44px",
  padding: "10px 18px",
  borderRadius: "999px",
  fontSize: "13px",
  fontWeight: 800,
  cursor: "pointer",
  fontFamily: "inherit",
  flex: 1,
};

const removeBtnStyle = {
  background: "white",
  color: "#991b1b",
  border: "1.5px solid #fecaca",
  padding: "8px 16px",
  borderRadius: "10px",
  fontSize: "12px",
  fontWeight: 700,
  cursor: "pointer",
  fontFamily: "inherit",
};

const messageBtnStyle = {
  background: "linear-gradient(135deg, #F3D37A, #C89B3C)",
  color: "#064E24",
  border: "none",
  minHeight: "44px",
  lineHeight: "24px",
  boxSizing: "border-box",
  padding: "10px 22px",
  borderRadius: "999px",
  fontSize: "13px",
  fontWeight: 800,
  cursor: "pointer",
  textDecoration: "none",
  display: "inline-block",
};

const viewBtnStyle = {
  background: "white",
  color: "#1e3a8a",
  border: "1.5px solid #e5e7eb",
  padding: "8px 16px",
  borderRadius: "10px",
  fontSize: "12px",
  fontWeight: 700,
  cursor: "pointer",
  textDecoration: "none",
  display: "inline-block",
};

const errorCardStyle = {
  background: "white",
  borderRadius: "20px",
  padding: "60px 20px",
  textAlign: "center",
  border: "1px solid #EAE7DF",
};

const spinnerStyle = {
  width: "40px",
  height: "40px",
  border: "4px solid #EAE7DF",
  borderTop: "4px solid #0A6B34",
  borderRadius: "50%",
  animation: "spin 1s linear infinite",
  margin: "0 auto",
};

export default Interests;
