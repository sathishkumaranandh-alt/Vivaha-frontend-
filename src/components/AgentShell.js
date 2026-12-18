import React from "react";
import supabase from "../supabaseClient";
import { useBrand } from "../utils/brand";

/* Separate frame for AGENT / BROKER accounts: no matchmaking menu, no member dashboard.
   An agent is a business account (no bride/groom profile of their own). */
export default function AgentShell({ children }) {
  const brand = useBrand();
  const logout = async () => {
    try { await supabase.auth.signOut(); } catch { /* ignore */ }
    window.location.href = "/login";
  };
  return (
    <div data-vg-skip="1" style={{ minHeight: "100vh", background: "#FBF9F4", fontFamily: "'Plus Jakarta Sans',sans-serif" }}>
      <header style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, height: 60, background: "#05451F", color: "#fff", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 16px", boxShadow: "0 4px 18px rgba(0,0,0,.18)" }}>
        <a href="/agent" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none", color: "#fff" }}>
          <span style={{ width: 34, height: 34, borderRadius: "50%", background: "#B8862B", display: "grid", placeItems: "center", fontWeight: 800 }}>♥</span>
          <span style={{ lineHeight: 1.1 }}>
            <span style={{ display: "block", fontWeight: 800, fontFamily: "'Catamaran',sans-serif", fontSize: 17 }}>{(brand && (brand.short || brand.name)) || "Vivaha"}</span>
            <span style={{ display: "block", fontSize: 10, letterSpacing: 1.2, opacity: 0.8 }}>AGENT CONTROL PANEL</span>
          </span>
        </a>
        <button type="button" onClick={logout} style={{ border: "1px solid rgba(255,255,255,.5)", background: "transparent", color: "#fff", fontWeight: 800, borderRadius: 999, padding: "8px 14px", cursor: "pointer", fontFamily: "inherit", fontSize: 13 }}>Logout</button>
      </header>
      {children}
    </div>
  );
}
