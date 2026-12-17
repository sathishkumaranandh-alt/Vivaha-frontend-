import React from "react";
import { getActAs, setActAs } from "../supabaseClient";

/* Shown on every page while a broker/agent is working as one of their managed profiles. */
export default function ActAsBanner() {
  const act = getActAs();
  if (!act) return null;
  const exit = () => { setActAs(null); window.location.href = "/agent"; };
  return (
    <div data-vg-skip="1" style={{ position: "fixed", left: "50%", transform: "translateX(-50%)", bottom: 14, zIndex: 120, display: "flex", alignItems: "center", gap: 10, background: "#05451F", color: "#fff", padding: "8px 8px 8px 14px", borderRadius: 999, boxShadow: "0 10px 28px rgba(0,0,0,.3)", fontSize: 12, maxWidth: "92vw" }}>
      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>🤝 Working as <b>{act.name || "profile"}</b></span>
      <button type="button" onClick={exit} style={{ border: 0, background: "#B8862B", color: "#fff", fontWeight: 800, borderRadius: 999, padding: "7px 12px", cursor: "pointer", fontFamily: "inherit", fontSize: 12, whiteSpace: "nowrap" }}>Exit ↩ Agent Panel</button>
    </div>
  );
}
