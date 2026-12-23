import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import supabase from "../supabaseClient";
import { apiFetch } from "../utils/api"; // 🛡️ Added for JWT

// ---- Deltawedds Elite palette (kept in sync with HomePremium.js) ----
const BRAND = {
  maroon: "#0A5C28", // kept as "maroon" key for minimal diffs; now the brand green
  dark: "#0A4D22",
  gold: "#B8862B",
  goldDark: "#9c7222",
  light: "#F3F8E8",
  border: "#DCE7D3",
  green: "#16a34a",
  blue: "#3B82F6",
};


// ---- Premium member tiers: shimmering metal frame (Gold / Platinum / Diamond) ----
const TIERS = {
  gold: { label: "Gold", icon: "fa-solid fa-crown", frame: "linear-gradient(135deg,#C89B3C 0%,#F3D37A 25%,#C89B3C 50%,#F3D37A 75%,#C89B3C 100%)", crown: "linear-gradient(135deg,#F3D37A,#C89B3C)", crownText: "#064E24", glow: "rgba(200,155,60,0.35)", hair: "rgba(243,211,122,0.4)", name: "#F3D37A", sweep: false },
  platinum: { label: "Platinum", icon: "fa-solid fa-star", frame: "linear-gradient(135deg,#9CA3AF 0%,#E5E7EB 25%,#9CA3AF 50%,#E5E7EB 75%,#9CA3AF 100%)", crown: "linear-gradient(135deg,#E5E7EB,#9CA3AF,#E5E7EB)", crownText: "#1F2937", glow: "rgba(156,163,175,0.5)", hair: "rgba(229,231,235,0.55)", name: "#F3F4F6", sweep: true },
  diamond: { label: "Diamond", icon: "fa-solid fa-gem", frame: "linear-gradient(135deg,#7C3AED 0%,#A78BFA 25%,#06B6D4 50%,#A78BFA 75%,#7C3AED 100%)", crown: "linear-gradient(135deg,#A78BFA,#7C3AED,#06B6D4)", crownText: "#ffffff", glow: "rgba(124,58,237,0.45)", hair: "rgba(167,139,250,0.6)", name: "#DDD6FE", sweep: true },
};
if (typeof document !== "undefined" && !document.getElementById("vg-metal-css")) {
  const st = document.createElement("style");
  st.id = "vg-metal-css";
  st.textContent = "@keyframes vgMetalShine{0%{background-position:0 0,0% 0%}100%{background-position:0 0,200% 200%}}@keyframes vgSweep{0%{transform:translateX(-130%) skewX(-18deg)}55%,100%{transform:translateX(260%) skewX(-18deg)}}@media (prefers-reduced-motion:reduce){.vg-metal,.vg-sweep{animation:none !important}}";
  document.head.appendChild(st);
}

