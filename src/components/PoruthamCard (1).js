import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../utils/api";

// 🔯 Porutham (horoscope match) card for another member's profile.
// Needs both members' Rasi + Nakshatra. Shows nothing when the match cannot be calculated
// (same gender, hidden profile, other person has not added rasi / nakshatra).
const card = {
  marginTop: 16, padding: 16, borderRadius: 16,
  background: "rgba(255,255,255,0.55)", border: "1px solid rgba(255,255,255,0.85)",
};
const VERDICT = {
  excellent: { text: "Excellent match 🎉", ta: "மிகவும் பொருத்தம்", color: "#16a34a" },
  average: { text: "Average match", ta: "சுமாரான பொருத்தம்", color: "#d97706" },
  low: { text: "Low match", ta: "பொருத்தம் குறைவு", color: "#dc2626" },
};

export default function PoruthamCard({ profileId }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await apiFetch(`/profile/porutham/${profileId}`);
        if (!res.ok) { if (alive) setData({ available: false, reason: "error" }); return; }
        const json = await res.json();
        if (alive) setData(json);
      } catch (e) { if (alive) setData({ available: false, reason: "error" }); }
    })();
    return () => { alive = false; };
  }, [profileId]);

  if (!data) return null;

  if (!data.available) {
    if (data.reason === "locked") {
      return (
        <div style={card}>
          <div style={{ fontWeight: 700, color: "var(--vg-text, #161816)" }}>🔯 Porutham (Jathagam match)</div>
          <Link to="/subscription" style={{ color: "#B8862B", fontWeight: 700, textDecoration: "none", fontSize: 14 }}>
            🔒 Upgrade to see your 10 Porutham match
          </Link>
        </div>
      );
    }
    if (data.reason === "my_missing") {
      return (
        <div style={card}>
          <div style={{ fontWeight: 700, color: "var(--vg-text, #161816)" }}>🔯 Porutham (Jathagam match)</div>
          <div style={{ fontSize: 14, color: "var(--vg-muted, #666)", margin: "4px 0 8px" }}>
            Add your Rasi and Nakshatra to see how well your horoscopes match.
          </div>
          <Link to="/profile" style={{ color: "var(--vg-accent, #0A6B34)", fontWeight: 700, textDecoration: "none", fontSize: 14 }}>
            Add my Rasi &amp; Nakshatra →
          </Link>
        </div>
      );
    }
    const MSG = {
      their_missing: "This member has not added Rasi / Nakshatra yet, so Porutham cannot be calculated.",
      same_gender: "Porutham is calculated only between a bride and a groom profile.",
      hidden: "Porutham is not available for this profile.",
      error: "Porutham could not be loaded right now. Please try again later.",
    };
    if (!MSG[data.reason]) return null;
    return (
      <div style={card}>
        <div style={{ fontWeight: 700, color: "var(--vg-text, #161816)" }}>🔯 Porutham (Jathagam match)</div>
        <div style={{ fontSize: 14, color: "var(--vg-muted, #666)", marginTop: 4 }}>{MSG[data.reason]}</div>
      </div>
    );
  }

  const v = VERDICT[data.verdict] || VERDICT.average;
  const pct = data.total ? Math.round((data.score / data.total) * 100) : 0;
  return (
    <div style={{ ...card, background: "#fff", border: "1px solid #EAE7DF", padding: 0, overflow: "hidden" }}>
      <div style={{ background: "linear-gradient(150deg,#05451F 0%,#0A6B34 100%)", color: "#fff", padding: 16, display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ width: 64, height: 64, borderRadius: "50%", flexShrink: 0, background: "rgba(255,255,255,0.14)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontFamily: "Catamaran, sans-serif", fontWeight: 800, fontSize: 22, lineHeight: 1 }}>{data.score}/{data.total}</span>
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: "Catamaran, sans-serif", fontWeight: 800, fontSize: 18 }}>Jathakam porutham</div>
          <div style={{ fontSize: 13, color: "#F3D37A", fontWeight: 700, marginTop: 2 }}>{v.text} · {v.ta}</div>
          <div style={{ height: 6, borderRadius: 3, background: "rgba(255,255,255,0.2)", marginTop: 8 }}>
            <div style={{ width: `${pct}%`, height: "100%", borderRadius: 3, background: "#F3D37A" }} />
          </div>
        </div>
      </div>
      <div style={{ padding: 16 }}>
        <div style={{ fontSize: 12, color: "var(--vg-muted, #5C635D)", marginBottom: 10 }}>
          Bride: {data.girl.nakshatra} · {data.girl.rasi} &nbsp;|&nbsp; Groom: {data.boy.nakshatra} · {data.boy.rasi}
        </div>
        <div>
          {data.items.map((it, idx) => (
            <div key={it.key} title={it.note} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderTop: idx === 0 ? "0" : "1px solid #EAE7DF" }}>
              <span style={{ width: 30, height: 30, borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, background: it.ok ? "#E8F5EE" : "#FDECEA", color: it.ok ? "#0A6B34" : "#B42318" }}>{it.ok ? "✓" : "✗"}</span>
              <span style={{ flex: 1, fontSize: 14, fontWeight: 700, color: "var(--vg-text, #161816)" }}>{it.en} <span style={{ fontWeight: 500, color: "var(--vg-muted, #5C635D)" }}>· {it.ta}</span></span>
              <span style={{ fontSize: 12.5, fontWeight: 800, color: it.ok ? "#0A6B34" : "#B42318" }}>{it.ok ? "Good" : "Check"}</span>
            </div>
          ))}
        </div>
        {!data.rajjuOk && (
          <div style={{ marginTop: 10, fontSize: 13, color: "#B42318", fontWeight: 600 }}>
            ⚠️ Rajju porutham does not match. Many families treat this as important, so please check with your astrologer.
          </div>
        )}
        <div style={{ marginTop: 10, fontSize: 11, color: "var(--vg-muted, #777)", lineHeight: 1.5 }}>
          This is an automatic, indicative match from Nakshatra and Rasi only. Please confirm with your family astrologer before deciding.
        </div>
      </div>
    </div>
  );
}
