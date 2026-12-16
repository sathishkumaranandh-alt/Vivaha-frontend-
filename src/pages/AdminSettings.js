import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import supabase from "../supabaseClient";
import { toast } from "../utils/toast";
import { apiFetch, adminApiFetch } from "../utils/api"; 
import { CONFIGURABLE_PAGES } from "../utils/pageTheme";
import { VG_THEMES, applyVgTheme, FORCED_THEME } from "../utils/vgThemes";
import { reportError } from "../utils/monitoring";
import usePersistedTab from "../utils/usePersistedTab";
import { HOME_SECTIONS, THEME_KEYS, orderedSectionIds, showKey, isSectionOn } from "../utils/homeSections";

const COLOR_PRESETS = [
  "#0A6B34", "#6B0722", "#B8862B", "#B8862B", "#161816",
  "#5c3030", "#6B7169", "#16a34a", "#2563eb", "#05451F",
  "#dc2626", "#ea580c", "#0891b2", "#ffffff", "#000000",
  "#E8F5EE", "#F8E8ED", "#FBF9F4", "#fef3c7", "#dcfce7",
];

const PRIVACY_TOGGLES = [
  { key: "privacy_show_profile_visibility", label: "Who Can See My Profile", hint: "Audience-based profile visibility (Paid/Verified/Matches)" },
  { key: "privacy_show_photo_privacy", label: "Photo Privacy", hint: "Users can set who sees their photos" },
  { key: "privacy_show_contact_privacy", label: "Contact Privacy", hint: "Users can hide mobile/email" },
  { key: "privacy_show_private_gallery", label: "Private Gallery Toggle", hint: "Private gallery toggle in photo upload" },
  { key: "privacy_show_profile_visible_toggle", label: "Profile Visible Toggle", hint: "Generic profile visible on/off" },
  { key: "privacy_show_online_status_toggle", label: "Online Status Toggle", hint: "Show/hide online status" },
  { key: "privacy_show_photo_request", label: "Photo Request System", hint: "Request-to-view blurred photos" },
  { key: "privacy_show_boost", label: "Profile Boost Feature", hint: "Show/hide 🚀 Boost page" },
  { key: "privacy_show_visitors", label: "Who Viewed Me", hint: "Show/hide 👀 Visitors page" },
];

