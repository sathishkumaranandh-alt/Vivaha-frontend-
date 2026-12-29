import React from "react";
import { Link, useLocation } from "react-router-dom";

const GOLD = "#B8862B";

/* ---------- floating button (shown on every page except /help) ---------- */
export default function HelpFab() {
  const loc = useLocation();
  if (loc.pathname.startsWith("/help") || loc.pathname.startsWith("/admin") || loc.pathname.startsWith("/agent")) return null;
  return (
    <Link
      to="/help"
      data-vg-skip="1"
      aria-label="Help"
      style={{
        position: "fixed", left: 14, bottom: 160, zIndex: 85, display: "flex", alignItems: "center", gap: 6,
        minHeight: 48, padding: "0 16px", borderRadius: 999, background: GOLD, color: "#fff", textDecoration: "none",
        fontWeight: 800, fontSize: 15, boxShadow: "0 6px 18px rgba(0,0,0,.22)", fontFamily: "inherit",
      }}
    >
      <span aria-hidden="true">🆘</span> உதவி
    </Link>
  );
}

