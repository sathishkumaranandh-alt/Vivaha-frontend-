import clearUserData from "../utils/clearUserData";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import supabase from "../supabaseClient";
import { apiFetch } from "../utils/api"; // 🛡️ Added for JWT Security
import { toast } from "../utils/toast";
import BackButton from "../components/BackButton";
import AssistantPrefs from "../components/AssistantPrefs";
import { VoiceRecorder } from "../components/VoiceIntro";

const BOT_USERNAME = "Vivah12_bot"; 

function UserSettings() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("account");
  const [isMobile, setIsMobile] = useState(window.innerWidth < 900);
  const [adminSettings, setAdminSettings] = useState({});

  const [passwords, setPasswords] = useState({ current: "", newPass: "", confirm: "" });
  const [changingPass, setChangingPass] = useState(false);

  const [prefs, setPrefs] = useState({
    email_on_interest: true,
    email_on_message: true,
    email_on_match: true,
    show_online_status: true,
    profile_visible: true,
  });

  const [privacy, setPrivacy] = useState({
    photo_privacy: "public",
    contact_privacy: "matches",
    profile_visibility: "everyone",
  });
  const [savingPrivacy, setSavingPrivacy] = useState(false);

  // Telegram State
  const [telegramConnected, setTelegramConnected] = useState(false);
  const [telegramLoading, setTelegramLoading] = useState(false);
  const [telegramLink, setTelegramLink] = useState("");

  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [deletePassword, setDeletePassword] = useState("");
  const [exporting, setExporting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const isEnabled = (key) => adminSettings[key] !== "false";

  useEffect(() => {
    const h = () => setIsMobile(window.innerWidth < 900);
    window.addEventListener("resize", h);
    return () => window.removeEventListener("resize", h);
  }, []);

  useEffect(() => {
    async function load() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) { navigate("/login"); return; }
        setUser(user);

        const saved = localStorage.getItem(`prefs_${user.id}`);
        if (saved) setPrefs(JSON.parse(saved));

        // 🛡️ Switched to apiFetch
        const settingsRes = await apiFetch(`/settings`);
        if (settingsRes.ok) {
          const data = await settingsRes.json();
          setAdminSettings(data.settings || {});
        }

        const { data: userData } = await supabase
          .from("users")
          .select("photo_privacy, contact_privacy, profile_visibility, telegram_chat_id")
          .eq("id", user.id)
          .single();

        if (userData) {
          setPrivacy({
            photo_privacy: userData.photo_privacy || "public",
            contact_privacy: userData.contact_privacy || "matches",
            profile_visibility: userData.profile_visibility || "everyone",
          });
          setTelegramConnected(!!userData.telegram_chat_id);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [navigate]);

  // Auto-check Telegram status when user returns to the tab
  useEffect(() => {
    const checkStatus = async () => {
      if (!user) return;
      const { data } = await supabase
        .from("users")
        .select("telegram_chat_id")
        .eq("id", user.id)
        .single();
      if (data) setTelegramConnected(!!data.telegram_chat_id);
    };
    window.addEventListener("focus", checkStatus);
    // While waiting for the user to press START in Telegram, re-check every 4s (max ~2 min)
    let timer = null;
    if (telegramLink && !telegramConnected) {
      let tries = 0;
      timer = setInterval(() => {
        tries += 1;
        if (tries > 30) { clearInterval(timer); return; }
        checkStatus();
      }, 4000);
    }
    return () => {
      window.removeEventListener("focus", checkStatus);
      if (timer) clearInterval(timer);
    };
  }, [user, telegramLink, telegramConnected]);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!passwords.current) return toast.error("Enter your current password");
    if (!passwords.newPass || passwords.newPass.length < 8) return toast.error("Password must be at least 8 characters");
    if (!/[A-Za-z]/.test(passwords.newPass) || !/[0-9]/.test(passwords.newPass)) return toast.error("Password needs at least one letter and one number");
    if (passwords.newPass !== passwords.confirm) return toast.error("Passwords don't match");
    setChangingPass(true);
    try {
      // 🛡️ Re-check the current password so a stolen/open session cannot change it silently
      const { error: reErr } = await supabase.auth.signInWithPassword({ email: user?.email || "", password: passwords.current });
      if (reErr) { toast.error("Current password is wrong"); return; }
      const { error } = await supabase.auth.updateUser({ password: passwords.newPass });
      if (error) toast.error(error.message);
      else { toast.success("Password updated!"); setPasswords({ current: "", newPass: "", confirm: "" }); }
    } catch { toast.error("Network error"); }
    finally { setChangingPass(false); }
  };

  const togglePref = (key) => {
    const updated = { ...prefs, [key]: !prefs[key] };
    setPrefs(updated);
    localStorage.setItem(`prefs_${user.id}`, JSON.stringify(updated));
    toast.success("Preferences saved");
  };

  const handleSavePrivacy = async () => {
    setSavingPrivacy(true);
    try {
      const updates = {};
      if (isEnabled("privacy_show_profile_visibility")) updates.profile_visibility = privacy.profile_visibility;
      if (isEnabled("privacy_show_photo_privacy")) updates.photo_privacy = privacy.photo_privacy;
      if (isEnabled("privacy_show_contact_privacy")) updates.contact_privacy = privacy.contact_privacy;

      // 🛡️ Save via the backend (JWT + column whitelist) instead of writing to the DB from the browser
      const res = await apiFetch(`/profile/${user.id}`, {
        method: "PUT",
        body: JSON.stringify(updates),
      });
      if (!res.ok) throw new Error("Save failed");
      toast.success("Privacy settings saved!");
    } catch (err) {
      console.error(err);
      toast.error("Failed to save privacy settings");
    } finally {
      setSavingPrivacy(false);
    }
  };

  // 🛡️ SECURE Telegram Handlers
  const handleConnectTelegram = async () => {
    if (!user) return;
    setTelegramLoading(true);
    try {
      const res = await apiFetch("/telegram/generate-token", { method: "POST" });
      const data = await res.json();
      
      if (res.ok && data.token) {
        // Open Telegram with the secure token
        // Mobile browsers often block window.open after an async call, so we also show a tappable link
        const link = `https://t.me/${BOT_USERNAME}?start=${data.token}`;
        setTelegramLink(link);
        try { window.open(link, "_blank", "noopener,noreferrer"); } catch (e) { /* ignore */ }
        toast.success("Tap 'Open Telegram' and press START in the bot.");
      } else {
        toast.error("Failed to generate Telegram token");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error");
    } finally {
      setTelegramLoading(false);
    }
  };

  const handleDisconnectTelegram = async () => {
    if (!user) return;
    setTelegramLoading(true);
    try {
      // 🛡️ Switched to apiFetch
      const res = await apiFetch("/telegram/unlink", { method: "POST" });
      if (res.ok) {
        setTelegramConnected(false);
        toast.success("Telegram disconnected");
      } else {
        toast.error("Failed to disconnect Telegram");
      }
    } catch (err) {
      console.error(err);
      toast.error("Network error");
    } finally {
      setTelegramLoading(false);
    }
  };

  // 📦 Download all my data (DPDP "right to access")
  const handleExportData = async () => {
    setExporting(true);
    try {
      const res = await apiFetch("/profile/export");
      if (!res.ok) throw new Error("export failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "my-data.json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      toast.success("Your data file is downloading 📦");
    } catch (err) {
      toast.error("Could not download your data. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  // 🛡️ SECURE Account Delete
  const handleDeleteAccount = async () => {
    if (deleteConfirm !== "DELETE") return toast.error('Type "DELETE" to confirm');
    if (!deletePassword) return toast.error("Enter your password to confirm");
    if (!window.confirm("Are you absolutely sure? This cannot be undone.")) return;
    setDeleting(true);
    try {
      // Backend-க்கு ரிக்வெஸ்ட் அனுப்புறோம்
      const res = await apiFetch("/profile/me", { method: "DELETE", body: JSON.stringify({ password: deletePassword }) });
      
      if (res.ok) {
        await supabase.auth.signOut();
        clearUserData();
        toast.success("Account deleted. Goodbye 👋");
        setTimeout(() => navigate("/"), 1500);
      } else {
        const data = await res.json();
        toast.error(data.error || "Could not delete account");
      }
    } catch (err) {
      console.error(err);
      toast.error("Could not delete account");
    } finally { setDeleting(false); }
  };

  if (loading) {
    return (
      <div style={{ padding: "80px 20px", textAlign: "center" }}>
        <div style={spinnerStyle} />
        <p style={{ color: "#6B7169", marginTop: "16px" }}>Loading settings...</p>
      </div>
    );
  }

  const hasAnyPrivacyFeature =
    isEnabled("privacy_show_profile_visibility") ||
    isEnabled("privacy_show_photo_privacy") ||
    isEnabled("privacy_show_contact_privacy") ||
    isEnabled("privacy_show_profile_visible_toggle") ||
    isEnabled("privacy_show_online_status_toggle");

  const S = {
    page: { background: "#FBF9F4", minHeight: "calc(100vh - 70px)" },
    layout: { maxWidth: "900px", margin: "0 auto", padding: isMobile ? "16px" : "28px 32px 60px" },
    header: { marginBottom: "24px" },
    h1: { fontFamily: "'Playfair Display', serif", fontSize: isMobile ? "22px" : "26px", fontWeight: 700, color: "#0A6B34", marginBottom: "4px" },
    sub: { color: "#6B7169", fontSize: "13px", margin: 0 },
    tabs: { display: "flex", gap: "8px", marginBottom: "20px", overflowX: "auto", paddingBottom: "4px" },
    tab: (active) => ({ background: active ? "#0A6B34" : "white", color: active ? "white" : "#0A6B34", border: active ? "1.5px solid #0A6B34" : "1.5px solid #EAE7DF", padding: "10px 18px", borderRadius: "10px", fontSize: "13px", fontWeight: 700, cursor: "pointer", fontFamily: "inherit", whiteSpace: "nowrap" }),
    card: { background: "white", borderRadius: "14px", padding: isMobile ? "20px" : "28px", border: "1px solid #EAE7DF", boxShadow: "0 2px 12px rgba(10,107,52,0.04)" },
    cardTitle: { fontFamily: "'Playfair Display', serif", color: "#0A6B34", fontSize: "18px", fontWeight: 700, marginBottom: "6px" },
    cardDesc: { color: "#6B7169", fontSize: "13px", marginBottom: "20px" },
    label: { display: "block", fontSize: "12px", fontWeight: 700, color: "#555", textTransform: "uppercase", letterSpacing: "0.3px", marginBottom: "6px", marginTop: "14px" },
    input: { width: "100%", padding: "12px 14px", border: "1px solid #d1d5db", borderRadius: "10px", fontSize: "14px", fontFamily: "inherit", outline: "none", background: "#FBF9F4", boxSizing: "border-box" },
    inputDisabled: { width: "100%", padding: "12px 14px", border: "1px solid #e5e7eb", borderRadius: "10px", fontSize: "14px", fontFamily: "inherit", outline: "none", background: "#f9fafb", color: "#6b7280", boxSizing: "border-box", cursor: "not-allowed" },
    select: { width: "100%", padding: "12px 14px", border: "1px solid #d1d5db", borderRadius: "10px", fontSize: "14px", fontFamily: "inherit", outline: "none", background: "#FBF9F4", boxSizing: "border-box", cursor: "pointer" },
    primaryBtn: { background: "#0A6B34", color: "white", border: "none", padding: "12px 24px", borderRadius: "10px", fontWeight: 700, fontSize: "14px", cursor: "pointer", fontFamily: "inherit", marginTop: "20px", boxShadow: "0 4px 14px rgba(10,107,52,0.25)" },
    dangerBtn: { background: "#dc2626", color: "white", border: "none", padding: "12px 24px", borderRadius: "10px", fontWeight: 700, fontSize: "14px", cursor: "pointer", fontFamily: "inherit", marginTop: "20px" },
    toggleRow: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 0", borderBottom: "1px solid #f3f4f6", gap: "12px" },
    toggleLabel: { fontSize: "14px", fontWeight: 600, color: "#161816", marginBottom: "2px" },
    toggleHint: { fontSize: "12px", color: "#6B7169" },
    privacyHint: { fontSize: "12px", color: "#888", marginTop: "4px", marginBottom: "16px", lineHeight: 1.5, fontStyle: "italic" },
    disabledNotice: { background: "#f9fafb", border: "1px solid #e5e7eb", borderRadius: "10px", padding: "16px", color: "#6b7280", fontSize: "13px", textAlign: "center" },
  };

  const ToggleSwitch = ({ value, onChange }) => (
    <div onClick={onChange} style={{ width: "46px", height: "26px", borderRadius: "13px", background: value ? "#0A6B34" : "#d1d5db", position: "relative", cursor: "pointer", transition: "background 0.2s", flexShrink: 0 }}>
      <div style={{ width: "20px", height: "20px", borderRadius: "50%", background: "white", position: "absolute", top: "3px", left: value ? "23px" : "3px", transition: "left 0.2s", boxShadow: "0 1px 3px rgba(0,0,0,0.2)" }} />
    </div>
  );

  return (
    <div style={S.page}>
      <div style={S.layout}>
        <BackButton />

        <div style={S.header}>
          <h1 style={S.h1}>⚙️ Settings</h1>
          <p style={S.sub}>Manage your account, preferences, and privacy</p>
        </div>

        <div style={S.tabs}>
          <button style={S.tab(activeTab === "account")} onClick={() => setActiveTab("account")}>👤 Account</button>
          <button style={S.tab(activeTab === "notifications")} onClick={() => setActiveTab("notifications")}>🔔 Notifications</button>
          <button style={S.tab(activeTab === "privacy")} onClick={() => setActiveTab("privacy")}>🔒 Privacy</button>
          <button style={S.tab(activeTab === "assistant")} onClick={() => setActiveTab("assistant")}>🤖 AI & Voice</button>
          <button style={S.tab(activeTab === "danger")} onClick={() => setActiveTab("danger")}>⚠️ Danger</button>
        </div>

        {activeTab === "account" && (
          <div style={S.card}>
            <h3 style={S.cardTitle}>Account Information</h3>
            <p style={S.cardDesc}>Your login email and password</p>
            <label style={S.label}>Email Address</label>
            <input style={S.inputDisabled} value={user?.email || ""} disabled />
            <p style={{ fontSize: "11px", color: "#888", marginTop: "6px" }}>Email cannot be changed. Contact support if needed.</p>

            <hr style={{ border: "none", borderTop: "1px solid #EAE7DF", margin: "28px 0" }} />
            <h3 style={S.cardTitle}>Change Password</h3>
            <p style={S.cardDesc}>Use a strong password: at least 8 characters with a letter and a number</p>

            <form onSubmit={handlePasswordChange}>
              <label style={S.label}>Current Password *</label>
              <input type="password" style={S.input} placeholder="Your current password" required value={passwords.current} onChange={(e) => setPasswords({ ...passwords, current: e.target.value })} />
              <label style={S.label}>New Password *</label>
              <input type="password" style={S.input} placeholder="At least 8 characters" value={passwords.newPass} onChange={(e) => setPasswords({ ...passwords, newPass: e.target.value })} required minLength={8} />
              <label style={S.label}>Confirm New Password *</label>
              <input type="password" style={S.input} placeholder="Re-enter password" value={passwords.confirm} onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })} required minLength={8} />
              <button type="submit" disabled={changingPass} style={{ ...S.primaryBtn, opacity: changingPass ? 0.6 : 1 }}>
                {changingPass ? "Updating..." : "🔐 Update Password"}
              </button>
            </form>
          </div>
        )}

        {activeTab === "notifications" && (
          <div style={S.card}>
            <h3 style={S.cardTitle}>Email Notifications</h3>
            <p style={S.cardDesc}>Choose which events should trigger an email</p>
            <div style={S.toggleRow}>
              <div><div style={S.toggleLabel}>New Interest Received</div><div style={S.toggleHint}>When someone sends you an interest</div></div>
              <ToggleSwitch value={prefs.email_on_interest} onChange={() => togglePref("email_on_interest")} />
            </div>
            <div style={S.toggleRow}>
              <div><div style={S.toggleLabel}>New Message</div><div style={S.toggleHint}>When you receive a chat message</div></div>
              <ToggleSwitch value={prefs.email_on_message} onChange={() => togglePref("email_on_message")} />
            </div>
            <div style={S.toggleRow}>
              <div><div style={S.toggleLabel}>New Match</div><div style={S.toggleHint}>When you get a new mutual match</div></div>
              <ToggleSwitch value={prefs.email_on_match} onChange={() => togglePref("email_on_match")} />
            </div>

            <hr style={{ border: "none", borderTop: "1px solid #EAE7DF", margin: "28px 0" }} />
            <h3 style={S.cardTitle}>Telegram Notifications</h3>
            <p style={S.cardDesc}>Get instant alerts for new matches and profile views directly on Telegram.</p>
            <div style={S.toggleRow}>
              <div>
                <div style={S.toggleLabel}>{telegramConnected ? "✅ Telegram Connected" : "🔗 Connect Telegram"}</div>
                <div style={S.toggleHint}>
                  {telegramConnected ? "You are receiving instant Telegram alerts." : `Click to link your account with @${BOT_USERNAME}`}
                </div>
              </div>
              {telegramConnected ? (
                <button 
                  onClick={handleDisconnectTelegram} 
                  disabled={telegramLoading}
                  style={{...S.dangerBtn, marginTop: 0, padding: "8px 16px", fontSize: "13px", opacity: telegramLoading ? 0.6 : 1}}
                >
                  {telegramLoading ? "..." : "Disconnect"}
                </button>
              ) : (
                <button 
                  onClick={handleConnectTelegram} 
                  disabled={telegramLoading}
                  style={{...S.primaryBtn, marginTop: 0, padding: "8px 16px", fontSize: "13px", opacity: telegramLoading ? 0.6 : 1}}
                >
                  {telegramLoading ? "..." : telegramLink ? "New code" : "Connect"}
                </button>
              )}
            </div>
            {!telegramConnected && telegramLink && (
              <div style={{ marginTop: 12 }}>
                <a
                  href={telegramLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ display: "inline-block", padding: "10px 18px", borderRadius: 10, background: "#229ED9", color: "#fff", fontWeight: 700, fontSize: 14, textDecoration: "none" }}
                >
                  ✈️ Open Telegram &amp; press START
                </a>
                <div style={{ fontSize: 12, marginTop: 6, opacity: 0.75 }}>
                  Code is valid for a short time. After pressing START this page updates automatically.
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "assistant" && (
          <div style={S.card}>
            <h3 style={S.cardTitle}>AI Assistant & Voice</h3>
            <p style={S.cardDesc}>You control the AI matchmaker and who can hear your voice intro</p>
            <AssistantPrefs />
            <VoiceRecorder />
          </div>
        )}

        {activeTab === "privacy" && (
          <div style={S.card}>
            <h3 style={S.cardTitle}>Privacy Settings</h3>
            <p style={S.cardDesc}>Control who can see your profile, photos, and contact information</p>

            {!hasAnyPrivacyFeature ? (
              <div style={S.disabledNotice}>
                🔒 Privacy options are currently disabled by the administrator.
              </div>
            ) : (
              <>
                {isEnabled("privacy_show_profile_visibility") && (
                  <>
                    <label style={S.label}>Who Can See My Profile?</label>
                    <select value={privacy.profile_visibility} onChange={(e) => setPrivacy({ ...privacy, profile_visibility: e.target.value })} style={S.select}>
                      <option value="everyone">🌍 Everyone</option>
                      <option value="verified">✅ Verified Users Only</option>
                      <option value="paid">💎 Paid Members Only</option>
                      <option value="matches">💕 Matches Only</option>
                    </select>
                    <p style={S.privacyHint}>Control who can see your full profile.</p>
                  </>
                )}

                {isEnabled("privacy_show_photo_privacy") && (
                  <>
                    <label style={S.label}>Who Can See My Photos?</label>
                    <select value={privacy.photo_privacy} onChange={(e) => setPrivacy({ ...privacy, photo_privacy: e.target.value })} style={S.select}>
                      <option value="public">🌍 Public - Everyone can see</option>
                      <option value="matches">💕 Matches Only</option>
                      <option value="private">🔒 Private - Nobody (blurred)</option>
                    </select>
                    <p style={S.privacyHint}>If set to "Matches Only", photos will be blurred for others.</p>
                  </>
                )}

                {isEnabled("privacy_show_contact_privacy") && (
                  <>
                    <label style={S.label}>Who Can See My Contact Info?</label>
                    <select value={privacy.contact_privacy} onChange={(e) => setPrivacy({ ...privacy, contact_privacy: e.target.value })} style={S.select}>
                      <option value="public">🌍 Public - Everyone can see</option>
                      <option value="matches">💕 Matches Only</option>
                      <option value="private">🔒 Private - Hidden</option>
                    </select>
                    <p style={S.privacyHint}>Hides your mobile number from other members.</p>
                  </>
                )}

                <button onClick={handleSavePrivacy} disabled={savingPrivacy} style={{ ...S.primaryBtn, opacity: savingPrivacy ? 0.6 : 1 }}>
                  {savingPrivacy ? "Saving..." : "💾 Save Privacy Settings"}
                </button>

                {(isEnabled("privacy_show_profile_visible_toggle") || isEnabled("privacy_show_online_status_toggle")) && (
                  <>
                    <hr style={{ border: "none", borderTop: "1px solid #EAE7DF", margin: "28px 0" }} />
                    <h3 style={{ ...S.cardTitle, fontSize: "16px" }}>Other Privacy Options</h3>

                    {isEnabled("privacy_show_profile_visible_toggle") && (
                      <div style={S.toggleRow}>
                        <div><div style={S.toggleLabel}>Profile Visible to All</div><div style={S.toggleHint}>When OFF, only connected users see your profile</div></div>
                        <ToggleSwitch value={prefs.profile_visible} onChange={() => togglePref("profile_visible")} />
                      </div>
                    )}

                    {isEnabled("privacy_show_online_status_toggle") && (
                      <div style={S.toggleRow}>
                        <div><div style={S.toggleLabel}>Show Online Status</div><div style={S.toggleHint}>Show a green dot when you're active</div></div>
                        <ToggleSwitch value={prefs.show_online_status} onChange={() => togglePref("show_online_status")} />
                      </div>
                    )}
                  </>
                )}
              </>
            )}
          </div>
        )}

        {activeTab === "danger" && (
          <div style={{ ...S.card, borderColor: "#fecaca" }}>
            <h3 style={S.cardTitle}>📦 Download my data</h3>
            <p style={S.cardDesc}>Get a copy of the personal data we hold about you (profile, photos list, interests, messages, payments) as a JSON file.</p>
            <button onClick={handleExportData} disabled={exporting} style={{ ...S.primaryBtn, marginTop: 0, marginBottom: 28, opacity: exporting ? 0.6 : 1 }}>
              {exporting ? "Preparing..." : "Download my data"}
            </button>

            <h3 style={{ ...S.cardTitle, color: "#dc2626" }}>⚠️ Danger Zone</h3>
            <p style={S.cardDesc}>These actions are permanent and cannot be undone.</p>
            <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "10px", padding: "16px", marginBottom: "20px" }}>
              <h4 style={{ margin: "0 0 6px 0", color: "#991b1b", fontSize: "14px", fontWeight: 700 }}>Delete Account</h4>
              <p style={{ margin: 0, fontSize: "12px", color: "#991b1b", lineHeight: 1.6 }}>
                This will permanently delete your profile, photos, messages, and all data.
              </p>
            </div>
            <label style={S.label}>Type "DELETE" to confirm</label>
            <input style={S.input} type="text" placeholder="DELETE" value={deleteConfirm} onChange={(e) => setDeleteConfirm(e.target.value)} />
            <label style={S.label}>Enter your password</label>
            <input style={S.input} type="password" autoComplete="current-password" placeholder="Your password" value={deletePassword} onChange={(e) => setDeletePassword(e.target.value)} />
            <button onClick={handleDeleteAccount} disabled={deleting || deleteConfirm !== "DELETE" || !deletePassword} style={{ ...S.dangerBtn, opacity: deleting || deleteConfirm !== "DELETE" || !deletePassword ? 0.5 : 1, cursor: deleting || deleteConfirm !== "DELETE" || !deletePassword ? "not-allowed" : "pointer" }}>
              {deleting ? "Deleting..." : "🗑️ Permanently Delete My Account"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

const spinnerStyle = {
  width: "40px", height: "40px", border: "4px solid #EAE7DF",
  borderTop: "4px solid #0A6B34", borderRadius: "50%",
  animation: "spin 1s linear infinite", margin: "0 auto",
};

export default UserSettings;
