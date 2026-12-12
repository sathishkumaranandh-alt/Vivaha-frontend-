import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const BACKEND_URL =
  process.env.REACT_APP_BACKEND_URL || "https://vivah-2rc8.onrender.com";

const DEFAULT_SETTINGS = {
  site_name: "Deltawedds Matrimony",
  contact_email: "support@vivahamatrimony.com",
  contact_phone: "+91 90000 00000",
  support_hours: "Mon-Sat: 9 AM - 6 PM",
  contact_address: "Chennai, Tamil Nadu, India",
  global_footer_bg: "#1a0510",
};

function Footer() {
  const year = new Date().getFullYear();
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  useEffect(() => {
    fetch(`${BACKEND_URL}/settings`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && d.settings) {
          setSettings({ ...DEFAULT_SETTINGS, ...d.settings });
        }
      })
      .catch(() => {});
  }, []);

  const handleComingSoon = (e) => {
    e.preventDefault();
  };

  return (
    <>
      {/* ===== STRIP ABOVE FOOTER ===== */}
      <div className="vg-strip" style={stripStyle}>
        <div style={stripInnerStyle}>
          <span style={stripItemStyle}>Traditional Values</span>
          <span className="vg-strip-div" style={stripDividerStyle}>|</span>
          <span style={stripItemStyle}>Modern Matching</span>
          <span className="vg-strip-div" style={stripDividerStyle}>|</span>
          <span style={stripItemStyle}>A Better Tomorrow</span>
        </div>
      </div>

      {/* ===== MAIN FOOTER ===== */}
      <footer className="vg-foot" style={footerStyle}>
        <div style={footerInnerStyle}>
          <div className="vg-foot-cols" style={columnsStyle}>
            {/* BRAND */}
            <div>
              <div style={brandRowStyle}>
                <div style={brandCircleStyle}>♥</div>
                <div>
                  <div style={brandNameStyle}>{settings.site_name}</div>
                  <div style={brandTagStyle}>FIND YOUR SOULMATE</div>
                </div>
              </div>
              <p className="vg-foot-x" style={brandDescStyle}>
                India's most trusted matrimony platform for finding meaningful,
                lifelong relationships within your community.
              </p>

              <div className="vg-foot-x" style={miniBadgesStyle}>
                <span style={miniBadgeStyle}>🔒 100% Secure</span>
                <span style={miniBadgeStyle}>✅ Verified Profiles</span>
              </div>

              <div className="vg-foot-x" style={socialRowStyle}>
                <button style={socialBtnStyle} aria-label="Facebook" onClick={handleComingSoon} type="button">f</button>
                <button style={socialBtnStyle} aria-label="Instagram" onClick={handleComingSoon} type="button">📷</button>
                <button style={socialBtnStyle} aria-label="YouTube" onClick={handleComingSoon} type="button">▶</button>
                <button style={socialBtnStyle} aria-label="WhatsApp" onClick={handleComingSoon} type="button">💬</button>
              </div>
            </div>

            {/* DISCOVER */}
            <div>
              <h4 style={colTitleStyle}>Discover</h4>
              <Link to="/search" style={colLinkStyle}>Browse Profiles</Link>
              <Link to="/search" style={colLinkStyle}>Search</Link>
              <Link to="/matches" style={colLinkStyle}>Matches</Link>
              <Link to="/interests" style={colLinkStyle}>Interests</Link>
              <Link to="/register" style={colLinkStyle}>Register Free</Link>
            </div>

            {/* COMPANY */}
            <div>
              <h4 style={colTitleStyle}>Company</h4>
              <button type="button" onClick={handleComingSoon} style={colButtonStyle}>About Us</button>
              <button type="button" onClick={handleComingSoon} style={colButtonStyle}>Contact Us</button>
              <button type="button" onClick={handleComingSoon} style={colButtonStyle}>Careers</button>
              <button type="button" onClick={handleComingSoon} style={colButtonStyle}>Blog</button>
              <button type="button" onClick={handleComingSoon} style={colButtonStyle}>Help Center</button>
            </div>

            {/* LEGAL */}
            <div>
              <h4 style={colTitleStyle}>Legal</h4>
              <Link to="/terms" style={{ ...colButtonStyle, textDecoration: "none" }}>Terms of Service</Link>
              <Link to="/privacy" style={{ ...colButtonStyle, textDecoration: "none" }}>Privacy Policy</Link>
              <Link to="/privacy" style={{ ...colButtonStyle, textDecoration: "none" }}>Cookie Policy</Link>
              <Link to="/refund" style={{ ...colButtonStyle, textDecoration: "none" }}>Refund Policy</Link>
              <button type="button" onClick={handleComingSoon} style={colButtonStyle}>Report Abuse</button>
            </div>

            {/* CONTACT */}
            <div>
              <h4 style={colTitleStyle}>Get in Touch</h4>
              <p style={contactLineStyle}>
                <span style={contactIconStyle}>📧</span>
                {settings.contact_email}
              </p>
              <p style={contactLineStyle}>
                <span style={contactIconStyle}>📞</span>
                {settings.contact_phone}
              </p>
              <p style={contactLineStyle}>
                <span style={contactIconStyle}>📍</span>
                {settings.contact_address}
              </p>
              <p style={{ ...contactLineStyle, marginTop: "12px", fontSize: "11px", color: "rgba(var(--vg-text-rgb), 0.65)" }}>
                <span style={contactIconStyle}>🕐</span>
                {settings.support_hours}
              </p>
            </div>
          </div>

          {/* BOTTOM STRIP */}
          <div className="vg-foot-bot" style={bottomStripStyle}>
            <p style={copyrightStyle}>
              © {year} {settings.site_name}. All rights reserved. Made with{" "}
              <span style={{ color: "var(--vg-accent)" }}>❤</span> for finding lifelong partners.
            </p>
            <div style={bottomLinksStyle}>
              <Link to="/terms" style={{ ...bottomLinkBtnStyle, textDecoration: "none" }}>Terms</Link>
              <span style={bottomDividerStyle}>•</span>
              <Link to="/privacy" style={{ ...bottomLinkBtnStyle, textDecoration: "none" }}>Privacy</Link>
              <span style={bottomDividerStyle}>•</span>
              <button type="button" onClick={handleComingSoon} style={bottomLinkBtnStyle}>Sitemap</button>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}

