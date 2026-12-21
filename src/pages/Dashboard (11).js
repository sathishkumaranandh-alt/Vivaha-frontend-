import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import supabase from "../supabaseClient";
import { getPageTheme } from "../utils/pageTheme";
import ProfileAnalytics from "../components/ProfileAnalytics";
import ProfileCompletionCard from "../components/ProfileCompletionCard";
import ProfileCard from "../components/ProfileCard";
import { NearbyRadar } from "../components/HomeNearby";
import PreferenceMatches from "../components/PreferenceMatches";
import { apiFetch } from "../utils/api";

/* ============================================ */
/* 🌿 GREEN GLASS THEME TOKENS                  */
/* ============================================ */
const PAGE_BG = "#FFFFFF"; // global Sunset Candy background comes from styles/glass-theme.css
const C_BODY = "var(--vg-text)";
const C_HEADING = "var(--vg-accent)";
const C_MUTED = "var(--vg-muted)";

const DK = { ink: "#161816", muted: "#5C635D", line: "#EAE7DF" };
const DPATH = {
  heart: "M12 20s-7-4.500-7-10a4 4 0 0 1 7-2.500A4 4 0 0 1 19 10c0 5.500-7 10-7 10Z",
  mail: "M3 5h18v14H3zM3 7l9 6 9-6",
  mark: "M6 4h12v17l-6-4-6 4V4Z",
  chat: "M4 5h16v11H9l-5 4V5Z",
  arrow: "M5 12h14M13 6l6 6-6 6",
};
function DIcon({ n, s = 20, c = "currentColor" }) {
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0 }}>
      <path d={DPATH[n]} />
    </svg>
  );
}
const STRENGTH_FIELDS = ["name", "dob", "gender", "religion", "caste", "location", "education", "occupation", "bio", "photo_url", "community", "mobile", "marital_status", "family_type", "food_pref"];