function getCardTheme() {
  const D = {
    cardBg: "#ffffff",
    cardBorder: BRAND.border,
    cardBorderWidth: "1",
    cardRadius: "16",
    cardShadow: "30",
    photoRatio: "3/4",
    photoBlur: "20",
    nameColor: "#ffffff",
    nameSize: "16",
    bodyColor: "rgba(255,255,255,0.92)",
    mutedColor: "rgba(255,255,255,0.75)",
    noPhotoBg: "#FBF4E8",
    noPhotoNameColor: BRAND.maroon,
    noPhotoBodyColor: "#5c4030",
    noPhotoMutedColor: "#8a7b6b",
    noPhotoIconOpacity: "0.18",
    showLocation: true,
    showEducation: true,
    showOccupation: true,
    showHeight: true,
    showCommunity: true,
    showMotherTongue: true,
    showContact: true,
  };
  try {
    const raw = localStorage.getItem("vivaha_home_settings_v1");
    const c = raw ? JSON.parse(raw) : {};
    return {
      cardBg: c.card_bg || D.cardBg,
      cardBorder: c.card_border_color || D.cardBorder,
      cardBorderWidth: parseInt(c.card_border_width || D.cardBorderWidth),
      cardRadius: parseInt(c.card_radius || D.cardRadius),
      cardShadow: parseInt(c.card_shadow || D.cardShadow),
      photoRatio: c.card_photo_ratio || D.photoRatio,
      photoBlur: parseInt(c.card_photo_blur || D.photoBlur),
      nameColor: c.card_name_color || D.nameColor,
      nameSize: c.card_name_size || D.nameSize,
      bodyColor: c.card_body_color || D.bodyColor,
      mutedColor: c.card_muted_color || D.mutedColor,
      noPhotoBg: c.card_no_photo_bg || D.noPhotoBg,
      noPhotoNameColor: c.card_no_photo_name_color || D.noPhotoNameColor,
      noPhotoBodyColor: c.card_no_photo_body_color || D.noPhotoBodyColor,
      noPhotoMutedColor: c.card_no_photo_muted_color || D.noPhotoMutedColor,
      noPhotoIconOpacity: c.card_no_photo_icon_opacity || D.noPhotoIconOpacity,
      showLocation: c.card_show_location !== "false",
      showEducation: c.card_show_education !== "false",
      showOccupation: c.card_show_occupation !== "false",
      showHeight: c.card_show_height !== "false",
      showCommunity: c.card_show_community !== "false",
      showMotherTongue: c.card_show_mother_tongue !== "false",
      showContact: c.card_show_contact !== "false",
    };
  } catch {
    return D;
  }
}

// Small pill badge — matches the mockup's "98% Match" / "Premium" / "Verified" chips.
function Badge({ icon, text, bg, color = "#fff" }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "4px",
        background: bg,
        color,
        fontSize: "9px",
        fontWeight: 800,
        padding: "3px 8px",
        borderRadius: "6px",
        letterSpacing: "0.3px",
        boxShadow: "0 2px 8px rgba(0,0,0,0.18)",
        width: "fit-content",
        whiteSpace: "nowrap",
      }}
    >
      {icon && <i className={icon} style={{ fontSize: "8px" }} />}
      {text}
    </span>
  );
}

