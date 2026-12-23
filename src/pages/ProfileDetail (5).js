import React, { useState, useEffect } from "react";
import {
  useParams,
  useNavigate,
  useLocation,
  Link,
} from "react-router-dom";
import { toast } from "../utils/toast";
import BackButton from "../components/BackButton";
import { AgentCard } from "../components/AgentBadge";
import { apiFetch } from "../utils/api";

function getCardTheme() {
  const D = {
    cardRadius: "14",
    cardShadow: "40",
    photoBlur: "20",
    noPhotoBg: "#E8F5EE",
    noPhotoNameColor: "#0A6B34",
    noPhotoBodyColor: "#5c3030",
    noPhotoIconOpacity: "0.16",
    nameColor: "#ffffff",
    bodyColor: "rgba(255,255,255,0.92)",
    mutedColor: "rgba(255,255,255,0.75)",
  };
  try {
    const raw = localStorage.getItem("vivaha_home_settings_v1");
    const c = raw ? JSON.parse(raw) : {};
    return {
      cardRadius: parseInt(c.card_radius || D.cardRadius),
      cardShadow: parseInt(c.card_shadow || D.cardShadow),
      photoBlur: parseInt(c.card_photo_blur || D.photoBlur),
      noPhotoBg: c.card_no_photo_bg || D.noPhotoBg,
      noPhotoNameColor: c.card_no_photo_name_color || D.noPhotoNameColor,
      noPhotoBodyColor: c.card_no_photo_body_color || D.noPhotoBodyColor,
      noPhotoIconOpacity: c.card_no_photo_icon_opacity || D.noPhotoIconOpacity,
      nameColor: c.card_name_color || D.nameColor,
      bodyColor: c.card_body_color || D.bodyColor,
      mutedColor: c.card_muted_color || D.mutedColor,
    };
  } catch {
    return D;
  }
}

function ProfileDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = getCardTheme();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [matchPopup, setMatchPopup] = useState(null);
  const [photoRequestSent, setPhotoRequestSent] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const res = await apiFetch(`/profile/${id}`);
        if (res.ok) {
          const data = await res.json();
          setProfile(data.profile || null);
          if (data.profile?.contact_request_status === "pending") {
            setPhotoRequestSent(true);
          }
        } else {
          toast.error("Profile not found");
        }
      } catch (err) {
        console.error(err);
        toast.error("Failed to load profile");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  const handleInterest = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const res = await apiFetch("/interests/send", {
        method: "POST",
        body: JSON.stringify({ receiver_id: id }),
      });
      if (res.ok) {
        try {
          const data = await res.json();
          if (data?.status === "accepted" || data?.matched === true) {
            setMatchPopup(profile);
          } else {
            toast.success("💌 Interest sent!");
          }
        } catch {
          toast.success("💌 Interest sent!");
        }
      } else {
        toast.error("Could not send interest");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setBusy(false);
    }
  };

  const handleShortlist = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const res = await apiFetch("/interests/shortlist", {
        method: "POST",
        body: JSON.stringify({
          shortlisted_user_id: id,
        }),
      });
      if (res.ok) toast.success("⭐ Added to shortlist");
      else toast.error("Could not shortlist");
    } catch {
      toast.error("Network error");
    } finally {
      setBusy(false);
    }
  };

  const handleRequestPhoto = async () => {
    if (!id) return;
    try {
      const res = await apiFetch("/photo-requests/request", {
        method: "POST",
        body: JSON.stringify({
          owner_id: id,
        }),
      });
      if (res.ok) {
        setPhotoRequestSent(true);
        toast.success("📩 Photo request sent!");
      } else {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error || "Could not send request");
      }
    } catch {
      toast.error("Network error");
    }
  };

  if (loading) {
    return (
      <div style={pageStyle}>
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

  if (!profile) {
    return (
      <div style={pageStyle}>
        <div style={containerStyle}>
          <BackButton />
          <div style={emptyCardStyle}>
            <div style={{ fontSize: "60px" }}>😕</div>
            <h3 style={{ color: "#0A6B34" }}>Profile not available</h3>
            <button onClick={() => navigate("/discover")} style={primaryBtnStyle}>
              Back to Discover
            </button>
          </div>
        </div>
      </div>
    );
  }

  const {
    name,
    age,
    gender,
    location: userLocation,
    education,
    occupation,
    community,
    photo_url,
    is_verified,
    managed_by_agent,
    agent_name,
    agent_code,
    agent_verified,
    agent_business,
    agent_city,
    mobile: agentMobile,
    is_boosted,
    is_online,
    should_blur_photo,
    should_blur_photos,
    locked_by_paid_member,
    hidden_by_owner,
    owner_is_paid,
    match_score,
    mother_tongue,
    photo_count,
    height,
    company,
    bio,
    marital_status,
    sub_caste,
    income,
    work_location,
    native_place,
    city,
    state,
    country,
    father_name,
    mother_name,
    siblings,
    family_type,
    family_status,
    rashi,
    nakshatram,
    dosham,
    birth_time,
    birth_place,
    about_family,
    pref_age_min,
    pref_age_max,
    pref_height,
    pref_education,
    pref_occupation,
    pref_location,
    pref_community,
  } = profile;

  const hasPhoto = !!photo_url;

  const isPaidLock =
    location.state?.lockedByPaidFromNav === true ||
    locked_by_paid_member === true;

  const shouldBlur =
    location.state?.shouldBlurFromNav === true ||
    should_blur_photo === true ||
    should_blur_photos === true ||
    isPaidLock ||
    hidden_by_owner === true;

  const scorePercent = match_score ? Math.round(match_score) : 0;

  return (
    <div style={pageStyle}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Catamaran:wght@600;700;800&display=swap');
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes popIn {
          0% { opacity: 0; transform: scale(0.5); }
          60% { transform: scale(1.1); }
          100% { opacity: 1; transform: scale(1); }
        }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
      `}</style>

      <div style={containerStyle}>
        <BackButton fallback="/discover" />

        <div
          style={{
            ...heroCardStyle,
            borderRadius: "0 0 28px 28px",
          }}
        >
          <div style={{ ...photoAreaStyle, background: theme.noPhotoBg }}>
            {hasPhoto && (
              <>
                <img
                  src={photo_url}
                  alt={name || "Profile"}
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: "center 20%",
                    filter: shouldBlur
                      ? `blur(${theme.photoBlur}px)`
                      : "none",
                    transform: shouldBlur ? "scale(1.1)" : "scale(1)",
                    transition: "filter 0.4s ease, transform 0.4s ease",
                    pointerEvents: "none",
                    userSelect: "none",
                  }}
                  draggable={false}
                />
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: shouldBlur
                      ? "linear-gradient(180deg, rgba(15,3,8,0.55) 0%, rgba(15,3,8,0.45) 40%, rgba(15,3,8,0.85) 75%, rgba(15,3,8,0.98) 100%)"
                      : "linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 20%, rgba(0,0,0,0) 55%, rgba(15,3,8,0.12) 80%, rgba(15,3,8,0.35) 100%)",
                    pointerEvents: "none",
                    zIndex: 1,
                  }}
                />
              </>
            )}

            {!hasPhoto && (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "flex-start",
                  paddingTop: "14%",
                  overflow: "hidden",
                  zIndex: 1,
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    top: "-40px",
                    right: "-40px",
                    width: "140px",
                    height: "140px",
                    borderRadius: "50%",
                    background:
                      "radial-gradient(circle, rgba(212,160,23,0.22), transparent 70%)",
                    pointerEvents: "none",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    bottom: "-50px",
                    left: "-50px",
                    width: "160px",
                    height: "160px",
                    borderRadius: "50%",
                    background:
                      "radial-gradient(circle, rgba(10,107,52,0.15), transparent 70%)",
                    pointerEvents: "none",
                  }}
                />
                <div
                  style={{
                    fontSize: "76px",
                    opacity: parseFloat(theme.noPhotoIconOpacity) || 0.16,
                    filter: "blur(1px)",
                    userSelect: "none",
                    lineHeight: 1,
                    marginBottom: "4px",
                  }}
                >
                  {gender === "male" ? "👨" : gender === "female" ? "👩" : "👤"}
                </div>
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px",
                    background: "rgba(255,255,255,0.7)",
                    backdropFilter: "blur(6px)",
                    border: "1px solid rgba(10,107,52,0.12)",
                    color: "#0A6B34",
                    fontSize: "9px",
                    fontWeight: 700,
                    padding: "3px 9px",
                    borderRadius: "10px",
                    letterSpacing: "0.6px",
                  }}
                >
                  📷 No photo yet
                </div>
              </div>
            )}

            <div style={badgeTopLeftStyle}>
              {is_boosted && (
                <div
                  style={{
                    background: "linear-gradient(135deg, #B8862B, #B8862B)",
                    color: "white",
                    fontSize: "8px",
                    fontWeight: 800,
                    padding: "4px 9px",
                    borderRadius: "4px",
                    letterSpacing: "0.9px",
                    display: "flex",
                    alignItems: "center",
                    gap: "3px",
                    width: "fit-content",
                  }}
                >
                  <span style={{ fontSize: "9px" }}>★</span> PAID
                </div>
              )}
              {is_verified && (
                <div
                  style={{
                    background: "linear-gradient(135deg, #10B981, #059669)",
                    color: "white",
                    fontSize: "8px",
                    fontWeight: 800,
                    padding: "4px 9px",
                    borderRadius: "4px",
                    letterSpacing: "0.9px",
                    display: "flex",
                    alignItems: "center",
                    gap: "3px",
                    width: "fit-content",
                  }}
                >
                  <span style={{ fontSize: "9px" }}>✓</span> VERIFIED
                </div>
              )}
              {owner_is_paid && (
                <div
                  style={{
                    background: "linear-gradient(135deg, #05451F, #5b21b6)",
                    color: "white",
                    fontSize: "8px",
                    fontWeight: 800,
                    padding: "4px 9px",
                    borderRadius: "4px",
                    letterSpacing: "0.9px",
                    width: "fit-content",
                  }}
                >
                  👑 MEMBER
                </div>
              )}
            </div>

            <div style={badgeTopRightStyle}>
              {is_online && (
                <div
                  style={{
                    background: "rgba(255,255,255,0.95)",
                    color: "#16a34a",
                    fontSize: "7.5px",
                    fontWeight: 800,
                    padding: "3px 7px",
                    borderRadius: "9px",
                    display: "flex",
                    alignItems: "center",
                    gap: "3px",
                    letterSpacing: "0.6px",
                    backdropFilter: "blur(8px)",
                    border: "1px solid rgba(22,163,74,0.2)",
                  }}
                >
                  <span
                    style={{
                      width: "4px",
                      height: "4px",
                      borderRadius: "50%",
                      background: "#16a34a",
                      animation: "pulse 2s infinite",
                    }}
                  />
                  LIVE
                </div>
              )}
            </div>

            {hasPhoto && shouldBlur && (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "10px",
                  zIndex: 2,
                  padding: "0 20px",
                }}
              >
                {hidden_by_owner ? (
                  <div
                    style={{
                      background: "rgba(255,255,255,0.98)",
                      color: "#161816",
                      fontSize: "13px",
                      fontWeight: 700,
                      padding: "9px 18px",
                      borderRadius: "24px",
                      boxShadow: "0 6px 20px rgba(0,0,0,0.4)",
                    }}
                  >
                    🚫 Profile hidden
                  </div>
                ) : isPaidLock ? (
                  <>
                    <div
                      style={{
                        background: "rgba(255,255,255,0.98)",
                        color: "#161816",
                        fontSize: "13px",
                        fontWeight: 700,
                        padding: "9px 18px",
                        borderRadius: "24px",
                        boxShadow: "0 6px 20px rgba(0,0,0,0.4)",
                      }}
                    >
                      🔒 Upgrade to view
                    </div>
                    <button
                      onClick={() => navigate("/subscription")}
                      style={{
                        background: "linear-gradient(135deg, #B8862B, #B8862B)",
                        color: "white",
                        border: "none",
                        padding: "9px 18px",
                        borderRadius: "24px",
                        fontSize: "12px",
                        fontWeight: 800,
                        cursor: "pointer",
                        fontFamily: "inherit",
                        boxShadow: "0 6px 20px rgba(212,160,23,0.6)",
                      }}
                    >
                      ⭐ View Plans
                    </button>
                  </>
                ) : (
                  <>
                    <div
                      style={{
                        background: "rgba(255,255,255,0.98)",
                        color: "#161816",
                        fontSize: "13px",
                        fontWeight: 700,
                        padding: "9px 18px",
                        borderRadius: "24px",
                        boxShadow: "0 6px 20px rgba(0,0,0,0.4)",
                      }}
                    >
                      🔒 Photo is protected
                    </div>
                    {photoRequestSent ? (
                      <div
                        style={{
                          background: "rgba(255,255,255,0.95)",
                          color: "#B8862B",
                          fontSize: "12px",
                          fontWeight: 800,
                          padding: "9px 18px",
                          borderRadius: "24px",
                          boxShadow: "0 6px 20px rgba(0,0,0,0.3)",
                        }}
                      >
                        ⏳ Request pending
                      </div>
                    ) : (
                      <button
                        onClick={handleRequestPhoto}
                        style={{
                          background: "linear-gradient(135deg, #B8862B, #B8862B)",
                          color: "white",
                          border: "none",
                          padding: "9px 18px",
                          borderRadius: "24px",
                          fontSize: "12px",
                          fontWeight: 800,
                          cursor: "pointer",
                          fontFamily: "inherit",
                          boxShadow: "0 6px 20px rgba(212,160,23,0.6)",
                        }}
                      >
                        ✉️ Request to View
                      </button>
                    )}
                  </>
                )}
              </div>
            )}

            {hasPhoto && photo_count > 1 && (
              <div
                style={{
                  position: "absolute",
                  top:
                    is_boosted && is_verified
                      ? "62px"
                      : is_boosted || is_verified
                      ? "40px"
                      : "10px",
                  left: "10px",
                  background: "rgba(0,0,0,0.55)",
                  color: "white",
                  fontSize: "8px",
                  fontWeight: 700,
                  padding: "2px 7px",
                  borderRadius: "8px",
                  display: "flex",
                  alignItems: "center",
                  gap: "3px",
                  zIndex: 4,
                  backdropFilter: "blur(8px)",
                }}
              >
                📷 {photo_count}
              </div>
            )}

          </div>
        </div>

        <div style={infoCardStyle}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "10px" }}>
            <div style={{ minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                <h1 style={{ margin: 0, fontFamily: "Catamaran, sans-serif", fontSize: "28px", lineHeight: 1.1, fontWeight: 800, color: "#161816" }}>
                  {name || "Anonymous"}{age ? `, ${age}` : ""}
                </h1>
                {is_verified && <span title="Verified" style={{ fontSize: "12px", fontWeight: 800, color: "#0A6B34", background: "#E8F5EE", padding: "3px 9px", borderRadius: "999px" }}>✓ Verified</span>}
              </div>
              {userLocation && <div style={{ fontSize: "13px", color: "#5C635D", marginTop: "5px", fontWeight: 600 }}>📍 {userLocation}{is_online ? " · Online now" : ""}</div>}
            </div>
            {scorePercent > 0 && !hidden_by_owner && (
              <div style={{ position: "relative", width: "62px", height: "62px", flexShrink: 0 }}>
                <svg width="62" height="62" viewBox="0 0 64 64" aria-hidden="true">
                  <circle cx="32" cy="32" r="27" fill="none" stroke="#EAE7DF" strokeWidth="7" />
                  <circle cx="32" cy="32" r="27" fill="none" stroke="#0A6B34" strokeWidth="7" strokeLinecap="round" strokeDasharray="169.6" strokeDashoffset={169.6 * (1 - Math.min(scorePercent, 100) / 100)} transform="rotate(-90 32 32)" />
                </svg>
                <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "Catamaran, sans-serif", fontWeight: 800, fontSize: "16px", color: "#161816", lineHeight: 1 }}>
                  {scorePercent}%<span style={{ fontSize: "9px", fontFamily: "inherit", color: "#5C635D", fontWeight: 700, marginTop: "2px" }}>match</span>
                </div>
              </div>
            )}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginTop: "12px" }}>
            {occupation && <span style={infoChipStyle}>💼 {occupation}</span>}
            {education && <span style={infoChipStyle}>🎓 {education}</span>}
            {community && <span style={{ ...infoChipStyle, textTransform: "capitalize" }}>🏷️ {community}</span>}
          </div>
        </div>

        {managed_by_agent && (
          <AgentCard
            style={{ margin: "14px 16px 0" }}
            agent={{ name: agent_name || "Agent", code: agent_code, business: agent_business, city: agent_city, verified: agent_verified }}
            label={agent_verified ? "This profile is managed by a Verified Agent" : "This profile is managed by an Agent"}
          >
            <div style={{ marginTop: 10, fontSize: 12, color: "#5C4A1A", lineHeight: 1.45 }}>
              Interests and messages are handled by the agent for the family. Contact only the agent.
            </div>
            {agentMobile ? (
              <a
                href={`tel:${agentMobile}`}
                style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 44, marginTop: 10, borderRadius: 999, background: "#0A6B34", color: "#fff", fontWeight: 800, fontSize: 14, textDecoration: "none" }}
              >
                📞 Call the agent
              </a>
            ) : null}
          </AgentCard>
        )}

        <div style={buttonsRowStyle}>
          <button
            onClick={handleShortlist}
            disabled={busy}
            style={{ ...roundActionStyle, opacity: busy ? 0.5 : 1 }}
            aria-label="Shortlist"
          >
            ⭐
          </button>
          <Link to={`/messages?to=${id}`} style={{ ...roundActionStyle, textDecoration: "none" }} aria-label="Chat">
            💬
          </Link>
          <button
            onClick={handleInterest}
            disabled={busy}
            style={{ ...sendInterestBtnStyle, opacity: busy ? 0.5 : 1 }}
            aria-label="Send Interest"
          >
            💌 Send interest
          </button>
        </div>

        <div style={detailsWrapStyle}>
          {bio && (
            <DetailSection title={gender === "male" ? "About him" : gender === "female" ? "About her" : "About"}>
              <p style={bioTextStyle}>"{bio}"</p>
            </DetailSection>
          )}

          <DetailSection title="Basic Details">
            <DetailRow label="Age" value={age ? `${age} yrs` : null} />
            <DetailRow label="Gender" value={gender} />
            <DetailRow label="Height" value={height} />
            <DetailRow label="Marital Status" value={marital_status} />
            <DetailRow label="Mother Tongue" value={mother_tongue} />
            <DetailRow label="Community" value={community} />
            <DetailRow label="Sub Caste" value={sub_caste} />
          </DetailSection>

          <DetailSection title="Education & Career">
            <DetailRow label="Education" value={education} />
            <DetailRow label="Occupation" value={occupation} />
            <DetailRow label="Company" value={company} />
            <DetailRow label="Annual Income" value={income} />
            <DetailRow label="Work Location" value={work_location} />
          </DetailSection>

          <DetailSection title="Location">
            <DetailRow label="Location" value={userLocation} />
            <DetailRow label="Native Place" value={native_place} />
            <DetailRow label="City" value={city} />
            <DetailRow label="State" value={state} />
            <DetailRow label="Country" value={country} />
          </DetailSection>

          {(pref_age_min || pref_age_max || pref_height || pref_education || pref_occupation || pref_location || pref_community) && (
            <DetailSection title="Looking for">
              <DetailRow label="Age" value={pref_age_min || pref_age_max ? `${pref_age_min || "18"} - ${pref_age_max || "—"} yrs` : null} />
              <DetailRow label="Height" value={pref_height} />
              <DetailRow label="Education" value={pref_education} />
              <DetailRow label="Occupation" value={pref_occupation} />
              <DetailRow label="Location" value={pref_location} />
              <DetailRow label="Community" value={pref_community} />
            </DetailSection>
          )}

          <DetailSection title="Family">
            <DetailRow label="Father" value={father_name} />
            <DetailRow label="Mother" value={mother_name} />
            <DetailRow label="Siblings" value={siblings} />
            <DetailRow label="Family Type" value={family_type} />
            <DetailRow label="Family Status" value={family_status} />
          </DetailSection>

          {(rashi || nakshatram || dosham) && (
            <DetailSection title="Horoscope">
              <DetailRow label="Rashi" value={rashi} />
              <DetailRow label="Nakshatram" value={nakshatram} />
              <DetailRow label="Dosham" value={dosham} />
              <DetailRow label="Birth Time" value={birth_time} />
              <DetailRow label="Birth Place" value={birth_place} />
            </DetailSection>
          )}

          {about_family && (
            <DetailSection title="About Family">
              <p style={bioTextStyle}>{about_family}</p>
            </DetailSection>
          )}

        </div>
      </div>

      {matchPopup && (
        <MatchPopup profile={matchPopup} onClose={() => setMatchPopup(null)} />
      )}
    </div>
  );
}

function DetailSection({ title, children }) {
  return (
    <div style={sectionStyle}>
      <h3 style={sectionTitleStyle}>{title}</h3>
      <div>{children}</div>
    </div>
  );
}

const ROW_ICONS = {
  Age: "M8 2v3M16 2v3M3 8h18M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z",
  Height: "M3 17 17 3l4 4L7 21l-4-4Z",
  Education: "m2 9 10-5 10 5-10 5L2 9ZM6 11v5c0 1.500 3 3 6 3s6-1.500 6-3v-5",
  Occupation: "M3 7h18v13H3zM9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2",
  Company: "M3 7h18v13H3zM9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2",
  Location: "M12 21s-6.500-5.500-6.500-11a6.500 6.500 0 0 1 13 0C18.500 15.500 12 21 12 21ZM12 10m-2.500 0a2.500 2.500 0 1 0 5 0 2.500 2.500 0 1 0-5 0",
  Community: "M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7ZM2 20a7 7 0 0 1 14 0M16 4.500a3.500 3.500 0 0 1 0 7M22 20a7 7 0 0 0-4-6",
  Family: "M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7ZM2 20a7 7 0 0 1 14 0M16 4.500a3.500 3.500 0 0 1 0 7M22 20a7 7 0 0 0-4-6",
};
function rowIconPath(label) {
  const l = String(label);
  if (ROW_ICONS[l]) return ROW_ICONS[l];
  if (/age/i.test(l)) return ROW_ICONS.Age;
  if (/height/i.test(l)) return ROW_ICONS.Height;
  if (/educat/i.test(l)) return ROW_ICONS.Education;
  if (/occup|company|income|work/i.test(l)) return ROW_ICONS.Occupation;
  if (/locat|place|city|state|country/i.test(l)) return ROW_ICONS.Location;
  if (/father|mother|sibling|family/i.test(l)) return ROW_ICONS.Family;
  if (/communit|caste|tongue|marital|gender/i.test(l)) return ROW_ICONS.Community;
  return "M12 3l1.800 5.200L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800L12 3Z";
}

function DetailRow({ label, value }) {
  if (!value) return null;
  return (
    <div style={detailRowStyle}>
      <span aria-hidden="true" style={{ width: "34px", height: "34px", borderRadius: "11px", background: "#E8F5EE", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0A6B34" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={rowIconPath(label)} /></svg>
      </span>
      <span style={detailLabelStyle}>{label}</span>
      <span style={detailValueStyle}>{value}</span>
    </div>
  );
}

function MatchPopup({ profile, onClose }) {
  const navigate = useNavigate();
  return (
    <div style={matchPopupBgStyle} onClick={onClose}>
      <div style={matchPopupCardStyle} onClick={(e) => e.stopPropagation()}>
        <div style={{ fontSize: "72px", marginBottom: "8px" }}>💕</div>
        <h2 style={matchPopupTitleStyle}>It's a Match!</h2>
        <p style={matchPopupSubStyle}>
          You and <strong>{profile.name}</strong> are interested!
        </p>
        <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
          <button
            onClick={() => navigate(`/messages?to=${profile.id}`)}
            style={{ ...matchBtnPrimaryStyle, flex: 1 }}
          >
            💬 Chat Now
          </button>
          <button onClick={onClose} style={matchBtnSecondaryStyle}>
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}

/* ==================== STYLES ==================== */
const pageStyle = {
  minHeight: "100vh",
  background: "linear-gradient(180deg, #FBF9F4 0%, #E8F5EE 100%)",
  paddingBottom: "40px",
};

const containerStyle = {
  maxWidth: "480px",
  margin: "0 auto",
  padding: "16px 16px 96px",
};

const heroCardStyle = {
  position: "relative",
  width: "calc(100% + 32px)",
  margin: "0 -16px 0",
  aspectRatio: "9 / 10",
  overflow: "hidden",
  background: "white",
};

const photoAreaStyle = {
  position: "relative",
  width: "100%",
  height: "100%",
  background: "linear-gradient(135deg, #E8F5EE, #EAE7DF)",
};

const badgeTopLeftStyle = {
  position: "absolute",
  top: "10px",
  left: "10px",
  display: "flex",
  flexDirection: "column",
  gap: "5px",
  zIndex: 5,
};

const badgeTopRightStyle = {
  position: "absolute",
  top: "10px",
  right: "10px",
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-end",
  gap: "6px",
  zIndex: 5,
};


const buttonsRowStyle = {
  position: "fixed",
  left: 0,
  right: 0,
  bottom: 0,
  zIndex: 40,
  display: "flex",
  gap: "10px",
  alignItems: "center",
  justifyContent: "center",
  padding: "10px 14px calc(12px + env(safe-area-inset-bottom, 0px))",
  background: "rgba(255,255,255,0.96)",
  borderTop: "1px solid #EAE7DF",
  boxSizing: "border-box",
};

const roundActionStyle = {
  width: "52px",
  height: "52px",
  borderRadius: "50%",
  border: "1.5px solid #EAE7DF",
  background: "white",
  color: "#0A6B34",
  fontSize: "21px",
  cursor: "pointer",
  fontFamily: "inherit",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
};

const sendInterestBtnStyle = {
  flex: 1,
  maxWidth: "340px",
  height: "52px",
  borderRadius: "999px",
  border: "none",
  background: "linear-gradient(135deg, #F3D37A, #C89B3C)",
  color: "#064E24",
  fontSize: "16px",
  fontWeight: 800,
  cursor: "pointer",
  fontFamily: "inherit",
};

const infoCardStyle = {
  position: "relative",
  zIndex: 3,
  margin: "-30px 4px 16px",
  padding: "18px",
  borderRadius: "26px",
  background: "white",
  border: "1px solid #EAE7DF",
  boxShadow: "0 12px 30px rgba(0,0,0,0.10)",
};

const infoChipStyle = {
  padding: "5px 11px",
  borderRadius: "999px",
  background: "#E8F5EE",
  color: "#0A6B34",
  fontSize: "12px",
  fontWeight: 800,
};

const detailsWrapStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "14px",
};

const sectionStyle = {
  background: "white",
  borderRadius: "22px",
  padding: "16px 16px 8px",
  border: "1px solid #EAE7DF",
};

const sectionTitleStyle = {
  fontFamily: "Catamaran, sans-serif",
  fontSize: "19px",
  fontWeight: 800,
  color: "#161816",
  margin: "0 0 6px 0",
};

const detailRowStyle = {
  display: "flex",
  alignItems: "center",
  padding: "11px 0",
  fontSize: "13.5px",
  gap: "12px",
  borderTop: "1px solid #EAE7DF",
};

const detailLabelStyle = {
  flex: 1,
  color: "#5C635D",
  fontWeight: 600,
};

const detailValueStyle = {
  color: "#161816",
  fontWeight: 700,
  textAlign: "right",
  textTransform: "capitalize",
  wordBreak: "break-word",
};

const bioTextStyle = {
  fontSize: "14px",
  color: "#161816",
  lineHeight: 1.65,
  margin: "0 0 10px",
};

const emptyCardStyle = {
  background: "white",
  borderRadius: "20px",
  padding: "60px 24px",
  textAlign: "center",
  border: "1px solid #EAE7DF",
};

const primaryBtnStyle = {
  background: "linear-gradient(135deg, #0A6B34, #05451F)",
  color: "white",
  border: "none",
  padding: "12px 24px",
  borderRadius: "12px",
  fontWeight: 800,
  fontSize: "14px",
  cursor: "pointer",
  fontFamily: "inherit",
  marginTop: "16px",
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

const matchPopupBgStyle = {
  position: "fixed",
  inset: 0,
  background: "rgba(0,0,0,0.85)",
  backdropFilter: "blur(8px)",
  zIndex: 9999,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "20px",
};

const matchPopupCardStyle = {
  background: "white",
  borderRadius: "24px",
  padding: "32px 24px",
  maxWidth: "360px",
  width: "100%",
  textAlign: "center",
  boxShadow: "0 30px 80px rgba(0,0,0,0.5)",
};

const matchPopupTitleStyle = {
  fontFamily: "'Playfair Display', serif",
  color: "#0A6B34",
  fontSize: "26px",
  margin: "0 0 8px 0",
  fontWeight: 900,
};

const matchPopupSubStyle = {
  color: "#6B7169",
  fontSize: "14px",
  marginBottom: "8px",
};

const matchBtnPrimaryStyle = {
  background: "linear-gradient(135deg, #0A6B34, #05451F)",
  color: "white",
  border: "none",
  padding: "14px",
  borderRadius: "12px",
  fontWeight: 800,
  fontSize: "14px",
  cursor: "pointer",
  fontFamily: "inherit",
};

const matchBtnSecondaryStyle = {
  background: "white",
  color: "#374151",
  border: "1.5px solid #e5e7eb",
  padding: "14px 20px",
  borderRadius: "12px",
  fontWeight: 700,
  fontSize: "13px",
  cursor: "pointer",
  fontFamily: "inherit",
};

export default ProfileDetail;