function AdminSettings() {
  const navigate = useNavigate();
  const [tab, setTab] = usePersistedTab("admin_settings", "site", ["site","home","search","pages","cards","privacy","logs"]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminEmail, setAdminEmail] = useState("");
  const [settings, setSettings] = useState({});
  const [logs, setLogs] = useState([]);
  const [saved, setSaved] = useState(false);
  const [logFilter, setLogFilter] = useState("all");
  const [uploading, setUploading] = useState(false);
  const [selectedPage, setSelectedPage] = useState("home");
  const heroFileRef = useRef(null);
  const floatFileRef = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) { navigate("/login"); return; }
        setAdminEmail(user.email || "");

        const { data: profile } = await supabase
          .from("users").select("role").eq("id", user.id).single();

        if (!profile || profile.role !== "admin") {
          setError("Access denied. Admin only.");
          setLoading(false);
          return;
        }
        setIsAdmin(true);

        const [setRes, logRes] = await Promise.all([
          apiFetch(`/settings`).catch(() => null),
          adminApiFetch("/audit/all").catch(() => null),
        ]);

        if (setRes && setRes.ok) setSettings((await setRes.json()).settings || {});
        if (logRes && logRes.ok) setLogs((await logRes.json()).logs || []);
      } catch (err) {
        console.error(err);
        setError("Failed to load data.");
      } finally {
        setLoading(false);
      }
    })();
  }, [navigate]);

  const handleTestSentry = async () => {
    reportError(new Error("Sentry frontend test (safe to ignore)"));
    try {
      const res = await adminApiFetch("/admin/test-sentry", { method: "POST" });
      const d = await res.json().catch(() => ({}));
      toast.success(d.sent ? "Test errors sent. Check Sentry → Issues in ~1 minute." : "Backend Sentry is OFF (SENTRY_DSN not set)");
    } catch (e) {
      toast.error("Could not reach the backend");
    }
  };

  const handleSettingChange = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleHeroUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast.error("Please select an image file");
    if (file.size > 5 * 1024 * 1024) return toast.error("Image too large. Max 5MB");

    setUploading(true);
    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `hero-${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from("avatars").upload(fileName, file, { cacheControl: "3600", upsert: true });
      if (uploadError) throw uploadError;
      const { data: urlData } = supabase.storage.from("avatars").getPublicUrl(fileName);
      handleSettingChange("home_hero_image", urlData.publicUrl);
      toast.success("Image uploaded! Click Save to apply.");
    } catch (err) {
      console.error(err);
      toast.error("Upload failed. Try again.");
    } finally {
      setUploading(false);
      if (heroFileRef.current) heroFileRef.current.value = "";
    }
  };

  const handleFloatUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast.error("Please select an image file");
    if (file.size > 5 * 1024 * 1024) return toast.error("Image too large. Max 5MB");

    setUploading(true);
    try {
      const fileExt = file.name.split(".").pop();
      const { data: authData } = await supabase.auth.getUser();
      const uid = authData?.user?.id || "admin";
      const fileName = `${uid}-notice-${Date.now()}.${fileExt}`; // same "userId-" naming as profile photos (storage rule)
      const { error: uploadError } = await supabase.storage
        .from("avatars").upload(fileName, file, { cacheControl: "3600", upsert: true });
      if (uploadError) throw uploadError;
      const { data: urlData } = supabase.storage.from("avatars").getPublicUrl(fileName);
      handleSettingChange("home_float_image", urlData.publicUrl);
      toast.success("Image uploaded! Click Save to apply.");
    } catch (err) {
      console.error(err);
      toast.error("Upload failed: " + (err?.message || "try again"));
    } finally {
      setUploading(false);
      if (floatFileRef.current) floatFileRef.current.value = "";
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setSaved(false);
      const res = await adminApiFetch("/settings", {
        method: "PUT",
        body: JSON.stringify({ settings }),
      });
      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
        window.dispatchEvent(new Event("theme-refresh"));
        
        await adminApiFetch("/audit/log", {
          method: "POST",
          body: JSON.stringify({
            admin_email: adminEmail,
            action: "update_settings",
            target_type: "settings",
            target_name: "Site Settings",
            details: `Updated settings (tab: ${tab})`,
          }),
        });
      } else {
        toast.error("Failed to save");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error");
    } finally {
      setSaving(false);
    }
  };

  const handleClearLogs = async () => {
    if (!window.confirm("Clear ALL audit logs? This cannot be undone.")) return;
    try {
      const res = await adminApiFetch("/audit/clear", { method: "DELETE" });
      if (res.ok) { setLogs([]); toast.success("Logs cleared"); }
    } catch (err) { console.error(err); }
  };

  if (loading) return <div style={{ padding: 60, textAlign: "center", color: "#666" }}>Loading... ⏳</div>;
  if (error) return (
    <div style={{ padding: 60, textAlign: "center" }}>
      <p style={{ color: "#b91c1c", fontSize: 18 }}>⚠️ {error}</p>
      <Link to="/admin" style={{ color: "#0A6B34", fontWeight: "bold" }}>← Back to Dashboard</Link>
    </div>
  );
  if (!isAdmin) return null;

  const filteredLogs = logFilter === "all" ? logs : logs.filter(l => l.action === logFilter);
  const uniqueActions = ["all", ...new Set(logs.map(l => l.action))];
  const actionIcons = {
    verify: "✔️", suspend: "🚫", unsuspend: "✅", delete: "🗑️",
    resolve: "✅", dismiss: "✖️", user_suspended: "🚫",
    grant: "🎁", extend: "➕", update_settings: "⚙️",
  };

  const currentPageLabel = CONFIGURABLE_PAGES.find(p => p.key === selectedPage)?.label || "Page";

  return (
    <div style={S.page}>
      <div style={S.header}>
        <div>
          <h1 style={S.h1}>⚙️ Admin Settings</h1>
          <p style={S.sub}>Manage site config, homepage, page themes, privacy & audit log</p>
        </div>
        <Link to="/admin" style={S.backBtn}>← Dashboard</Link>
      </div>

      <div style={S.tabs}>
        <button onClick={() => setTab("site")} style={{ ...S.tabBtn, background: tab === "site" ? "var(--vg-accent)" : "#f3f4f6", color: tab === "site" ? "white" : "#374151" }}>⚙️ Site</button>
        <button onClick={() => setTab("home")} style={{ ...S.tabBtn, background: tab === "home" ? "var(--vg-accent)" : "#f3f4f6", color: tab === "home" ? "white" : "#374151" }}>🏠 Homepage</button>
        <button onClick={() => setTab("search")} style={{ ...S.tabBtn, background: tab === "search" ? "var(--vg-accent)" : "#f3f4f6", color: tab === "search" ? "white" : "#374151" }}>🔍 Search Filters</button>
        <button onClick={() => setTab("pages")} style={{ ...S.tabBtn, background: tab === "pages" ? "var(--vg-accent)" : "#f3f4f6", color: tab === "pages" ? "white" : "#374151" }}>🎨 Page Themes</button>
        <button onClick={() => setTab("cards")} style={{ ...S.tabBtn, background: tab === "cards" ? "var(--vg-accent)" : "#f3f4f6", color: tab === "cards" ? "white" : "#374151" }}>🎴 Profile Cards</button>
        <button onClick={() => setTab("privacy")} style={{ ...S.tabBtn, background: tab === "privacy" ? "var(--vg-accent)" : "#f3f4f6", color: tab === "privacy" ? "white" : "#374151" }}>🔒 Privacy</button>
        <button onClick={() => setTab("logs")} style={{ ...S.tabBtn, background: tab === "logs" ? "var(--vg-accent)" : "#f3f4f6", color: tab === "logs" ? "white" : "#374151" }}>📝 Audit ({logs.length})</button>
      </div>

      {/* ==================== SITE SETTINGS ==================== */}
      {tab === "site" && (
        <div style={S.card}>
          {saved && <div style={S.savedBanner}>✅ Settings saved!</div>}

          <h3 style={S.sectionTitle}>🎨 Site Theme</h3>
          <p style={{ fontSize: 13, color: "#6b7280", margin: "0 0 12px" }}>
            Choose the look of the whole site (colours, background, buttons). Tap a theme to preview, then press Save.
          </p>
          {FORCED_THEME ? (
            <div style={{ background: "#fff7e6", border: "1px solid #f3d9a0", color: "#7a5200", borderRadius: 12, padding: "10px 12px", fontSize: 13, fontWeight: 600, marginBottom: 12 }}>
              🔒 Site theme temporarily locked — the Home-page design is used on every page. Theme choices below are saved but not applied.
            </div>
          ) : null}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 12, marginBottom: 8 }}>
            {VG_THEMES.map((t) => {
              const active = (FORCED_THEME || settings.global_theme || "sunset") === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => { if (FORCED_THEME) return; handleSettingChange("global_theme", t.id); applyVgTheme(t.id); }}
                  style={{
                    textAlign: "left", cursor: FORCED_THEME ? "not-allowed" : "pointer", opacity: FORCED_THEME && !((FORCED_THEME) === t.id) ? 0.5 : 1, padding: 12, borderRadius: 14, fontFamily: "inherit",
                    background: "#ffffff", border: active ? "2.5px solid #0A6B34" : "1.5px solid #e5e7eb",
                    boxShadow: active ? "0 6px 18px rgba(10,107,52,0.18)" : "none",
                  }}
                >
                  <div style={{ display: "flex", height: 34, borderRadius: 10, overflow: "hidden", marginBottom: 8 }}>
                    <span style={{ flex: 2, background: t.swatch[0] }} />
                    <span style={{ flex: 2, background: t.swatch[1] }} />
                    <span style={{ flex: 1, background: t.swatch[2] }} />
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 13, color: "#111827" }}>{active ? "✓ " : ""}{t.label}</div>
                  <div style={{ fontSize: 11, color: "#6b7280", marginTop: 2 }}>{t.hint}</div>
                </button>
              );
            })}
          </div>

          <h3 style={{ ...S.sectionTitle, marginTop: 24 }}>🔭 Error Monitoring</h3>
          <button type="button" onClick={handleTestSentry} style={{ padding: "10px 16px", borderRadius: 10, border: "1px solid #d1d5db", background: "#fff", fontWeight: 700, cursor: "pointer" }}>
            Send test error to Sentry
          </button>

          <h3 style={{ ...S.sectionTitle, marginTop: 24 }}>🌐 Basic Info</h3>
          <Field label="Site Name" value={settings.site_name} onChange={(v) => handleSettingChange("site_name", v)} placeholder="Vivaha Matrimony" />
          <Field label="Homepage Tagline" value={settings.homepage_tagline} onChange={(v) => handleSettingChange("homepage_tagline", v)} placeholder="Find Your Perfect Life Partner" />

          <h3 style={{ ...S.sectionTitle, marginTop: 24 }}>📞 Contact Info</h3>
          <Field label="Support Email" value={settings.contact_email} onChange={(v) => handleSettingChange("contact_email", v)} placeholder="support@example.com" type="email" />
          <Field label="Support Phone" value={settings.contact_phone} onChange={(v) => handleSettingChange("contact_phone", v)} placeholder="+91 90000 00000" />
          <Field label="Support Hours" value={settings.support_hours} onChange={(v) => handleSettingChange("support_hours", v)} placeholder="Mon-Fri, 9 AM - 6 PM" />

          <h3 style={{ ...S.sectionTitle, marginTop: 24 }}>🔧 System</h3>
          <div style={S.toggleRow}>
            <div><div style={S.toggleLabel}>Maintenance Mode</div><div style={S.toggleHint}>When ON, users see a maintenance message</div></div>
            <ToggleSwitch value={settings.maintenance_mode === "true"} onChange={(v) => handleSettingChange("maintenance_mode", v ? "true" : "false")} color="#dc2626" />
          </div>
          <div style={S.toggleRow}>
            <div><div style={S.toggleLabel}>Allow New Registrations</div><div style={S.toggleHint}>When OFF, new users can't sign up</div></div>
            <ToggleSwitch value={settings.allow_registration !== "false"} onChange={(v) => handleSettingChange("allow_registration", v ? "true" : "false")} color="#16a34a" />
          </div>

          <h3 style={{ ...S.sectionTitle, marginTop: 24 }}>🎨 Global Theme</h3>
          <ColorPicker label="Navbar Background Color" value={settings.global_navbar_bg || "#ffffff"} onChange={(v) => handleSettingChange("global_navbar_bg", v)} />
          <ColorPicker label="Navbar Text Color" value={settings.global_navbar_text || "#161816"} onChange={(v) => handleSettingChange("global_navbar_text", v)} />
          <Slider label="Navbar Font Size" value={settings.global_navbar_size || "13"} onChange={(v) => handleSettingChange("global_navbar_size", v)} min={12} max={20} />
          <ColorPicker label="Mobile Menu Text Color" value={settings.mobile_menu_text_color || "#0A6B34"} onChange={(v) => handleSettingChange("mobile_menu_text_color", v)} />
          <ColorPicker label="Page Background Color (Default)" value={settings.global_page_bg || "#FBF9F4"} onChange={(v) => handleSettingChange("global_page_bg", v)} />
          <ColorPicker label="Footer Background" value={settings.global_footer_bg || "#1a0510"} onChange={(v) => handleSettingChange("global_footer_bg", v)} />

          <div style={{ marginTop: 28 }}>
            <button onClick={handleSave} disabled={saving} style={{ ...S.primaryBtn, opacity: saving ? 0.6 : 1 }}>
              {saving ? "Saving..." : "💾 Save Site Settings"}
            </button>
          </div>
        </div>
      )}

      {/* ==================== SEARCH FILTERS ==================== */}
      {tab === "search" && (
        <div style={S.card}>
          {saved && <div style={S.savedBanner}>✅ Search filters saved!</div>}
          <div style={S.notice}>
            💡 <strong>Tip:</strong> Control which filters appear on Search & Advanced Search pages. Leave dropdown options empty for free-text input.
          </div>

          <h3 style={S.sectionTitle}>🔍 Basic Search Filters</h3>
          <p style={S.sectionDesc}>Filters on the regular Search page</p>

          <div style={S.toggleRow}>
            <div><div style={S.toggleLabel}>Show "Looking For"</div><div style={S.toggleHint}>Bride/Groom dropdown</div></div>
            <ToggleSwitch value={settings.search_show_looking_for !== "false"} onChange={(v) => handleSettingChange("search_show_looking_for", v ? "true" : "false")} color="#0891b2" />
          </div>
          <Field
            label="Looking For Options (comma separated)"
            value={settings.search_looking_options || ""}
            onChange={(v) => handleSettingChange("search_looking_options", v)}
            placeholder="Bride (Female), Groom (Male)"
          />

          <div style={S.toggleRow}>
            <div><div style={S.toggleLabel}>Show Age Filter</div><div style={S.toggleHint}>Age From / Age To</div></div>
            <ToggleSwitch value={settings.search_show_age !== "false"} onChange={(v) => handleSettingChange("search_show_age", v ? "true" : "false")} color="#0891b2" />
          </div>

          <div style={S.toggleRow}>
            <div><div style={S.toggleLabel}>Show Location Filter</div><div style={S.toggleHint}>City input / dropdown</div></div>
            <ToggleSwitch value={settings.search_show_location !== "false"} onChange={(v) => handleSettingChange("search_show_location", v ? "true" : "false")} color="#0891b2" />
          </div>
          <Field
            label="Location Options (comma separated)"
            value={settings.search_location_options || ""}
            onChange={(v) => handleSettingChange("search_location_options", v)}
            placeholder="Chennai, Coimbatore, Madurai, Bangalore"
            textarea
          />
          <p style={{ fontSize: 11, color: "#888", marginTop: -8, marginBottom: 16, fontStyle: "italic" }}>
            💡 Leave empty to show free-text input. Fill to show dropdown.
          </p>

          <div style={S.toggleRow}>
            <div><div style={S.toggleLabel}>Show Community Filter</div><div style={S.toggleHint}>Community dropdown</div></div>
            <ToggleSwitch value={settings.search_show_community !== "false"} onChange={(v) => handleSettingChange("search_show_community", v ? "true" : "false")} color="#0891b2" />
          </div>

          <div style={S.toggleRow}>
            <div><div style={S.toggleLabel}>Show "All Communities" Checkbox</div></div>
            <ToggleSwitch value={settings.search_show_all_communities !== "false"} onChange={(v) => handleSettingChange("search_show_all_communities", v ? "true" : "false")} color="#0891b2" />
          </div>

          <h3 style={{ ...S.sectionTitle, marginTop: 32 }}>⭐ Advanced Search Filters</h3>
          <p style={S.sectionDesc}>Premium filters (Gold/Platinum members)</p>

          <div style={S.toggleRow}>
            <div><div style={S.toggleLabel}>Show Education</div></div>
            <ToggleSwitch value={settings.adv_show_education !== "false"} onChange={(v) => handleSettingChange("adv_show_education", v ? "true" : "false")} color="#B8862B" />
          </div>
          <Field
            label="Education Options (comma separated)"
            value={settings.adv_education_options || ""}
            onChange={(v) => handleSettingChange("adv_education_options", v)}
            placeholder="B.Tech, MBA, MBBS, MCA, B.Com, B.Sc, M.Sc, Ph.D"
          />

          <div style={S.toggleRow}>
            <div><div style={S.toggleLabel}>Show Income</div></div>
            <ToggleSwitch value={settings.adv_show_income !== "false"} onChange={(v) => handleSettingChange("adv_show_income", v ? "true" : "false")} color="#B8862B" />
          </div>
          <Field
            label="Income Options (comma separated)"
            value={settings.adv_income_options || ""}
            onChange={(v) => handleSettingChange("adv_income_options", v)}
            placeholder="Below ₹3 Lakh, ₹3 - ₹5 Lakh, ₹5 - ₹10 Lakh, ₹10 - ₹20 Lakh, ₹20 Lakh+"
          />

          <div style={S.toggleRow}>
            <div><div style={S.toggleLabel}>Show Marital Status</div></div>
            <ToggleSwitch value={settings.adv_show_marital !== "false"} onChange={(v) => handleSettingChange("adv_show_marital", v ? "true" : "false")} color="#B8862B" />
          </div>
          <Field
            label="Marital Status Options"
            value={settings.adv_marital_options || ""}
            onChange={(v) => handleSettingChange("adv_marital_options", v)}
            placeholder="Never Married, Divorced, Widowed, Separated"
          />

          <div style={S.toggleRow}>
            <div><div style={S.toggleLabel}>Show Food Preference</div></div>
            <ToggleSwitch value={settings.adv_show_food !== "false"} onChange={(v) => handleSettingChange("adv_show_food", v ? "true" : "false")} color="#B8862B" />
          </div>
          <Field
            label="Food Options"
            value={settings.adv_food_options || ""}
            onChange={(v) => handleSettingChange("adv_food_options", v)}
            placeholder="Vegetarian, Non-Vegetarian, Eggetarian"
          />

          <div style={S.toggleRow}>
            <div><div style={S.toggleLabel}>Show "Has Horoscope"</div></div>
            <ToggleSwitch value={settings.adv_show_horoscope !== "false"} onChange={(v) => handleSettingChange("adv_show_horoscope", v ? "true" : "false")} color="#B8862B" />
          </div>

          <div style={S.toggleRow}>
            <div><div style={S.toggleLabel}>Show "Verified Only"</div></div>
            <ToggleSwitch value={settings.adv_show_verified !== "false"} onChange={(v) => handleSettingChange("adv_show_verified", v ? "true" : "false")} color="#B8862B" />
          </div>

          <div style={{ marginTop: 28 }}>
            <button onClick={handleSave} disabled={saving} style={{ ...S.primaryBtn, background: "var(--vg-brand)", opacity: saving ? 0.6 : 1 }}>
              {saving ? "Saving..." : "💾 Save Search Filters"}
            </button>
          </div>
        </div>
      )}

      {/* ==================== PAGE THEMES ==================== */}
      {tab === "pages" && (
        <div style={S.card}>
          {saved && <div style={S.savedBanner}>✅ Page theme saved!</div>}
          <div style={S.notice}>💡 Select a page, then customize its background, text colors, boxes, and font sizes.</div>

          <h3 style={S.sectionTitle}>📄 Select Page</h3>
          <select value={selectedPage} onChange={(e) => setSelectedPage(e.target.value)} style={{ ...S.input, marginBottom: 24, cursor: "pointer", fontWeight: 700, fontSize: 15 }}>
            {CONFIGURABLE_PAGES.map((p) => (
              <option key={p.key} value={p.key}>{p.label}</option>
            ))}
          </select>

          <h3 style={{ ...S.sectionTitle, marginTop: 24 }}>{currentPageLabel} — Colors</h3>
          <ColorPicker label="Page Background Color" value={settings[`page_${selectedPage}_bg`] || "#FBF9F4"} onChange={(v) => handleSettingChange(`page_${selectedPage}_bg`, v)} />
          <ColorPicker label="Heading Text Color" value={settings[`page_${selectedPage}_heading_color`] || "#0A6B34"} onChange={(v) => handleSettingChange(`page_${selectedPage}_heading_color`, v)} />
          <ColorPicker label="Body Text Color" value={settings[`page_${selectedPage}_body_color`] || "#161816"} onChange={(v) => handleSettingChange(`page_${selectedPage}_body_color`, v)} />
          <ColorPicker label="Muted/Secondary Text Color" value={settings[`page_${selectedPage}_muted_color`] || "#6B7169"} onChange={(v) => handleSettingChange(`page_${selectedPage}_muted_color`, v)} />
          <ColorPicker label="Link/Accent Color" value={settings[`page_${selectedPage}_link_color`] || "#0A6B34"} onChange={(v) => handleSettingChange(`page_${selectedPage}_link_color`, v)} />

          <h3 style={{ ...S.sectionTitle, marginTop: 24 }}>🔤 Font Sizes</h3>
          <Slider label="Base Text Size (Body)" value={settings[`page_${selectedPage}_base_size`] || "14"} onChange={(v) => handleSettingChange(`page_${selectedPage}_base_size`, v)} min={12} max={20} unit="px" />
          <Slider label="Heading Text Size" value={settings[`page_${selectedPage}_heading_size`] || "26"} onChange={(v) => handleSettingChange(`page_${selectedPage}_heading_size`, v)} min={18} max={40} unit="px" />

          <h3 style={{ ...S.sectionTitle, marginTop: 32 }}>📦 Box / Card Theme</h3>
          <ColorPicker label="Box Background Color" value={settings[`page_${selectedPage}_card_bg`] || "#ffffff"} onChange={(v) => handleSettingChange(`page_${selectedPage}_card_bg`, v)} />
          <ColorPicker label="Box Border Color" value={settings[`page_${selectedPage}_card_border`] || "#EAE7DF"} onChange={(v) => handleSettingChange(`page_${selectedPage}_card_border`, v)} />
          <Slider label="Box Border Width" value={settings[`page_${selectedPage}_card_border_width`] || "1"} onChange={(v) => handleSettingChange(`page_${selectedPage}_card_border_width`, v)} min={0} max={4} step={1} unit="px" />
          <Slider label="Box Corner Radius" value={settings[`page_${selectedPage}_card_radius`] || "14"} onChange={(v) => handleSettingChange(`page_${selectedPage}_card_radius`, v)} min={0} max={28} step={2} unit="px" />
          <Slider label="Box Inner Padding" value={settings[`page_${selectedPage}_card_padding`] || "20"} onChange={(v) => handleSettingChange(`page_${selectedPage}_card_padding`, v)} min={8} max={40} step={2} unit="px" />
          <Slider label="Box Shadow Strength" value={settings[`page_${selectedPage}_card_shadow`] || "40"} onChange={(v) => handleSettingChange(`page_${selectedPage}_card_shadow`, v)} min={0} max={100} step={5} />
          <p style={{ fontSize: 11, color: "#888", marginTop: -8, marginBottom: 16 }}>0 = no shadow · 100 = strong shadow</p>

          <h3 style={{ ...S.sectionTitle, marginTop: 32 }}>📋 Label & Value Typography</h3>
          <p style={S.sectionDesc}>Customize text styles for labels (left side) and values (right side)</p>

          <h4 style={{ color: "#0A6B34", fontSize: 13, fontWeight: 700, marginTop: 16, marginBottom: 8 }}>Left Side — Label</h4>
          <ColorPicker label="Label Text Color" value={settings[`page_${selectedPage}_label_color`] || "#6B7169"} onChange={(v) => handleSettingChange(`page_${selectedPage}_label_color`, v)} />
          <Slider label="Label Font Size" value={settings[`page_${selectedPage}_label_size`] || "12"} onChange={(v) => handleSettingChange(`page_${selectedPage}_label_size`, v)} min={10} max={20} step={1} unit="px" />
          <label style={S.label}>Label Font Weight</label>
          <select value={settings[`page_${selectedPage}_label_weight`] || "500"} onChange={(e) => handleSettingChange(`page_${selectedPage}_label_weight`, e.target.value)} style={{ ...S.input, marginBottom: 16, cursor: "pointer" }}>
            <option value="400">Normal (400)</option>
            <option value="500">Medium (500)</option>
            <option value="600">Semi-Bold (600)</option>
            <option value="700">Bold (700)</option>
            <option value="800">Extra-Bold (800)</option>
          </select>

          <h4 style={{ color: "#0A6B34", fontSize: 13, fontWeight: 700, marginTop: 16, marginBottom: 8 }}>Right Side — Value</h4>
          <ColorPicker label="Value Text Color" value={settings[`page_${selectedPage}_value_color`] || "#161816"} onChange={(v) => handleSettingChange(`page_${selectedPage}_value_color`, v)} />
          <Slider label="Value Font Size" value={settings[`page_${selectedPage}_value_size`] || "12"} onChange={(v) => handleSettingChange(`page_${selectedPage}_value_size`, v)} min={10} max={20} step={1} unit="px" />
          <label style={S.label}>Value Font Weight</label>
          <select value={settings[`page_${selectedPage}_value_weight`] || "600"} onChange={(e) => handleSettingChange(`page_${selectedPage}_value_weight`, e.target.value)} style={{ ...S.input, marginBottom: 16, cursor: "pointer" }}>
            <option value="400">Normal (400)</option>
            <option value="500">Medium (500)</option>
            <option value="600">Semi-Bold (600)</option>
            <option value="700">Bold (700)</option>
            <option value="800">Extra-Bold (800)</option>
          </select>

          {/* 🛡️ NEW: GLASSMORPHISM EFFECT SETTINGS */}
          <h3 style={{ ...S.sectionTitle, marginTop: 32, color: "#16a34a" }}>✨ Glassmorphism Effect</h3>
          <p style={{ fontSize: "12px", color: "#666", marginBottom: "16px", lineHeight: 1.5 }}>
            Apply a transparent, blurry glass effect to cards on this page. It will automatically use the "Box Background Color" chosen above for the tint.
          </p>
          <div style={S.toggleRow}>
            <div>
              <div style={S.toggleLabel}>Enable Glass Effect</div>
              <div style={S.toggleHint}>Makes cards transparent and blurry</div>
            </div>
            <ToggleSwitch 
              value={settings[`page_${selectedPage}_glass_enabled`] === "true"} 
              onChange={(v) => handleSettingChange(`page_${selectedPage}_glass_enabled`, v ? "true" : "false")} 
              color="#16a34a" 
            />
          </div>
          <Slider 
            label="Glass Blur Amount" 
            value={settings[`page_${selectedPage}_glass_blur`] || "15"} 
            onChange={(v) => handleSettingChange(`page_${selectedPage}_glass_blur`, v)} 
            min={0} max={30} step={1} unit="px" 
          />
          <Slider 
            label="Glass Opacity (Transparency)" 
            value={settings[`page_${selectedPage}_glass_opacity`] || "50"} 
            onChange={(v) => handleSettingChange(`page_${selectedPage}_glass_opacity`, v)} 
            min={10} max={90} step={5} unit="%" 
          />

          <div style={{ marginTop: 28 }}>
            <button onClick={handleSave} disabled={saving} style={{ ...S.primaryBtn, background: "var(--vg-brand)", opacity: saving ? 0.6 : 1 }}>
              {saving ? "Saving..." : "💾 Save Page Theme"}
            </button>
          </div>
        </div>
      )}

      {/* ==================== PROFILE CARDS ==================== */}
      {tab === "cards" && (
        <div style={S.card}>
          {saved && <div style={S.savedBanner}>✅ Profile card design saved!</div>}
          <div style={S.notice}>
            💡 <strong>Tip:</strong> These settings apply to <strong>ALL</strong> profile cards site-wide.
          </div>

          <h3 style={S.sectionTitle}>📦 Card Box</h3>
          <ColorPicker label="Card Background" value={settings.card_bg || "#ffffff"} onChange={(v) => handleSettingChange("card_bg", v)} />
          <ColorPicker label="Card Border Color" value={settings.card_border_color || "#EAE7DF"} onChange={(v) => handleSettingChange("card_border_color", v)} />
          <Slider label="Card Border Width" value={settings.card_border_width || "1"} onChange={(v) => handleSettingChange("card_border_width", v)} min={0} max={4} step={1} unit="px" />
          <Slider label="Card Corner Radius" value={settings.card_radius || "12"} onChange={(v) => handleSettingChange("card_radius", v)} min={0} max={28} step={2} unit="px" />
          <Slider label="Card Shadow Strength" value={settings.card_shadow || "40"} onChange={(v) => handleSettingChange("card_shadow", v)} min={0} max={100} step={5} />

          <h3 style={{ ...S.sectionTitle, marginTop: 24 }}>📷 Photo</h3>
          <label style={S.label}>Photo Aspect Ratio</label>
          <select value={settings.card_photo_ratio || "2/3"} onChange={(e) => handleSettingChange("card_photo_ratio", e.target.value)} style={{ ...S.input, marginBottom: 16, cursor: "pointer" }}>
            <option value="2/3">Tall Portrait (2:3)</option>
            <option value="3/4">Portrait (3:4)</option>
            <option value="4/5">Portrait (4:5)</option>
            <option value="1/1">Square (1:1)</option>
            <option value="16/9">Landscape (16:9)</option>
          </select>
          <Slider label="Blur Intensity (private photos)" value={settings.card_photo_blur || "20"} onChange={(v) => handleSettingChange("card_photo_blur", v)} min={5} max={40} step={1} unit="px" />

          <h3 style={{ ...S.sectionTitle, marginTop: 24 }}>📝 Text</h3>
          <ColorPicker label="Name Text Color" value={settings.card_name_color || "#ffffff"} onChange={(v) => handleSettingChange("card_name_color", v)} />
          <Slider label="Name Font Size" value={settings.card_name_size || "17"} onChange={(v) => handleSettingChange("card_name_size", v)} min={11} max={22} step={0.5} unit="px" />
          <ColorPicker label="Body Text Color" value={settings.card_body_color || "rgba(255,255,255,0.92)"} onChange={(v) => handleSettingChange("card_body_color", v)} />
          <ColorPicker label="Muted Text Color" value={settings.card_muted_color || "rgba(255,255,255,0.75)"} onChange={(v) => handleSettingChange("card_muted_color", v)} />

          <h3 style={{ ...S.sectionTitle, marginTop: 32 }}>🖼️ No Photo Card Design</h3>
          <ColorPicker label="No-Photo Background Color" value={settings.card_no_photo_bg || "#E8F5EE"} onChange={(v) => handleSettingChange("card_no_photo_bg", v)} />
          <ColorPicker label="No-Photo Name Color" value={settings.card_no_photo_name_color || "#0A6B34"} onChange={(v) => handleSettingChange("card_no_photo_name_color", v)} />
          <ColorPicker label="No-Photo Body Text Color" value={settings.card_no_photo_body_color || "#5c3030"} onChange={(v) => handleSettingChange("card_no_photo_body_color", v)} />
          <Slider label="Gender Icon Opacity" value={settings.card_no_photo_icon_opacity || "16"} onChange={(v) => handleSettingChange("card_no_photo_icon_opacity", v)} min={0} max={50} step={1} unit="%" />

          <h3 style={{ ...S.sectionTitle, marginTop: 24 }}>👁️ Show / Hide Details on Photo</h3>
          <div style={S.toggleRow}>
            <div><div style={S.toggleLabel}>📍 Location</div></div>
            <ToggleSwitch value={settings.card_show_location !== "false"} onChange={(v) => handleSettingChange("card_show_location", v ? "true" : "false")} color="#0A6B34" />
          </div>
          <div style={S.toggleRow}>
            <div><div style={S.toggleLabel}>🎓 Education</div></div>
            <ToggleSwitch value={settings.card_show_education !== "false"} onChange={(v) => handleSettingChange("card_show_education", v ? "true" : "false")} color="#0A6B34" />
          </div>
          <div style={S.toggleRow}>
            <div><div style={S.toggleLabel}>💼 Occupation</div></div>
            <ToggleSwitch value={settings.card_show_occupation !== "false"} onChange={(v) => handleSettingChange("card_show_occupation", v ? "true" : "false")} color="#0A6B34" />
          </div>
          <div style={S.toggleRow}>
            <div><div style={S.toggleLabel}>📏 Height</div></div>
            <ToggleSwitch value={settings.card_show_height !== "false"} onChange={(v) => handleSettingChange("card_show_height", v ? "true" : "false")} color="#0A6B34" />
          </div>
          <div style={S.toggleRow}>
            <div><div style={S.toggleLabel}>🏷️ Community</div></div>
            <ToggleSwitch value={settings.card_show_community !== "false"} onChange={(v) => handleSettingChange("card_show_community", v ? "true" : "false")} color="#0A6B34" />
          </div>
          <div style={S.toggleRow}>
            <div><div style={S.toggleLabel}>🗣️ Mother Tongue</div></div>
            <ToggleSwitch value={settings.card_show_mother_tongue !== "false"} onChange={(v) => handleSettingChange("card_show_mother_tongue", v ? "true" : "false")} color="#0A6B34" />
          </div>
          <div style={S.toggleRow}>
            <div><div style={S.toggleLabel}>🔒 Contact Status</div></div>
            <ToggleSwitch value={settings.card_show_contact !== "false"} onChange={(v) => handleSettingChange("card_show_contact", v ? "true" : "false")} color="#0A6B34" />
          </div>

          <h3 style={{ ...S.sectionTitle, marginTop: 24 }}>🏷️ Chips</h3>
          <ColorPicker label="Chip Background" value={settings.card_chip_bg || "#E8F5EE"} onChange={(v) => handleSettingChange("card_chip_bg", v)} />
          <ColorPicker label="Chip Text Color" value={settings.card_chip_text || "#0A6B34"} onChange={(v) => handleSettingChange("card_chip_text", v)} />

          <h3 style={{ ...S.sectionTitle, marginTop: 24 }}>🎴 Buttons</h3>
          <ColorPicker label="View Button Background" value={settings.card_button_bg || "#0A6B34"} onChange={(v) => handleSettingChange("card_button_bg", v)} />
          <ColorPicker label="View Button Hover Color" value={settings.card_button_bg_hover || "#05451F"} onChange={(v) => handleSettingChange("card_button_bg_hover", v)} />
          <ColorPicker label="View Button Text Color" value={settings.card_button_text || "#ffffff"} onChange={(v) => handleSettingChange("card_button_text", v)} />
          <ColorPicker label="Protected/Blur Button Background" value={settings.card_protected_bg || "#6B7169"} onChange={(v) => handleSettingChange("card_protected_bg", v)} />

          <div style={{ marginTop: 28 }}>
            <button onClick={handleSave} disabled={saving} style={{ ...S.primaryBtn, background: "var(--vg-brand)", opacity: saving ? 0.6 : 1 }}>
              {saving ? "Saving..." : "💾 Save Profile Card Design"}
            </button>
          </div>
        </div>
      )}

      {/* ==================== PRIVACY ==================== */}
      {tab === "privacy" && (
        <div style={S.card}>
          {saved && <div style={S.savedBanner}>✅ Privacy controls saved!</div>}
          <div style={S.notice}>💡 Toggle OFF a feature to hide it from all users.</div>

          <h3 style={S.sectionTitle}>🔒 Privacy Feature Controls</h3>
          {PRIVACY_TOGGLES.map((t) => (
            <div key={t.key} style={S.toggleRow}>
              <div>
                <div style={S.toggleLabel}>{t.label}</div>
                <div style={S.toggleHint}>{t.hint}</div>
              </div>
              <ToggleSwitch value={settings[t.key] !== "false"} onChange={(v) => handleSettingChange(t.key, v ? "true" : "false")} color="#0891b2" />
            </div>
          ))}

          <div style={{ marginTop: 28 }}>
            <button onClick={handleSave} disabled={saving} style={{ ...S.primaryBtn, opacity: saving ? 0.6 : 1 }}>
              {saving ? "Saving..." : "💾 Save Privacy Controls"}
            </button>
          </div>
        </div>
      )}

      {/* ==================== HOMEPAGE ==================== */}
      {tab === "home" && (
        <div style={S.card}>
          {saved && <div style={S.savedBanner}>✅ Homepage updated!</div>}
          <div style={S.notice}>💡 Changes appear after clicking Save.</div>

          <h3 style={S.sectionTitle}>🔔 Floating Notice (Offer / Event / Message)</h3>
          <div style={S.toggleRow}>
            <div><div style={S.toggleLabel}>Show Floating Notice</div><div style={S.toggleHint}>Home page-la oru floating card varum</div></div>
            <ToggleSwitch value={settings.home_float_enabled === "true"} onChange={(v) => handleSettingChange("home_float_enabled", v ? "true" : "false")} color="#0A6B34" />
          </div>
          <label style={{ display: "block", fontSize: 13, fontWeight: 600, margin: "10px 0 4px" }}>Type</label>
          <select value={settings.home_float_type || "message"} onChange={(e) => handleSettingChange("home_float_type", e.target.value)} style={S.input}>
            <option value="offer">🎁 Offer</option>
            <option value="event">📅 Event</option>
            <option value="message">📢 Message</option>
          </select>
          <label style={{ display: "block", fontSize: 13, fontWeight: 600, margin: "10px 0 4px" }}>Position</label>
          <select value={settings.home_float_pos || "right"} onChange={(e) => handleSettingChange("home_float_pos", e.target.value)} style={S.input}>
            <option value="right">Right</option>
            <option value="left">Left</option>
          </select>
          <Field label="Title" value={settings.home_float_title} onChange={(v) => handleSettingChange("home_float_title", v)} placeholder="Diwali Offer – 50% off Premium" />
          <Field label="Message" value={settings.home_float_text} onChange={(v) => handleSettingChange("home_float_text", v)} placeholder="Limited time offer" textarea />
          <label style={{ display: "block", fontSize: 13, fontWeight: 600, margin: "10px 0 4px" }}>Image (optional)</label>
          {settings.home_float_image && (
            <img src={settings.home_float_image} alt="" style={{ width: "100%", maxWidth: 280, borderRadius: 10, display: "block", marginBottom: 8 }} />
          )}
          <button type="button" onClick={() => floatFileRef.current?.click()} disabled={uploading} style={{ ...S.uploadBtn, opacity: uploading ? 0.6 : 1 }}>
            {uploading ? "Uploading..." : settings.home_float_image ? "🖼️ Change Image" : "🖼️ Upload Image"}
          </button>
          {settings.home_float_image && (
            <button type="button" onClick={() => handleSettingChange("home_float_image", "")} style={{ ...S.uploadBtn, marginLeft: 8 }}>🗑️ Remove</button>
          )}
          <input ref={floatFileRef} type="file" accept="image/*" onChange={handleFloatUpload} style={{ display: "none" }} />
          <Field label="Button Text (optional)" value={settings.home_float_btn} onChange={(v) => handleSettingChange("home_float_btn", v)} placeholder="Upgrade now" />
          <Field label="Button Link (optional)" value={settings.home_float_link} onChange={(v) => handleSettingChange("home_float_link", v)} placeholder="/subscription  or  https://..." />
          <Field label="Start Date (optional)" type="date" value={settings.home_float_start} onChange={(v) => handleSettingChange("home_float_start", v)} />
          <Field label="End / Event Date (optional)" type="date" value={settings.home_float_end} onChange={(v) => handleSettingChange("home_float_end", v)} />
          <div style={S.notice}>💡 End date mudinja pinnadi notice thaanaaga maraindhidum. Visitor ✕ click pannina andha notice avarukku marubadiyum varadhu. Text maathina marubadi varum.</div>

          <h3 style={S.sectionTitle}>🎬 Hero Text</h3>
          <Field label="Eyebrow Text" value={settings.home_eyebrow} onChange={(v) => handleSettingChange("home_eyebrow", v)} placeholder="TRADITION · TRUST · TOGETHER FOREVER" />
          <Field label="Main Title" value={settings.home_title} onChange={(v) => handleSettingChange("home_title", v)} placeholder="Find Your Perfect Life Partner" />
          <Field label="Tamil Subtitle" value={settings.home_tamil_subtitle} onChange={(v) => handleSettingChange("home_tamil_subtitle", v)} />
          <Field label="Subtitle Paragraph" value={settings.home_subtitle} onChange={(v) => handleSettingChange("home_subtitle", v)} textarea />

          <Field label="Cities shown on Home (comma separated)" value={settings.home_cities} onChange={(v) => handleSettingChange("home_cities", v)} placeholder="Chennai, Coimbatore, Madurai, Salem" />

          <h3 style={{ ...S.sectionTitle, marginTop: 32 }}>🖼️ Hero Image</h3>
          {settings.home_hero_image && (
            <div style={S.previewBox}>
              <img src={settings.home_hero_image} alt="" style={S.previewImg} onError={(e) => { e.target.style.display = "none"; }} />
            </div>
          )}
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 12 }}>
            <button type="button" onClick={() => heroFileRef.current?.click()} disabled={uploading} style={{ ...S.uploadBtn, opacity: uploading ? 0.6 : 1 }}>
              {uploading ? "⏳ Uploading..." : "📷 Upload from Phone"}
            </button>
            {settings.home_hero_image && (
              <button type="button" onClick={() => handleSettingChange("home_hero_image", "")} style={S.removeBtn}>🗑️ Remove Image</button>
            )}
          </div>
          <input ref={heroFileRef} type="file" accept="image/*" onChange={handleHeroUpload} style={{ display: "none" }} />

          <h3 style={{ ...S.sectionTitle, marginTop: 32 }}>👁️ Hero — Show / Hide</h3>
          {[["home_show_eyebrow", "Show Eyebrow Text"], ["home_show_tamil", "Show Tamil Subtitle"], ["home_show_subtitle", "Show Subtitle Paragraph"], ["home_show_search", "Show Search Box"]].map(([k, l]) => (
            <div style={S.toggleRow} key={k}>
              <div><div style={S.toggleLabel}>{l}</div></div>
              <ToggleSwitch value={settings[k] !== "false"} onChange={(v) => handleSettingChange(k, v ? "true" : "false")} color="#0A6B34" />
            </div>
          ))}

          <h3 style={{ ...S.sectionTitle, marginTop: 32 }}>🧩 Page Sections — Order &amp; Show / Hide</h3>
          <p style={S.sectionDesc}>▲ ▼ moves a section up or down on the Home page. The switch shows or hides it. Press Save.</p>
          {(() => {
            const ids = orderedSectionIds(settings);
            const move = (id, d) => {
              const arr = ids.slice();
              const i = arr.indexOf(id);
              const j = i + d;
              if (i < 0 || j < 0 || j >= arr.length) return;
              [arr[i], arr[j]] = [arr[j], arr[i]];
              handleSettingChange("home_order", arr.join(","));
            };
            const arrowBtn = { width: 34, height: 34, borderRadius: 8, border: "1px solid #d1d5db", background: "#fff", cursor: "pointer", fontSize: 14, fontWeight: 700 };
            return ids.map((id, idx) => {
              const sec = HOME_SECTIONS.find((x) => x.id === id);
              if (!sec) return null;
              return (
                <div style={{ ...S.toggleRow, gap: 8 }} key={id}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={S.toggleLabel}>{sec.label}</div>
                    {sec.hint ? <div style={S.toggleHint}>{sec.hint}</div> : null}
                  </div>
                  <button type="button" style={{ ...arrowBtn, opacity: idx === 0 ? 0.35 : 1 }} onClick={() => move(id, -1)} aria-label="Move up">▲</button>
                  <button type="button" style={{ ...arrowBtn, opacity: idx === ids.length - 1 ? 0.35 : 1 }} onClick={() => move(id, 1)} aria-label="Move down">▼</button>
                  <ToggleSwitch value={isSectionOn(settings, id)} onChange={(v) => handleSettingChange(showKey(id), v ? "true" : "false")} color="#0A6B34" />
                </div>
              );
            });
          })()}
          <div style={S.toggleRow}>
            <div style={{ flex: 1 }}><div style={S.toggleLabel}>Footer card (bottom of Home)</div></div>
            <ToggleSwitch value={isSectionOn(settings, "footer")} onChange={(v) => handleSettingChange(showKey("footer"), v ? "true" : "false")} color="#0A6B34" />
          </div>

          <h3 style={{ ...S.sectionTitle, marginTop: 32 }}>🎨 Home Theme — Colours</h3>
          <p style={S.sectionDesc}>Nothing is changed until you pick a value. "Reset" below brings back the original design.</p>
          {HOME_THEME_COLORS.map(([k, label, def]) => (
            <ColorPicker key={k} label={label} value={settings[`home_t_${k}`] || def} onChange={(v) => handleSettingChange(`home_t_${k}`, v)} />
          ))}

          <h3 style={{ ...S.sectionTitle, marginTop: 32 }}>🔤 Hero Text — Sizes</h3>
          {HOME_THEME_SIZES.map(([k, label, def, min, max]) => (
            <Slider key={k} label={label} value={settings[`home_t_${k}`] || def} onChange={(v) => handleSettingChange(`home_t_${k}`, v)} min={min} max={max} step={1} />
          ))}

          <h3 style={{ ...S.sectionTitle, marginTop: 32 }}>📐 Layout, Boxes &amp; Alignment</h3>
          <Slider label="Hero Height" value={settings.home_t_hero_h || "330"} onChange={(v) => handleSettingChange("home_t_hero_h", v)} min={200} max={700} step={10} />
          <Slider label="Hero Dark Overlay (text readability)" value={settings.home_t_overlay || "100"} onChange={(v) => handleSettingChange("home_t_overlay", v)} min={0} max={100} step={5} unit="%" />
          <Slider label="Hero Text Max Width" value={settings.home_t_content_w || "560"} onChange={(v) => handleSettingChange("home_t_content_w", v)} min={280} max={1100} step={10} />
          <label style={{ display: "block", fontSize: 13, fontWeight: 600, margin: "10px 0 4px" }}>Hero Text Alignment</label>
          <select value={settings.home_t_align || "left"} onChange={(e) => handleSettingChange("home_t_align", e.target.value)} style={S.input}>
            <option value="left">⬅️ Left</option>
            <option value="center">⬆️ Center</option>
            <option value="right">➡️ Right</option>
          </select>
          <label style={{ display: "block", fontSize: 13, fontWeight: 600, margin: "10px 0 4px" }}>Hero Text Vertical Position</label>
          <select value={settings.home_t_valign || "bottom"} onChange={(e) => handleSettingChange("home_t_valign", e.target.value)} style={S.input}>
            <option value="top">Top</option>
            <option value="middle">Middle</option>
            <option value="bottom">Bottom</option>
          </select>
          <label style={{ display: "block", fontSize: 13, fontWeight: 600, margin: "10px 0 4px" }}>Section Title Alignment</label>
          <select value={settings.home_t_title_align || "left"} onChange={(e) => handleSettingChange("home_t_title_align", e.target.value)} style={S.input}>
            <option value="left">Left (See All on the right)</option>
            <option value="center">Center</option>
          </select>
          <Slider label="Box Corner Roundness" value={settings.home_t_radius || "24"} onChange={(v) => handleSettingChange("home_t_radius", v)} min={0} max={40} step={1} />
          <Slider label="Gap Between Sections" value={settings.home_t_gap || "22"} onChange={(v) => handleSettingChange("home_t_gap", v)} min={0} max={60} step={2} />
          <Slider label="Page Content Max Width" value={settings.home_t_max_w || "1068"} onChange={(v) => handleSettingChange("home_t_max_w", v)} min={600} max={1400} step={20} />
          <label style={{ display: "block", fontSize: 13, fontWeight: 600, margin: "10px 0 4px" }}>Box Shadows</label>
          <select value={settings.home_t_shadow || "on"} onChange={(e) => handleSettingChange("home_t_shadow", e.target.value)} style={S.input}>
            <option value="on">On</option>
            <option value="off">Off (flat)</option>
          </select>

          <h3 style={{ ...S.sectionTitle, marginTop: 32 }}>🤖 AI Matchmaker</h3>
          <div style={S.toggleRow}>
            <div><div style={S.toggleLabel}>Show AI chat button to members</div><div style={S.toggleHint}>Needs ANTHROPIC_API_KEY on the server. Each member can also switch it off in their own settings.</div></div>
            <ToggleSwitch value={settings.home_ai_chat !== "false"} onChange={(v) => handleSettingChange("home_ai_chat", v ? "true" : "false")} color="#0A6B34" />
          </div>

          <h3 style={{ ...S.sectionTitle, marginTop: 32 }}>📊 Stats Bar</h3>
          <div style={S.toggleRow}>
            <div><div style={S.toggleLabel}>Show Stats Bar</div><div style={S.toggleHint}>Bar shows only when it has numbers (below)</div></div>
            <ToggleSwitch value={settings.home_show_stats !== "false"} onChange={(v) => handleSettingChange("home_show_stats", v ? "true" : "false")} color="#0A6B34" />
          </div>
          <div style={S.toggleRow}>
            <div><div style={S.toggleLabel}>Use Live Data</div><div style={S.toggleHint}>ON = real member / verified / success-story counts from the database</div></div>
            <ToggleSwitch value={settings.home_stats_live === "true"} onChange={(v) => handleSettingChange("home_stats_live", v ? "true" : "false")} color="#B8862B" />
          </div>
          <p style={S.sectionDesc}>Your own numbers (used when Live Data is OFF). Leave a row empty to skip it. Only enter numbers that are true.</p>
          {[1, 2, 3, 4].map((i) => (
            <div key={i} style={{ display: "flex", gap: 10 }}>
              <div style={{ flex: 1 }}><Field label={`Number ${i}`} value={settings[`home_stat${i}_v`]} onChange={(v) => handleSettingChange(`home_stat${i}_v`, v)} placeholder="e.g. 1,200+" /></div>
              <div style={{ flex: 1 }}><Field label={`Label ${i}`} value={settings[`home_stat${i}_l`]} onChange={(v) => handleSettingChange(`home_stat${i}_l`, v)} placeholder="e.g. Members" /></div>
            </div>
          ))}

          <h3 style={{ ...S.sectionTitle, marginTop: 32 }}>📝 Extra Content</h3>
          <Field label="Live Ticker lines (one per line — leave empty to use real success stories)" value={settings.home_ticker} onChange={(v) => handleSettingChange("home_ticker", v)} placeholder={"🎉 Diwali offer – 50% off Premium\n💍 New success story added"} textarea />
          <p style={S.sectionDesc}>Today's Muhurtham: type the details below, then switch "Today's Muhurtham" ON in Page Sections. It stays hidden while empty.</p>
          <Field label="Nakshatra (நட்சத்திரம்)" value={settings.home_mh_star} onChange={(v) => handleSettingChange("home_mh_star", v)} placeholder="ரோகிணி" />
          <Field label="Good time (நல்ல நேரம்)" value={settings.home_mh_time} onChange={(v) => handleSettingChange("home_mh_time", v)} placeholder="9:30 AM – 10:30 AM" />
          <Field label="Direction day (திசை நாள்)" value={settings.home_mh_dir} onChange={(v) => handleSettingChange("home_mh_dir", v)} placeholder="தென்" />
          <Field label="City tile photos (optional, one per line: City=https://image-link)" value={settings.home_city_photos} onChange={(v) => handleSettingChange("home_city_photos", v)} placeholder={"Chennai=https://.../chennai.jpg"} textarea />
          <Field label="Community tile photos (optional, one per line: community-slug=https://image-link)" value={settings.home_community_photos} onChange={(v) => handleSettingChange("home_community_photos", v)} placeholder={"vanniyar=https://.../vanniyar.jpg"} textarea />
          <Field label="WhatsApp number for Footer support (digits with country code)" value={settings.home_whatsapp} onChange={(v) => handleSettingChange("home_whatsapp", v)} placeholder="919876543210" />
          <Field label="Instagram link (https://…)" value={settings.home_social_instagram} onChange={(v) => handleSettingChange("home_social_instagram", v)} />
          <Field label="YouTube link (https://…)" value={settings.home_social_youtube} onChange={(v) => handleSettingChange("home_social_youtube", v)} />
          <Field label="Facebook link (https://…)" value={settings.home_social_facebook} onChange={(v) => handleSettingChange("home_social_facebook", v)} />

          <div style={{ marginTop: 24 }}>
            <button type="button" onClick={() => { THEME_KEYS.forEach((k) => handleSettingChange(k, "")); toast.success("Theme reset — press Save"); }} style={S.removeBtn}>♻️ Reset Home Theme to Original Design</button>
          </div>

          <div style={{ marginTop: 28, display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button onClick={handleSave} disabled={saving} style={{ ...S.primaryBtn, background: "var(--vg-brand)", opacity: saving ? 0.6 : 1 }}>
              {saving ? "Saving..." : "💾 Save Homepage Changes"}
            </button>
            <button onClick={() => window.open("/", "_blank", "noopener,noreferrer")} style={S.previewSiteBtn}>👁️ Preview</button>
          </div>
        </div>
      )}

      {/* ==================== AUDIT LOG ==================== */}
      {tab === "logs" && (
        <div style={S.card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 16 }}>
            <h3 style={{ margin: 0, color: "#0A6B34" }}>Recent Activity ({filteredLogs.length})</h3>
            {logs.length > 0 && <button onClick={handleClearLogs} style={S.dangerBtn}>🗑️ Clear All Logs</button>}
          </div>

          {logs.length > 0 && (
            <div style={S.subTabs}>
              {uniqueActions.map((a) => (
                <button key={a} onClick={() => setLogFilter(a)} style={{ ...S.subTabBtn, background: logFilter === a ? "#05451F" : "#f3f4f6", color: logFilter === a ? "white" : "#374151" }}>
                  {a === "all" ? `📋 All (${logs.length})` : `${actionIcons[a] || "•"} ${a} (${logs.filter(l => l.action === a).length})`}
                </button>
              ))}
            </div>
          )}

          {filteredLogs.length === 0 ? (
            <div style={{ textAlign: "center", padding: 60 }}>
              <div style={{ fontSize: 60, marginBottom: 12 }}>📝</div>
              <p style={{ color: "#666", fontSize: 17 }}>No activity yet.</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {filteredLogs.map((log) => (
                <div key={log.id} style={S.logItem}>
                  <div style={S.logIcon}>{actionIcons[log.action] || "•"}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 4 }}>
                      <span style={S.logAction}>{log.action.replace(/_/g, " ")}</span>
                      <span style={S.logTime}>{new Date(log.created_at).toLocaleString("en-IN")}</span>
                    </div>
                    {log.target_name && <div style={S.logTarget}><strong>{log.target_name}</strong></div>}
                    {log.details && <div style={S.logDetails}>"{log.details}"</div>}
                    {log.admin_email && <div style={S.logAdmin}>by {log.admin_email}</div>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const HOME_THEME_COLORS = [
  ["bg", "Page Background", "#FAF8F5"],
  ["card", "Box / Card Background", "#FFFFFF"],
  ["ink", "Main Text", "#1A1D1A"],
  ["muted", "Soft Text", "#6E756F"],
  ["line", "Box Borders", "#ECEAE4"],
  ["title", "Section Title Text", "#1A1D1A"],
  ["brand", "Brand / Button Colour", "#0B7A3B"],
  ["brand_dark", "Brand Dark (gradients, headings in boxes)", "#064E24"],
  ["gold", "Gold Accent", "#C89B3C"],
  ["search_btn", "Search Button", "#0B7A3B"],
  ["ticker", "Live Ticker Bar", "#6B1D3F"],
  ["dock", "Bottom Tab Bar (phone)", "#141916"],
  ["c_eyebrow", "Hero — Eyebrow Text", "#F3D37A"],
  ["c_title", "Hero — Main Title", "#FFFFFF"],
  ["c_tamil", "Hero — Tamil Subtitle", "#FDE68A"],
  ["c_sub", "Hero — Subtitle Paragraph", "#E5E7EB"],
  ["stat_num", "Stats — Numbers", "#0B7A3B"],
  ["stat_label", "Stats — Labels", "#6E756F"],
];

const HOME_THEME_SIZES = [
  ["s_eyebrow", "Eyebrow Size", "11", 8, 24],
  ["s_title", "Main Title Size (phone; desktop is larger)", "28", 18, 80],
  ["s_tamil", "Tamil Subtitle Size", "13", 10, 40],
  ["s_sub", "Subtitle Paragraph Size", "13", 10, 30],
];

function Field({ label, value, onChange, placeholder, type = "text", textarea = false }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={S.label}>{label}</label>
      {textarea ? (
        <textarea value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={3} style={{ ...S.input, resize: "vertical", fontFamily: "inherit" }} />
      ) : (
        <input type={type} value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} style={S.input} />
      )}
    </div>
  );
}

function Slider({ label, value, onChange, min = 0, max = 100, step = 1, unit = "px" }) {
  const numValue = parseFloat(value) || 0;
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={S.label}>{label} — <span style={{ color: "#0A6B34" }}>{numValue}{unit}</span></label>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <input type="range" min={min} max={max} step={step} value={numValue} onChange={(e) => onChange(e.target.value)} style={{ flex: 1, accentColor: "#0A6B34" }} />
        <input type="number" min={min} max={max} step={step} value={numValue} onChange={(e) => onChange(e.target.value)} style={{ ...S.input, width: 80, marginBottom: 0 }} />
      </div>
    </div>
  );
}

function ToggleSwitch({ value, onChange, color = "#1e3a8a" }) {
  return (
    <div onClick={() => onChange(!value)} style={{ width: 50, height: 28, borderRadius: 14, background: value ? color : "#d1d5db", position: "relative", cursor: "pointer", transition: "background 0.2s", flexShrink: 0 }}>
      <div style={{ width: 22, height: 22, borderRadius: "50%", background: "white", position: "absolute", top: 3, left: value ? 25 : 3, transition: "left 0.2s", boxShadow: "0 1px 3px rgba(0,0,0,0.2)" }} />
    </div>
  );
}

function ColorPicker({ label, value, onChange }) {
  const [showPalette, setShowPalette] = useState(false);
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={S.label}>{label}</label>
      <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
        <div onClick={() => setShowPalette(!showPalette)} style={{ width: 46, height: 46, borderRadius: 10, background: value, border: "2px solid #EAE7DF", cursor: "pointer", boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }} />
        <input type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder="#0A6B34" style={{ ...S.input, flex: 1, minWidth: 140, fontFamily: "monospace", marginBottom: 0 }} />
      </div>
      {showPalette && (
        <div style={S.palette}>
          {COLOR_PRESETS.map((c) => (
            <button key={c} type="button" onClick={() => { onChange(c); setShowPalette(false); }} style={{ width: 32, height: 32, borderRadius: 8, background: c, border: c === value ? "3px solid #0A6B34" : "2px solid #EAE7DF", cursor: "pointer" }} title={c} />
          ))}
        </div>
      )}
    </div>
  );
}

const S = {
  page: { maxWidth: 900, margin: "0 auto", padding: "24px 16px" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 20 },
  h1: { color: "#0A6B34", fontSize: 26, margin: "0 0 4px 0" },
  sub: { color: "#666", fontSize: 14, margin: 0 },
  backBtn: { background: "#e5e7eb", color: "#0A6B34", padding: "10px 18px", borderRadius: 8, textDecoration: "none", fontWeight: "bold", fontSize: 14 },
  tabs: { display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" },
  tabBtn: { border: "none", padding: "12px 20px", fontSize: 14, fontWeight: 700, cursor: "pointer", borderRadius: 8 },
  card: { background: "white", borderRadius: 12, padding: 24, boxShadow: "0 2px 12px rgba(0,0,0,0.06)", border: "1px solid #EAE7DF" },
  sectionTitle: { margin: "0 0 14px 0", color: "#0A6B34", fontSize: 15, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 },
  sectionDesc: { margin: "-8px 0 16px 0", color: "#888", fontSize: 12 },
  label: { display: "block", fontSize: 12, fontWeight: 700, color: "#555", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.3 },
  input: { width: "100%", padding: "11px 14px", borderRadius: 8, border: "1px solid #d1d5db", fontSize: 14, fontFamily: "inherit", boxSizing: "border-box", background: "#FBF9F4", outline: "none", marginBottom: 0 },
  notice: { background: "#E8F5EE", border: "1px solid #EAE7DF", borderRadius: 10, padding: 14, fontSize: 13, color: "#555", marginBottom: 20, lineHeight: 1.6 },
  toggleRow: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 0", borderBottom: "1px solid #f3f4f6", gap: 12 },
  toggleLabel: { fontSize: 15, fontWeight: 600, color: "#0A6B34" },
  toggleHint: { fontSize: 12, color: "#888", marginTop: 2 },
  primaryBtn: { background: "#0A6B34", color: "white", border: "none", padding: "14px 28px", borderRadius: 8, fontWeight: "bold", fontSize: 15, cursor: "pointer", fontFamily: "inherit" },
  previewSiteBtn: { background: "white", color: "#0A6B34", border: "1.5px solid #0A6B34", padding: "12px 20px", borderRadius: 8, fontWeight: 700, fontSize: 14, cursor: "pointer", fontFamily: "inherit" },
  uploadBtn: { background: "linear-gradient(135deg, #0A6B34, #05451F)", color: "white", border: "none", padding: "12px 20px", borderRadius: 8, fontWeight: 700, fontSize: 14, cursor: "pointer", fontFamily: "inherit" },
  removeBtn: { background: "#fee2e2", color: "#b91c1c", border: "none", padding: "12px 20px", borderRadius: 8, fontWeight: 700, fontSize: 14, cursor: "pointer", fontFamily: "inherit" },
  dangerBtn: { background: "#fee2e2", color: "#b91c1c", border: "none", padding: "8px 16px", borderRadius: 6, fontWeight: 600, fontSize: 13, cursor: "pointer" },
  savedBanner: { background: "#dcfce7", color: "#166534", padding: 12, borderRadius: 8, textAlign: "center", marginBottom: 20, fontWeight: 600 },
  subTabs: { display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 16 },
  subTabBtn: { border: "none", padding: "6px 12px", borderRadius: 16, fontSize: 12, fontWeight: 600, cursor: "pointer" },
  logItem: { display: "flex", gap: 12, padding: 14, background: "#fafafa", borderRadius: 10, border: "1px solid #f0f0f0" },
  logIcon: { fontSize: 22, flexShrink: 0, width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center", background: "white", borderRadius: 8 },
  logAction: { fontSize: 14, fontWeight: 700, color: "#0A6B34", textTransform: "capitalize" },
  logTime: { fontSize: 11, color: "#888" },
  logTarget: { fontSize: 13, color: "#444", marginTop: 2 },
  logDetails: { fontSize: 12, color: "#666", fontStyle: "italic", marginTop: 4 },
  logAdmin: { fontSize: 11, color: "#999", marginTop: 4 },
  previewBox: { width: "100%", maxWidth: 400, borderRadius: 12, overflow: "hidden", border: "2px solid #EAE7DF", background: "#FBF9F4" },
  previewImg: { width: "100%", height: "auto", display: "block", aspectRatio: "16/9", objectFit: "cover" },
  palette: { display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gap: 8, marginTop: 12, padding: 12, background: "#FBF9F4", borderRadius: 10, border: "1px solid #EAE7DF" },
  positionGroup: { background: "#FBF9F4", border: "1px solid #EAE7DF", borderRadius: 10, padding: 14, marginBottom: 14 },
  positionGroupTitle: { fontSize: 13, fontWeight: 700, color: "#0A6B34", marginBottom: 12 },
};

export default AdminSettings; 