function ProfileCard({ user, isMobile = false }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [hovered, setHovered] = useState(false);
  const [shortlisted, setShortlisted] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [photoRequestSent, setPhotoRequestSent] = useState(false);
  const theme = getCardTheme();

  const {
    id, name, age, gender,
    location: userLocation,
    education, occupation, community,
    photo_url, is_verified, is_boosted, is_managed,
    should_blur_photo, should_blur_photos,
    locked_by_paid_member, hidden_by_owner,
    contact_masked, contact_locked_reason, match_score,
    company, mother_tongue, is_online, photo_count, height, member_tier, owner_is_paid,
  } = user;
  // paid / boosted member: exact tier from backend, else Gold (so the frame shows even before the backend is updated)
  const tier = TIERS[member_tier] || ((owner_is_paid || is_boosted) ? TIERS.gold : null);

  const isBlur = should_blur_photo === true || should_blur_photos === true;
  const isPaidLock = locked_by_paid_member === true;
  const isHidden = hidden_by_owner === true;

  const getScoreColor = (s) => {
    if (!s) return "#6B7169";
    if (s >= 80) return BRAND.green;
    if (s >= 60) return "#22c55e";
    if (s >= 40) return "#f59e0b";
    return "#dc2626";
  };

  const scoreColor = getScoreColor(match_score);
  const scorePercent = match_score ? Math.round(match_score) : 0;

  const shadowStrength = theme.cardShadow || 0;
  const boxShadow =
    shadowStrength === 0
      ? "none"
      : `0 ${Math.round(shadowStrength / 8)}px ${Math.round(
          shadowStrength / 3
        )}px -${Math.round(shadowStrength / 15)}px rgba(10,92,40,0.14)`;

  const detailRows = [];
  if (theme.showLocation && userLocation)
    detailRows.push({ icon: "fa-solid fa-location-dot", text: userLocation });
  if (theme.showEducation && education)
    detailRows.push({ icon: "fa-solid fa-graduation-cap", text: education });
  if (theme.showOccupation && occupation)
    detailRows.push({
      icon: "fa-solid fa-briefcase",
      text: company ? `${occupation} · ${company}` : occupation,
    });
  if (theme.showHeight && height)
    detailRows.push({ icon: "fa-solid fa-ruler-vertical", text: height });

  const hasPhoto = !!photo_url;
  const fromPath = location.pathname + location.search;

  const nameTextColor = hasPhoto ? (tier ? tier.name : theme.nameColor) : theme.noPhotoNameColor;
  const bodyTextColor = hasPhoto ? theme.bodyColor : theme.noPhotoBodyColor;

  const handleRequestPhoto = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const { data: { user: me } } = await supabase.auth.getUser();
      if (!me) {
        navigate("/login");
        return;
      }
      const res = await apiFetch(`/photo-requests/request`, {
        method: "POST",
        body: JSON.stringify({ owner_id: id }),
      });
      if (res.ok) {
        setPhotoRequestSent(true);
      } else {
        const err = await res.json().catch(() => ({}));
        console.error("Request failed:", err.error);
      }
    } catch (err) {
      console.error("Photo request error:", err);
    }
  };

  const handleUpgrade = (e) => {
    e.preventDefault();
    e.stopPropagation();
    navigate("/subscription");
  };

  return (
    <Link
      to={`/profile/${id}`}
      state={{ from: fromPath }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: "block",
        position: "relative",
        width: "100%",
        aspectRatio: theme.photoRatio,
        borderRadius: `${theme.cardRadius}px`,
        overflow: "hidden",
        border: tier ? "3px solid transparent" : `${theme.cardBorderWidth}px solid ${
          hovered ? "rgba(184,134,43,0.5)" : theme.cardBorder
        }`,
        boxShadow: hovered
          ? `0 ${Math.round(shadowStrength / 3)}px ${Math.round(
              shadowStrength / 1.5
            )}px -10px rgba(10,92,40,0.28)`
          : boxShadow,
        transform: hovered ? "translateY(-4px)" : "translateY(0)",
        transition: "all 0.35s cubic-bezier(0.22, 1, 0.36, 1)",
        cursor: "pointer",
        textDecoration: "none",
        background: tier ? `linear-gradient(${theme.noPhotoBg},${theme.noPhotoBg}) padding-box, ${tier.frame} border-box` : theme.noPhotoBg,
        backgroundSize: tier ? "100% 100%, 200% 200%" : undefined,
        animation: tier ? "vgMetalShine 3.5s linear infinite" : undefined,
        filter: tier ? `drop-shadow(0 10px 20px ${tier.glow})` : undefined,
      }}
      className={tier ? "vg-metal" : undefined}
    >
      {tier && (
        <>
          <div style={{ position: "absolute", inset: 6, border: `1px solid ${tier.hair}`, borderRadius: Math.max(6, Number(theme.cardRadius) - 8), zIndex: 6, pointerEvents: "none" }} />
          {tier.sweep && <div className="vg-sweep" style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: "38%", zIndex: 6, pointerEvents: "none", background: "linear-gradient(90deg,transparent,rgba(255,255,255,0.28),transparent)", animation: "vgSweep 3.4s ease-in-out infinite" }} />}
        </>
      )}
      {/* PHOTO */}
      {hasPhoto && (
        <>
          <img
            src={photo_url}
            alt={name || "Profile"}
            onLoad={() => setImgLoaded(true)}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center 20%",
              filter: isBlur ? `blur(${theme.photoBlur}px)` : "none",
              transform: isBlur ? "scale(1.1)" : hovered ? "scale(1.05)" : "scale(1)",
              transition: "transform 0.7s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.4s",
              opacity: imgLoaded ? 1 : 0,
            }}
          />
          {/* Bottom gradient, matches mockup's .img-gradient */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: isBlur
                ? "linear-gradient(to top, rgba(58,13,21,0.95) 0%, rgba(58,13,21,0.5) 45%, rgba(58,13,21,0.3) 100%)"
                : "linear-gradient(to top, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.25) 45%, rgba(0,0,0,0) 72%)",
              pointerEvents: "none",
              zIndex: 1,
            }}
          />
        </>
      )}

      {/* NO PHOTO */}
      {!hasPhoto && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "flex-start",
            paddingTop: "16%",
            overflow: "hidden",
            zIndex: 1,
            background: "radial-gradient(circle at center, #fdfbf7 0%, #f0e8d8 100%)",
          }}
        >
          <i
            className={
              gender === "male"
                ? "fa-solid fa-person"
                : gender === "female"
                ? "fa-solid fa-person-dress"
                : "fa-solid fa-user"
            }
            style={{
              fontSize: "54px",
              color: BRAND.maroon,
              opacity: parseFloat(theme.noPhotoIconOpacity) || 0.18,
              marginBottom: "10px",
            }}
          />
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "5px",
              background: "rgba(255,255,255,0.8)",
              border: "1px solid rgba(10,92,40,0.15)",
              color: BRAND.maroon,
              fontSize: "9px",
              fontWeight: 700,
              padding: "3px 10px",
              borderRadius: "20px",
              letterSpacing: "0.5px",
            }}
          >
            <i className="fa-solid fa-camera" /> No photo yet
          </div>
        </div>
      )}

      {/* TOP-LEFT BADGES — Match % / Boosted / Verified */}
      <div
        style={{
          position: "absolute",
          top: "10px",
          left: "10px",
          display: "flex",
          flexDirection: "column",
          gap: "5px",
          zIndex: 5,
        }}
      >
        {tier && <Badge icon={tier.icon} text={tier.label} bg={tier.crown} color={tier.crownText} />}
        {match_score ? <Badge icon={null} text={`${scorePercent}% Match`} bg={scoreColor} /> : null}
        {is_boosted && !tier && (
          <Badge
            icon="fa-solid fa-crown"
            text="Premium"
            bg={`linear-gradient(135deg, ${BRAND.gold}, ${BRAND.goldDark})`}
            color={BRAND.dark}
          />
        )}
        {is_verified && <Badge icon="fa-solid fa-circle-check" text="Verified" bg={BRAND.blue} />}
        {is_managed && <Badge icon="fa-solid fa-handshake" text={user.agent && user.agent.code ? `Agent · ${user.agent.code}` : "Agent"} bg={BRAND.dark} />}
      </div>

      {/* TOP-RIGHT — heart / live / photo count */}
      <div
        style={{
          position: "absolute",
          top: "10px",
          right: "10px",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          gap: "6px",
          zIndex: 5,
        }}
      >
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setShortlisted((s) => !s);
          }}
          aria-label="Shortlist"
          style={{
            width: "30px",
            height: "30px",
            borderRadius: "50%",
            background: shortlisted ? BRAND.maroon : "rgba(255,255,255,0.92)",
            border: shortlisted ? `1.5px solid ${BRAND.gold}` : "1px solid rgba(10,92,40,0.1)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "13px",
            color: shortlisted ? BRAND.gold : "#9ca3af",
            cursor: "pointer",
            boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
            transition: "all 0.2s",
            padding: 0,
          }}
        >
          <i className={shortlisted ? "fa-solid fa-heart" : "fa-regular fa-heart"} />
        </button>

        {is_online && (
          <div
            style={{
              background: "rgba(255,255,255,0.95)",
              color: BRAND.green,
              fontSize: "7.5px",
              fontWeight: 800,
              padding: "3px 7px",
              borderRadius: "9px",
              display: "flex",
              alignItems: "center",
              gap: "3px",
              letterSpacing: "0.5px",
            }}
          >
            <span
              style={{
                width: "4px",
                height: "4px",
                borderRadius: "50%",
                background: BRAND.green,
                animation: "dw-pulse 2s infinite",
              }}
            />
            LIVE
          </div>
        )}

        {hasPhoto && photo_count > 1 && (
          <div
            style={{
              background: "rgba(0,0,0,0.5)",
              color: "#fff",
              fontSize: "8px",
              fontWeight: 700,
              padding: "2px 7px",
              borderRadius: "8px",
              display: "flex",
              alignItems: "center",
              gap: "3px",
            }}
          >
            <i className="fa-solid fa-camera" /> {photo_count}
          </div>
        )}
      </div>

      {/* 🔒 BLUR OVERLAY */}
      {hasPhoto && isBlur && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "7px",
            zIndex: 2,
            padding: "0 10px",
          }}
        >
          {isHidden ? (
            <div style={pillDark}>
              <i className="fa-solid fa-ban" /> Profile hidden
            </div>
          ) : isPaidLock ? (
            <>
              <div style={pillDark}>
                <i className="fa-solid fa-lock" /> Upgrade to view
              </div>
              <button onClick={handleUpgrade} style={pillGold}>
                <i className="fa-solid fa-star" /> View Plans
              </button>
            </>
          ) : (
            <>
              <div style={pillDark}>
                <i className="fa-solid fa-lock" /> Photo protected
              </div>
              {photoRequestSent ? (
                <div style={{ ...pillGold, background: "rgba(255,255,255,0.95)", color: BRAND.gold, boxShadow: "none" }}>
                  <i className="fa-regular fa-clock" /> Pending
                </div>
              ) : (
                <button onClick={handleRequestPhoto} style={pillGold}>
                  <i className="fa-solid fa-envelope" /> Request
                </button>
              )}
            </>
          )}
        </div>
      )}

      {/* BOTTOM INFO */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          padding: "10px 12px 12px",
          zIndex: 3,
          textAlign: "left",
        }}
      >
        <div
          style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: isMobile ? "14px" : `${theme.nameSize}px`,
            fontWeight: 700,
            color: nameTextColor,
            textShadow: hasPhoto ? "0 2px 8px rgba(0,0,0,0.85)" : "none",
            marginBottom: "4px",
            lineHeight: 1.1,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {name || "Anonymous"}
          {age ? (
            <span style={{ fontWeight: 500, fontSize: "12px", opacity: 0.9, marginLeft: "4px" }}>, {age}</span>
          ) : null}
        </div>

        {detailRows.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: "2px", marginBottom: "6px" }}>
            {detailRows.slice(0, 2).map((row, i) => (
              <div
                key={i}
                style={{
                  fontSize: "9.5px",
                  color: bodyTextColor,
                  textShadow: hasPhoto ? "0 1px 3px rgba(0,0,0,0.7)" : "none",
                  display: "flex",
                  alignItems: "center",
                  gap: "5px",
                  fontWeight: 500,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                <i className={row.icon} style={{ fontSize: "8.5px", color: BRAND.gold, width: "10px" }} />
                <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{row.text}</span>
              </div>
            ))}
          </div>
        )}

        <div style={{ display: "flex", flexWrap: "wrap", gap: "4px", alignItems: "center" }}>
          {theme.showCommunity && community && (
            <span
              style={{
                background: hasPhoto ? "rgba(255,255,255,0.18)" : "rgba(10,92,40,0.08)",
                color: hasPhoto ? "#fff" : BRAND.maroon,
                padding: "2px 8px",
                borderRadius: "10px",
                fontSize: "8px",
                fontWeight: 700,
                textTransform: "capitalize",
                border: hasPhoto ? "1px solid rgba(255,255,255,0.25)" : "1px solid rgba(10,92,40,0.2)",
                whiteSpace: "nowrap",
              }}
            >
              <i className="fa-solid fa-tag" style={{ marginRight: "3px" }} /> {community}
            </span>
          )}
          {theme.showMotherTongue && mother_tongue && (
            <span
              style={{
                background: hasPhoto ? "rgba(255,255,255,0.18)" : "rgba(10,92,40,0.08)",
                color: hasPhoto ? "#fff" : BRAND.maroon,
                padding: "2px 8px",
                borderRadius: "10px",
                fontSize: "8px",
                fontWeight: 700,
                border: hasPhoto ? "1px solid rgba(255,255,255,0.25)" : "1px solid rgba(10,92,40,0.2)",
                whiteSpace: "nowrap",
              }}
            >
              <i className="fa-solid fa-language" style={{ marginRight: "3px" }} /> {mother_tongue}
            </span>
          )}
          {theme.showContact && contact_masked && contact_locked_reason === "owner_privacy" && (
            <span
              style={{
                background: hasPhoto ? "rgba(0,0,0,0.35)" : "rgba(0,0,0,0.06)",
                color: hasPhoto ? "#fff" : "#4b5563",
                padding: "2px 8px",
                borderRadius: "10px",
                fontSize: "8px",
                fontWeight: 600,
                whiteSpace: "nowrap",
              }}
            >
              <i className="fa-solid fa-lock" style={{ marginRight: "3px" }} /> Contact
            </span>
          )}
          {theme.showContact && contact_masked && contact_locked_reason !== "owner_privacy" && (
            <span
              style={{
                background: `linear-gradient(135deg, ${BRAND.gold}, ${BRAND.goldDark})`,
                color: BRAND.dark,
                padding: "2px 8px",
                borderRadius: "10px",
                fontSize: "8px",
                fontWeight: 700,
                whiteSpace: "nowrap",
              }}
            >
              <i className="fa-solid fa-star" style={{ marginRight: "3px" }} /> Unlock
            </span>
          )}
        </div>
      </div>

      {/* HOVER VIEW */}
      {hovered && !isBlur && (
        <div
          style={{
            position: "absolute",
            bottom: "12px",
            right: "12px",
            fontSize: "9px",
            color: hasPhoto ? "rgba(255,255,255,0.9)" : BRAND.maroon,
            fontWeight: 700,
            letterSpacing: "1px",
            textTransform: "uppercase",
            textShadow: hasPhoto ? "0 1px 3px rgba(0,0,0,0.7)" : "none",
            zIndex: 4,
            animation: "dw-fade-in 0.3s ease",
          }}
        >
          View <i className="fa-solid fa-arrow-right" style={{ marginLeft: "2px" }} />
        </div>
      )}

      <style>{`
        @keyframes dw-pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
        @keyframes dw-fade-in { from{opacity:0} to{opacity:1} }
      `}</style>
    </Link>
  );
}

const pillDark = {
  background: "rgba(255,255,255,0.97)",
  color: "#161816",
  fontSize: "10px",
  fontWeight: 700,
  padding: "5px 12px",
  borderRadius: "20px",
  boxShadow: "0 4px 14px rgba(0,0,0,0.4)",
  whiteSpace: "nowrap",
  display: "flex",
  alignItems: "center",
  gap: "5px",
};

const pillGold = {
  background: `linear-gradient(135deg, ${BRAND.gold}, ${BRAND.goldDark})`,
  color: BRAND.dark,
  border: "none",
  padding: "6px 14px",
  borderRadius: "20px",
  fontSize: "9px",
  fontWeight: 800,
  cursor: "pointer",
  fontFamily: "inherit",
  boxShadow: "0 4px 14px rgba(184,134,43,0.5)",
  whiteSpace: "nowrap",
  display: "flex",
  alignItems: "center",
  gap: "5px",
};

export default ProfileCard;