function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [plan, setPlan] = useState("free");
  const [counts, setCounts] = useState({
    matches: 0,
    interests: 0,
    shortlisted: 0,
    messages: 0,
  });
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTgBanner, setShowTgBanner] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 900);

  const [pageTheme, setPageTheme] = useState(getPageTheme("dashboard"));

  useEffect(() => {
    const h = () => setIsMobile(window.innerWidth < 900);
    window.addEventListener("resize", h);
    return () => window.removeEventListener("resize", h);
  }, []);

  useEffect(() => {
    const handler = () => setPageTheme(getPageTheme("dashboard"));
    window.addEventListener("theme-refresh", handler);
    return () => window.removeEventListener("theme-refresh", handler);
  }, []);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          navigate("/login");
          return;
        }
        setUser(user);

        // 📱 Telegram nudge: show only if not linked and not dismissed
        try {
          const dismissed = localStorage.getItem("tg_banner_dismissed") === "1";
          if (!dismissed) {
            const { data: tg } = await supabase
              .from("users")
              .select("telegram_chat_id")
              .eq("id", user.id)
              .single();
            if (tg && !tg.telegram_chat_id) setShowTgBanner(true);
          }
        } catch (e) { /* ignore */ }

        const profileRes = await apiFetch(`/profile/${user.id}`);
        let myProfile = null;
        if (profileRes.ok) {
          const data = await profileRes.json();
          myProfile = data.profile;
          setProfile(myProfile);
        }

        // 🛡️ SECURITY FIX: Switched to apiFetch for all 4 calls
        const [intRes, shortRes, msgRes, matchRes] = await Promise.all([
          apiFetch(`/interests/received/${user.id}?status=pending`),
          apiFetch(`/interests/shortlisted/${user.id}`),
          apiFetch(`/messages/unread/${user.id}`),
          apiFetch(`/interests/received/${user.id}?status=accepted`),
        ]);

        const newCounts = { matches: 0, interests: 0, shortlisted: 0, messages: 0 };
        if (intRes.ok) newCounts.interests = (await intRes.json()).total || 0;
        if (shortRes.ok) newCounts.shortlisted = (await shortRes.json()).total || 0;
        if (msgRes.ok) newCounts.messages = (await msgRes.json()).unreadCount || 0;
        if (matchRes.ok) newCounts.matches = (await matchRes.json()).total || 0;
        setCounts(newCounts);

        // ============================================
        // 🔧 FIX: Recommendations + Fallback to Search
        // ============================================
        let recList = [];
        try {
          const recRes = await apiFetch(`/profile/recommendations/${user.id}`);
          if (recRes.ok) {
            const data = await recRes.json();
            recList = data.recommendations || [];
            console.log("📥 Recommendations count:", recList.length);
          } else {
            console.warn("⚠️ Recommendations API failed:", recRes.status);
          }
        } catch (e) {
          console.error("❌ Recommendations error:", e);
        }

        // 🔧 FALLBACK: If empty, fetch from search API
        if (recList.length === 0 && myProfile) {
          console.log("⚠️ Empty recommendations, using fallback search...");
          const myGender = (myProfile.gender || "").toLowerCase();
          const opposite = myGender === "male" ? "female" : "male";

          try {
            // 🛡️ SECURITY FIX: Switched to apiFetch & removed viewerId
            const fbRes = await apiFetch(
              `/profile/search?gender=${opposite}`
            );
            if (fbRes.ok) {
              const fbData = await fbRes.json();
              recList = (fbData.results || [])
                .filter((p) => p.id !== user.id)
                .slice(0, 12);
              console.log("📥 Fallback count:", recList.length);
            }
          } catch (e) {
            console.error("❌ Fallback error:", e);
          }
        }

        // 🔧 SECOND FALLBACK: If still empty, fetch without gender filter
        if (recList.length === 0) {
          console.log("⚠️ Still empty, fetching all profiles...");
          try {
            // 🛡️ SECURITY FIX: Switched to apiFetch & removed viewerId
            const allRes = await apiFetch(
              `/profile/search`
            );
            if (allRes.ok) {
              const allData = await allRes.json();
              recList = (allData.results || [])
                .filter((p) => p.id !== user.id)
                .slice(0, 12);
              console.log("📥 All profiles count:", recList.length);
            }
          } catch (e) {
            console.error("❌ All profiles error:", e);
          }
        }

        setRecent(recList);

        // 🛡️ SECURITY FIX: Switched to apiFetch
        const planRes = await apiFetch(`/plans/user-plan/${user.id}`);
        if (planRes.ok) {
          const data = await planRes.json();
          setPlan((data.plan || "Free").toLowerCase());
        }
      } catch (err) {
        console.error("Dashboard load error:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [navigate]);

  if (loading) {
    return (
      <div
        style={{
          padding: "80px 20px",
          textAlign: "center",
          background: PAGE_BG,
          minHeight: "100vh",
        }}
      >
        <div style={spinnerStyle} />
        <p style={{ color: C_MUTED, marginTop: "16px" }}>
          Loading dashboard...
        </p>
      </div>
    );
  }

  const strength = profile ? Math.round((STRENGTH_FIELDS.filter((f) => profile[f]).length / STRENGTH_FIELDS.length) * 100) : 0;
  const oppGender = String(profile?.gender || "").toLowerCase() === "male" ? "female" : "male";
  const premium = (recent || []).filter((p) => p && (p.member_tier || p.owner_is_paid)).slice(0, 10);

  const pageHeading = C_HEADING;
  const pageMuted = C_MUTED;
  const pageLink = C_HEADING;
  const baseSize = `${pageTheme.baseSize}px`;
  const headingSize = `${pageTheme.headingSize}px`;
  const headingSizeMobile = `${Math.round(pageTheme.headingSize * 0.85)}px`;

  const cardStyle = {
    background: "rgba(255,255,255,0.64)",
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    border: "1px solid rgba(255,255,255,0.88)",
    borderRadius: "22px",
    boxShadow: "0 10px 30px rgba(var(--vg-accent-rgb),0.09)",
    padding: isMobile ? "16px" : "22px",
    boxSizing: "border-box",
  };

  const S = {
    page: {
      background: PAGE_BG,
      minHeight: "calc(100vh - 70px)",
      fontSize: baseSize,
      color: C_BODY,
      boxSizing: "border-box",
    },
    layout: {
      maxWidth: "1400px",
      margin: "0 auto",
      padding: isMobile ? "14px" : "28px 32px 50px",
      display: isMobile ? "block" : "grid",
      gridTemplateColumns: isMobile ? undefined : "245px 1fr",
      gap: "22px",
      alignItems: "start",
    },
    sidebar: {
      background: "rgba(255,255,255,0.58)",
      backdropFilter: "blur(22px)",
      WebkitBackdropFilter: "blur(22px)",
      border: "1px solid rgba(255,255,255,0.85)",
      borderRadius: "24px",
      boxShadow: "0 12px 35px rgba(var(--vg-accent-rgb),0.10)",
      padding: "18px",
      position: isMobile ? "static" : "sticky",
      top: "90px",
      marginBottom: isMobile ? "16px" : 0,
    },
    navItem: {
      display: "flex",
      alignItems: "center",
      gap: "12px",
      padding: "11px 14px",
      borderRadius: "14px",
      color: pageMuted,
      textDecoration: "none",
      fontSize: "13px",
      fontWeight: 600,
      marginBottom: "2px",
      cursor: "pointer",
    },
    navItemActive: {
      display: "flex",
      alignItems: "center",
      gap: "12px",
      padding: "11px 14px",
      borderRadius: "999px",
      background: "#E8F5EE",
      boxShadow: "none",
      color: "#0A6B34",
      fontSize: "13px",
      fontWeight: 600,
      marginBottom: "2px",
      cursor: "pointer",
    },
    badgeDot: {
      marginLeft: "auto",
      background: "rgba(var(--vg-accent-rgb),0.14)",
      color: "var(--vg-accent)",
      fontSize: "10px",
      padding: "2px 7px",
      borderRadius: "10px",
      fontWeight: 700,
    },
    header: { marginBottom: "20px" },
    h1: {
      fontFamily: "'Playfair Display', serif",
      fontSize: isMobile ? headingSizeMobile : headingSize,
      fontWeight: 700,
      color: pageHeading,
      marginBottom: "4px",
    },
    sub: { color: pageMuted, fontSize: baseSize, margin: 0 },
    statsGrid: {
      display: "grid",
      gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(4, 1fr)",
      gap: isMobile ? "10px" : "16px",
      marginBottom: "24px",
    },
    statCard: { ...cardStyle, transition: "transform .25s ease, box-shadow .25s ease" },
    iconBubble: {
      width: "40px", height: "40px", borderRadius: "14px", fontSize: "20px",
      display: "flex", alignItems: "center", justifyContent: "center",
      background: "rgba(255,255,255,0.65)", border: "1px solid rgba(255,255,255,0.9)",
      boxShadow: "0 4px 12px rgba(var(--vg-accent-rgb),0.10)",
    },
    statTop: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: "10px",
    },
    statValue: {
      fontFamily: "'Playfair Display', serif",
      fontSize: isMobile ? "26px" : "32px",
      fontWeight: 700,
      color: pageHeading,
      lineHeight: 1,
      marginBottom: "4px",
    },
    statLabel: { fontSize: "11px", color: pageMuted, fontWeight: 500 },
    sectionHead: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "baseline",
      marginBottom: "14px",
    },
    sectionTitle: {
      fontFamily: "Catamaran, 'Playfair Display', serif",
      fontWeight: 800,
      fontSize: isMobile ? "21px" : "24px",
      color: pageHeading,
      margin: 0,
    },
    viewAll: {
      color: pageLink,
      fontSize: "13px",
      fontWeight: 600,
      textDecoration: "none",
    },
    quote: {
      ...cardStyle,
      marginTop: "24px",
      display: "flex",
      alignItems: "center",
      gap: "20px",
    },
    emptyState: {
      ...cardStyle,
      gridColumn: "1 / -1",
      textAlign: "center",
      padding: "40px 20px",
    },
  };

  return (
    <div style={S.page}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Catamaran:wght@600;700;800&family=Playfair+Display:ital,wght@0,600;0,700;1,500&display=swap');

        /* ---- sidebar links ---- */
        .glx-nav { transition: background .2s ease, color .2s ease, transform .2s ease; }
        .glx-nav:hover { background: rgba(255,255,255,0.7); color: var(--vg-accent) !important; transform: translateX(3px); }

        /* ---- hover lift on stat cards ---- */
        .glx-lift:hover { transform: translateY(-4px); box-shadow: 0 16px 38px rgba(var(--vg-accent-rgb),0.16) !important; }

        /* ---- existing child cards (analytics / profile completion) → same glass ---- */
        .glx-embed > div {
          background: rgba(255,255,255,0.64) !important;
          backdrop-filter: blur(20px) !important;
          -webkit-backdrop-filter: blur(20px) !important;
          border: 1px solid rgba(255,255,255,0.88) !important;
          border-radius: 22px !important;
          box-shadow: 0 10px 30px rgba(var(--vg-accent-rgb),0.09) !important;
        }

        /* ---- browsers without backdrop-filter: stay readable ---- */
        @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
          .glx-embed > div { background: rgba(255,255,255,0.85) !important; }
        }

        .vivah-carousel {
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        .vivah-carousel::-webkit-scrollbar {
          display: none;
        }
        .vivah-carousel-arrow {
          opacity: 0;
          transition: opacity 0.25s ease, transform 0.2s ease;
        }
        .vivah-carousel-wrap:hover .vivah-carousel-arrow {
          opacity: 1;
        }
        .vivah-carousel-arrow:hover {
          transform: translateY(-50%) scale(1.1) !important;
        }
      `}</style>

      <div style={S.layout}>
        {/* SIDEBAR */}
        <aside style={S.sidebar}>
          <div className="glx-nav-active" style={S.navItemActive}>🏠 Dashboard</div>
          <Link to={`/profile`} className="glx-nav" style={S.navItem}>👤 My Profile</Link>
          <Link to="/matches" className="glx-nav" style={S.navItem}>💕 My Matches</Link>
          <Link to="/interests?tab=shortlisted" className="glx-nav" style={S.navItem}>♡ Shortlisted Profiles</Link>
          <Link to="/interests?tab=received" className="glx-nav" style={S.navItem}>💌 Interests Received</Link>
          <Link to="/interests?tab=sent" className="glx-nav" style={S.navItem}>📤 Interests Sent</Link>
          <Link to="/messages" className="glx-nav" style={S.navItem}>
            💬 Messages
            {counts.messages > 0 && <span style={S.badgeDot}>{counts.messages}</span>}
          </Link>
          <Link to="/visitors" className="glx-nav" style={S.navItem}>👀 Who Viewed Me</Link>
          <Link to="/settings" className="glx-nav" style={S.navItem}>⚙️ Settings</Link>
        </aside>

        {/* MAIN CONTENT */}
        <main>
          {/* GREETING */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", marginBottom: "16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
              <div style={{ width: "48px", height: "48px", borderRadius: "50%", flexShrink: 0, border: "2px solid #B8862B", overflow: "hidden", background: "linear-gradient(135deg,#0A6B34,#05451F)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: "18px" }}>
                {profile?.photo_url && !String(profile.photo_url).startsWith("data:image/svg")
                  ? <img src={profile.photo_url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                  : String(profile?.name || user?.email || "U").trim().charAt(0).toUpperCase()}
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: "12px", color: pageMuted, fontWeight: 600 }}>Vanakkam</div>
                <div style={{ fontFamily: "Catamaran, sans-serif", fontWeight: 800, fontSize: isMobile ? "22px" : "26px", lineHeight: 1.1, color: DK.ink, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {profile?.name || user?.email?.split("@")[0] || "there"}
                </div>
              </div>
            </div>
            <span style={{ flexShrink: 0, padding: "5px 12px", borderRadius: "999px", fontSize: "12px", fontWeight: 800, textTransform: "capitalize", background: plan === "free" ? "#fff" : "linear-gradient(135deg,#F3D37A,#C89B3C)", color: plan === "free" ? DK.muted : "#064E24", border: plan === "free" ? `1px solid ${DK.line}` : "0" }}>
              {plan}
            </span>
          </div>

          {/* PROFILE STRENGTH */}
          <div style={{ borderRadius: "24px", background: "linear-gradient(150deg,#05451F 0%,#0A6B34 100%)", padding: "16px", display: "flex", gap: "14px", alignItems: "center", position: "relative", overflow: "hidden", marginBottom: "16px", color: "#fff" }}>
            <div style={{ position: "absolute", right: "-50px", top: "-50px", width: "150px", height: "150px", borderRadius: "50%", border: "20px solid rgba(243,211,122,.12)" }} />
            <div style={{ position: "relative", width: "64px", height: "64px", flexShrink: 0 }}>
              <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">
                <circle cx="32" cy="32" r="27" fill="none" stroke="rgba(255,255,255,.2)" strokeWidth="7" />
                <circle cx="32" cy="32" r="27" fill="none" stroke="#F3D37A" strokeWidth="7" strokeLinecap="round" strokeDasharray="169.6" strokeDashoffset={169.6 * (1 - strength / 100)} transform="rotate(-90 32 32)" />
              </svg>
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Catamaran, sans-serif", fontWeight: 800, fontSize: "17px" }}>{strength}%</div>
            </div>
            <div style={{ position: "relative", flex: 1, minWidth: 0 }}>
              <div style={{ fontFamily: "Catamaran, sans-serif", fontWeight: 800, fontSize: "18px", lineHeight: 1.15 }}>
                {strength >= 100 ? "Your profile is complete" : `Profile ${strength}% complete`}
              </div>
              <div style={{ fontSize: "12.5px", color: "#D1FAE5", marginTop: "3px", lineHeight: 1.4 }}>
                {strength >= 100 ? "Complete profiles get the most interests." : "Add your jathakam and a voice intro to get more interests."}
              </div>
            </div>
            {strength < 100 && (
              <Link to="/profile" style={{ position: "relative", minHeight: "44px", padding: "0 16px", borderRadius: "999px", background: "#F3D37A", color: "#064E24", fontWeight: 800, fontSize: "13px", display: "flex", alignItems: "center", textDecoration: "none", flexShrink: 0 }}>Finish</Link>
            )}
          </div>

          {showTgBanner && (
            <div
              style={{
                ...cardStyle,
                marginBottom: "20px",
                padding: "14px 16px",
                display: "flex",
                alignItems: "center",
                gap: "12px",
                flexWrap: "wrap",
              }}
            >
              <div style={{ fontSize: "26px" }}>📱</div>
              <div style={{ flex: 1, minWidth: "180px" }}>
                <div style={{ fontWeight: 700, fontSize: "14px" }}>Get instant alerts on Telegram</div>
                <div style={{ fontSize: "12px", opacity: 0.75 }}>
                  New matches, interests and profile views — right on your phone.
                </div>
              </div>
              <Link
                to="/settings"
                style={{ padding: "9px 16px", borderRadius: "10px", background: "#229ED9", color: "#fff", fontWeight: 700, fontSize: "13px", textDecoration: "none" }}
              >
                Connect
              </Link>
              <button
                onClick={() => {
                  try { localStorage.setItem("tg_banner_dismissed", "1"); } catch (e) { /* ignore */ }
                  setShowTgBanner(false);
                }}
                aria-label="Dismiss"
                style={{ background: "transparent", border: "none", fontSize: "18px", cursor: "pointer", opacity: 0.6 }}
              >
                ✕
              </button>
            </div>
          )}


          {/* STATS */}
          <div style={S.statsGrid}>
            {[
              { to: "/matches", ico: "heart", v: counts.matches, l: "New matches", hot: true },
              { to: "/interests", ico: "mail", v: counts.interests, l: "Interests received" },
              { to: "/interests?tab=shortlisted", ico: "mark", v: counts.shortlisted, l: "Shortlisted" },
              { to: "/messages", ico: "chat", v: counts.messages, l: "Unread messages" },
            ].map((t) => (
              <Link key={t.l} to={t.to} className="glx-lift" style={{ ...S.statCard, textDecoration: "none", display: "flex", flexDirection: "column", gap: "8px", background: t.hot ? "linear-gradient(150deg,#05451F 0%,#0A6B34 100%)" : "#fff", border: t.hot ? "0" : `1px solid ${DK.line}`, color: t.hot ? "#fff" : DK.ink, boxShadow: "0 6px 18px rgba(10,107,52,.08)", backdropFilter: "none", WebkitBackdropFilter: "none" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ width: "38px", height: "38px", borderRadius: "12px", background: t.hot ? "rgba(255,255,255,.16)" : "#E8F5EE", display: "flex", alignItems: "center", justifyContent: "center" }}><DIcon n={t.ico} c={t.hot ? "#F3D37A" : "#0A6B34"} /></span>
                  <DIcon n="arrow" s={16} c={t.hot ? "#D1FAE5" : DK.muted} />
                </div>
                <div style={{ fontFamily: "Catamaran, sans-serif", fontWeight: 800, fontSize: isMobile ? "30px" : "34px", lineHeight: 1 }}>{t.v}</div>
                <div style={{ fontSize: "12.5px", fontWeight: 700, color: t.hot ? "#D1FAE5" : DK.muted }}>{t.l}</div>
              </Link>
            ))}
          </div>

          {/* NEARBY RADAR */}
          <div style={{ marginBottom: "8px" }}>
            <NearbyRadar me={profile} gender={oppGender} isLoggedIn={!!user} />
          </div>

          {/* PREFERRED BRIDE / GROOM */}
          {profile && profile.gender && (
            <PreferenceMatches profile={profile} isMobile={isMobile} onSaved={(p) => setProfile((old) => ({ ...(old || {}), ...p }))} />
          )}

          {/* PREMIUM MEMBERS */}
          {premium.length > 0 && (
            <div style={{ marginBottom: "24px" }}>
              <div style={S.sectionHead}>
                <h2 style={S.sectionTitle}>Premium members</h2>
                <Link to={`/search?gender=${oppGender}`} style={S.viewAll}>See all</Link>
              </div>
              <RecommendedCarousel profiles={premium} isMobile={isMobile} />
            </div>
          )}

          <div style={S.sectionHead}>
            <h2 style={S.sectionTitle}>💫 Recommended for You</h2>
            <Link to="/recommendations" style={S.viewAll}>
              View All →
            </Link>
          </div>

          {recent.length === 0 ? (
            <div style={S.emptyState}>
              <div style={{ fontSize: "50px", marginBottom: "8px" }}>🔎</div>
              <p style={{ color: pageMuted, fontSize: baseSize, margin: 0 }}>
                No suggestions yet.{" "}
                <Link
                  to="/profile"
                  style={{ color: pageLink, fontWeight: "bold" }}
                >
                  Complete your profile
                </Link>{" "}
                to see personalized matches.
              </p>
            </div>
          ) : (
            <RecommendedCarousel profiles={recent} isMobile={isMobile} />
          )}

          {user?.id && (
            <div className="glx-embed">
              <ProfileAnalytics userId={user.id} isMobile={isMobile} />
            </div>
          )}

          {strength < 100 && (
            <div className="glx-embed">
              <ProfileCompletionCard profile={profile || {}} isMobile={isMobile} />
            </div>
          )}

          <div style={S.quote}>
            <div style={{ fontSize: "32px" }}>💑</div>
            <p
              style={{
                fontFamily: "'Playfair Display', serif",
                fontStyle: "italic",
                fontSize: isMobile ? "14px" : "16px",
                color: pageHeading,
                lineHeight: 1.5,
                margin: 0,
              }}
            >
              "A good marriage is not just about finding the right person, but about building a beautiful future together."
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}

/* ============================================ */
/* RECOMMENDED CAROUSEL */
/* ============================================ */
function RecommendedCarousel({ profiles, isMobile }) {
  const scrollRef = useRef(null);
  const [showLeftFade, setShowLeftFade] = useState(false);
  const [showRightFade, setShowRightFade] = useState(true);

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const el = scrollRef.current;
    setShowLeftFade(el.scrollLeft > 10);
    setShowRightFade(el.scrollLeft + el.clientWidth < el.scrollWidth - 10);
  };

  const scroll = (dir) => {
    if (!scrollRef.current) return;
    const cardW = isMobile ? 150 : 190;
    scrollRef.current.scrollBy({ left: dir * cardW * 2, behavior: "smooth" });
  };

  if (!profiles || profiles.length === 0) return null;

  const cardWidth = isMobile ? "150px" : "190px";

  return (
    <div style={{ position: "relative" }} className="vivah-carousel-wrap">
      <div
        ref={scrollRef}
        className="vivah-carousel"
        onScroll={handleScroll}
        style={{
          display: "flex",
          gap: 0,
          overflowX: "auto",
          scrollSnapType: "x mandatory",
          paddingBottom: "10px",
          scrollBehavior: "smooth",
          WebkitOverflowScrolling: "touch",
        }}
      >
        {profiles.map((u) => (
          <div
            key={u.id}
            style={{
              flex: "0 0 auto",
              width: cardWidth,
              scrollSnapAlign: "start",
            }}
          >
            <ProfileCard user={u} isMobile={isMobile} />
          </div>
        ))}
      </div>

      {showLeftFade && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            bottom: 0,
            width: "30px",
            background:
              "linear-gradient(90deg, var(--vg-bg-base), rgba(251,249,244,0))",
            pointerEvents: "none",
            zIndex: 3,
          }}
        />
      )}

      {showRightFade && (
        <div
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            bottom: 0,
            width: "30px",
            background:
              "linear-gradient(270deg, var(--vg-bg-base), rgba(251,249,244,0))",
            pointerEvents: "none",
            zIndex: 3,
          }}
        />
      )}

      {!isMobile && profiles.length > 2 && (
        <>
          <button
            onClick={() => scroll(-1)}
            className="vivah-carousel-arrow"
            style={{
              position: "absolute",
              left: "-18px",
              top: "50%",
              transform: "translateY(-50%)",
              width: "38px",
              height: "38px",
              borderRadius: "50%",
              border: "none",
              background: "white",
              color: "var(--vg-accent)",
              fontSize: "20px",
              fontWeight: 900,
              cursor: "pointer",
              boxShadow: "0 6px 20px rgba(0,0,0,0.15)",
              zIndex: 5,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            aria-label="Scroll left"
          >
            ‹
          </button>
          <button
            onClick={() => scroll(1)}
            className="vivah-carousel-arrow"
            style={{
              position: "absolute",
              right: "-18px",
              top: "50%",
              transform: "translateY(-50%)",
              width: "38px",
              height: "38px",
              borderRadius: "50%",
              border: "none",
              background: "white",
              color: "var(--vg-accent)",
              fontSize: "20px",
              fontWeight: 900,
              cursor: "pointer",
              boxShadow: "0 6px 20px rgba(0,0,0,0.15)",
              zIndex: 5,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            aria-label="Scroll right"
          >
            ›
          </button>
        </>
      )}
    </div>
  );
}

const spinnerStyle = {
  width: "40px",
  height: "40px",
  border: "4px solid rgba(var(--vg-accent-rgb),0.2)",
  borderTop: "4px solid var(--vg-accent)",
  borderRadius: "50%",
  animation: "spin 1s linear infinite",
  margin: "0 auto",
};

export default Dashboard;
