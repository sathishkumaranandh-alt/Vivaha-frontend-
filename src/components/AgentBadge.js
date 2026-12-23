import React from "react";

// 🤝 Shows members WHO is behind a profile / message / interest that an agent (broker) handles.
const GREEN = "#0A6B34";
const GOLD_BG = "#FFF6DA";
const GOLD_TX = "#7A5A12";
const GOLD_LN = "#F0DDA0";

export function AgentChip({ agent, style }) {
  if (!agent) return null;
  return (
    <span
      data-vg-skip="1"
      style={{
        display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 9px", borderRadius: 999,
        background: GOLD_BG, color: GOLD_TX, border: `1px solid ${GOLD_LN}`, fontSize: 11, fontWeight: 800, lineHeight: 1.3,
        ...style,
      }}
    >
      🤝 Agent{agent.code ? ` · ${agent.code}` : ""}
    </span>
  );
}

// Full card: who the agent is and for which profile he is talking.
//   agent = { name, code, business, city, verified }     forProfile = { name, age, location, photo_url } (optional)
export function AgentCard({ agent, forProfile, label, children, style }) {
  if (!agent) return null;
  return (
    <div
      data-vg-skip="1"
      style={{
        background: GOLD_BG, border: `1px solid ${GOLD_LN}`, borderRadius: 16, padding: "12px 14px",
        color: "#3B2E0B", fontFamily: "inherit", ...style,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 38, height: 38, borderRadius: "50%", background: GREEN, color: "#fff", display: "grid", placeItems: "center", fontSize: 18, flexShrink: 0 }} aria-hidden="true">🤝</div>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: GOLD_TX, letterSpacing: ".02em" }}>
            {label || (agent.verified ? "Verified Agent" : "Agent")}
            {agent.verified ? " ✓" : ""}
            {agent.code ? ` · ${agent.code}` : ""}
          </div>
          <div style={{ fontSize: 15, fontWeight: 800, color: "#241A05", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{agent.name}</div>
          {(agent.business || agent.city) && (
            <div style={{ fontSize: 12, color: "#5C4A1A", fontWeight: 600 }}>{[agent.business, agent.city].filter(Boolean).join(" · ")}</div>
          )}
        </div>
      </div>
      {forProfile && (
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 10, paddingTop: 10, borderTop: `1px dashed ${GOLD_LN}` }}>
          {forProfile.photo_url ? (
            <img src={forProfile.photo_url} alt="" loading="lazy" style={{ width: 36, height: 36, borderRadius: 10, objectFit: "cover", flexShrink: 0 }} />
          ) : null}
          <div style={{ fontSize: 13, fontWeight: 700, color: "#3B2E0B", minWidth: 0 }}>
            <span style={{ fontWeight: 600, color: "#5C4A1A" }}>On behalf of: </span>
            {forProfile.name}
            {forProfile.age ? `, ${forProfile.age}` : ""}
            {forProfile.location ? ` · ${forProfile.location}` : ""}
          </div>
        </div>
      )}
      {children}
    </div>
  );
}