const stripStyle = { background: "linear-gradient(110deg,#064a2b,#087542)", padding: "14px 24px", textAlign: "center", border: "1px solid rgba(255,255,255,.25)", borderRadius: "22px", margin: "28px auto 0", width: "calc(100% - 20px)", maxWidth: "1340px", boxSizing: "border-box", boxShadow: "0 10px 28px rgba(4,77,42,.15)" };
const stripInnerStyle = { maxWidth: "1000px", margin: "0 auto", display: "flex", justifyContent: "center", alignItems: "center", gap: "20px", flexWrap: "wrap" };
const stripItemStyle = { fontFamily: "'Playfair Display', serif", fontSize: "14px", color: "#fff", fontWeight: 700, letterSpacing: "0.5px", fontStyle: "italic" };
const stripDividerStyle = { color: "rgba(255, 255, 255, 0.6)", fontSize: "14px" };
const footerStyle = { background: "linear-gradient(135deg,#063d25 0%,#075b35 58%,#064326 100%)", border: "1px solid rgba(255,255,255,.18)", borderRadius: "28px", boxShadow: "0 16px 38px rgba(4,55,31,.2)", color: "#fff", padding: "44px 24px 22px", margin: "14px auto 12px", width: "calc(100% - 20px)", maxWidth: "1340px", boxSizing: "border-box" };
const footerInnerStyle = { maxWidth: "1200px", margin: "0 auto", width: "100%" };
const columnsStyle = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "40px", marginBottom: "48px" };
const brandRowStyle = { display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px" };
const brandCircleStyle = { width: "40px", height: "40px", borderRadius: "50%", background: "var(--vg-brand)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: "18px", fontWeight: "bold", flexShrink: 0 };
const brandNameStyle = { fontFamily: "'Playfair Display', serif", fontSize: "18px", fontWeight: 900, color: "#fff", letterSpacing: "-0.3px", lineHeight: 1.1 };
const brandTagStyle = { fontSize: "8px", color: "#f2d18a", fontWeight: 700, letterSpacing: "2px", marginTop: "2px" };
const brandDescStyle = { color: "rgba(255,255,255,.78)", fontSize: "13px", lineHeight: 1.7, margin: "0 0 16px 0", maxWidth: "320px" };
const miniBadgesStyle = { display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "16px" };
const miniBadgeStyle = { background: "rgba(255, 255, 255, 0.5)", border: "1px solid rgba(255, 255, 255, 0.8)", color: "var(--vg-accent)", fontSize: "10px", fontWeight: 600, padding: "4px 10px", borderRadius: "20px" };
const socialRowStyle = { display: "flex", gap: "10px" };
const socialBtnStyle = { width: "36px", height: "36px", borderRadius: "50%", background: "rgba(255,255,255,0.5)", border: "1px solid rgba(255,255,255,0.8)", color: "var(--vg-accent)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", fontWeight: "bold", cursor: "pointer", fontFamily: "inherit" };
const colTitleStyle = { color: "#f2d18a", fontSize: "11px", fontWeight: 800, letterSpacing: "2px", textTransform: "uppercase", margin: "0 0 18px 0" };
const colLinkStyle = { display: "block", color: "rgba(255,255,255,.9)", textDecoration: "none", fontSize: "13px", marginBottom: "10px" };
const colButtonStyle = { display: "block", background: "transparent", border: "none", color: "rgba(255,255,255,.9)", fontSize: "13px", marginBottom: "10px", padding: 0, cursor: "pointer", textAlign: "left", fontFamily: "inherit" };
const contactLineStyle = { display: "flex", alignItems: "center", gap: "8px", color: "rgba(255,255,255,.82)", fontSize: "12px", margin: "0 0 10px 0", lineHeight: 1.5 };
const contactIconStyle = { fontSize: "14px", flexShrink: 0 };
const bottomStripStyle = { borderTop: "1px solid rgba(255,255,255,.22)", paddingTop: "24px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" };
const copyrightStyle = { color: "rgba(255,255,255,.75)", fontSize: "12px", margin: 0, letterSpacing: "0.3px" };
const bottomLinksStyle = { display: "flex", alignItems: "center", gap: "10px" };
const bottomLinkBtnStyle = { background: "transparent", border: "none", color: "rgba(255,255,255,.75)", fontSize: "12px", cursor: "pointer", fontFamily: "inherit", padding: 0 };
const bottomDividerStyle = { color: "rgba(var(--vg-text-rgb), 0.35)", fontSize: "10px" };

export default Footer;

        
