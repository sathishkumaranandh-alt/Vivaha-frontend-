import React, { useState, useEffect, useRef } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import supabase from "../supabaseClient";
import { toast } from "../utils/toast";
import { useBrand } from "../utils/brand";
import { useCommunities } from "../utils/communities";
import { apiFetch } from "../utils/api";
import QuickFill from "../components/QuickFill";
import { uploadHoroscope } from "../components/HoroscopeBox";
import { PROFILE_FOR } from "../utils/quickFill";

function getAge(dobString) {
  if (!dobString) return 0;
  const diff = Date.now() - new Date(dobString).getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
}

function Register() {
  const brand = useBrand();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { communities } = useCommunities();
  
  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [registrationAllowed, setRegistrationAllowed] = useState(true);

  const [checkingSettings, setCheckingSettings] = useState(true);

  // 🤖 Cloudflare Turnstile (bot protection). Active only when REACT_APP_TURNSTILE_SITE_KEY is set.
  const TURNSTILE_SITE_KEY = process.env.REACT_APP_TURNSTILE_SITE_KEY || "";
  const [captchaToken, setCaptchaToken] = useState("");
  const captchaBoxRef = useRef(null);
  const captchaWidgetId = useRef(null);

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY) return;
    let cancelled = false;
    const mount = () => {
      if (cancelled || !captchaBoxRef.current || !window.turnstile || captchaWidgetId.current !== null) return;
      captchaWidgetId.current = window.turnstile.render(captchaBoxRef.current, {
        sitekey: TURNSTILE_SITE_KEY,
        size: window.innerWidth < 420 ? "compact" : "normal", // 300px normal widget overflows small phones
        callback: (t) => setCaptchaToken(t),
        "expired-callback": () => setCaptchaToken(""),
        "error-callback": () => setCaptchaToken(""),
      });
    };
    if (window.turnstile) {
      mount();
    } else {
      let script = document.getElementById("cf-turnstile-script");
      if (!script) {
        script = document.createElement("script");
        script.id = "cf-turnstile-script";
        script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        script.async = true;
        document.head.appendChild(script);
      }
      script.addEventListener("load", mount);
    }
    const poll = setInterval(() => { if (window.turnstile) { mount(); clearInterval(poll); } }, 500);
    return () => { cancelled = true; clearInterval(poll); };
  }, [TURNSTILE_SITE_KEY, checkingSettings]);

  const [form, setForm] = useState({
    name: "", gender: "", dob: "", community: "", mobile: "", email: "",
    password: "", confirmPassword: "", terms: false,
    profile_for: "Myself", marital_status: "Never Married", religion: "Hindu", mother_tongue: "Tamil"
  });

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data?.user) navigate("/dashboard");
    });
  }, [navigate]);

  useEffect(() => {
    apiFetch(`/settings`)
      .then(res => res.json())
      .then(data => {
        if (data.settings && data.settings.allow_registration === "false") setRegistrationAllowed(false);
      })
      .catch(console.error)
      .finally(() => setCheckingSettings(false));
  }, []);

  useEffect(() => {
    const c = searchParams.get("community");
    if (c) setForm((f) => ({ ...f, community: c }));
  }, [searchParams]);

  const [filled, setFilled] = useState({});   // fields Quick fill has just set (shown with a green glow)
  const [hints, setHints] = useState({});
  const [horoFile, setHoroFile] = useState(null);
  const update = (key, value) => { setForm((prev) => ({ ...prev, [key]: value })); setFilled((f) => (f[key] ? { ...f, [key]: false } : f)); };
  const hl = (k) => (filled[k] ? { boxShadow: "0 0 0 3px rgba(10,107,52,.28)", borderColor: "#0A6B34" } : undefined);
  const onQuickFill = (fields, h) => {
    setForm((prev) => ({ ...prev, ...fields }));
    const f = {}; Object.keys(fields).forEach((k) => { f[k] = true; }); setFilled(f); setHints(h || {});
  };
  const onProfileFor = (v) => {
    const g = v === "Son" || v === "Brother" ? "male" : v === "Daughter" || v === "Sister" ? "female" : null;
    setForm((prev) => ({ ...prev, profile_for: v, ...(g ? { gender: g } : {}) }));
  };
  // ---------- language + wizard state ----------
  const STEPS = 6;
  const PF_LABEL = { Myself: { ta: "நானே", en: "Myself" }, Son: { ta: "என் மகன்", en: "My son" }, Daughter: { ta: "என் மகள்", en: "My daughter" }, Brother: { ta: "என் சகோதரன்", en: "My brother" }, Sister: { ta: "என் சகோதரி", en: "My sister" }, Friend: { ta: "நண்பர்", en: "Friend" }, Relative: { ta: "உறவினர்", en: "Relative" } };
  const TXT = {
    step: { ta: "படி", en: "Step" }, back: { ta: "பின்", en: "Back" }, next: { ta: "அடுத்து", en: "Next" }, create: { ta: "சுயவிவரம் உருவாக்கு", en: "Create Profile" }, creating: { ta: "உருவாக்குகிறது…", en: "Creating…" },
    q_for: { ta: "யாருக்காக சுயவிவரம் உருவாக்குகிறீர்கள்?", en: "Who is this profile for?" }, quick_title: { ta: "✨ எல்லாவற்றையும் ஒரே முறையில் சொல்லலாம் (எழுதி / பேசி)", en: "✨ Or tell everything in one go (type / speak)" },
    q_name_me: { ta: "உங்கள் பெயர் என்ன?", en: "What is your name?" }, q_name_other: { ta: "மணமகன் / மணமகள் பெயர் என்ன?", en: "What is the bride / groom's name?" }, ph_name: { ta: "முழு பெயர்", en: "Full name" },
    q_gender: { ta: "ஆணா, பெண்ணா?", en: "Groom or bride?" }, male: { ta: "ஆண்", en: "Male" }, female: { ta: "பெண்", en: "Female" },
    q_dob: { ta: "பிறந்த தேதி என்ன?", en: "What is the date of birth?" }, age: { ta: "வயது", en: "Age" }, min_age: { ta: "குறைந்தபட்சம் 21 வயது வேண்டும்", en: "minimum age is 21" }, dob_help: { ta: "நாள் - மாதம் - வருடம் தேர்ந்தெடுக்கவும்", en: "Pick day, month and year" },
    q_comm: { ta: "எந்த சமூகம்?", en: "Which community?" }, select: { ta: "தேர்ந்தெடுக்கவும்", en: "Select" }, more: { ta: "＋ மேலும் விவரங்கள் (விருப்பம்)", en: "＋ More details (optional)" }, marital: { ta: "திருமண நிலை", en: "Marital status" }, religion: { ta: "மதம்", en: "Religion" }, tongue: { ta: "தாய்மொழி", en: "Mother tongue" },
    q_mobile: { ta: "மொபைல் எண்", en: "Mobile number" }, q_email: { ta: "மின்னஞ்சல் (Email)", en: "Email address" }, email_help: { ta: "உள்நுழைய தேவை. இல்லையெனில் குடும்பத்தினரின் email கொடுக்கலாம்.", en: "Needed to log in. You may use a family member's email." },
    q_pass: { ta: "கடவுச்சொல் உருவாக்குங்கள்", en: "Create a password" }, ph_pass: { ta: "கடவுச்சொல் (8+ எழுத்து, எண்ணுடன்)", en: "Password (8+ characters with a number)" }, ph_pass2: { ta: "மீண்டும் உள்ளிடவும்", en: "Type it again" },
    pass_help: { ta: "எ.கா: Madurai2024 (எழுத்து + எண்)", en: "Example: Madurai2024 (letters + number)" }, match: { ta: "சரியாக உள்ளது", en: "Passwords match" }, nomatch: { ta: "இரண்டும் ஒரே மாதிரி இல்லை", en: "Passwords do not match" }, show_pass: { ta: "கடவுச்சொல்லை காட்டு", en: "Show password" },
    q_horo: { ta: "ஜாதகம் பதிவேற்றம் (விருப்பம்)", en: "Upload jathakam (optional)" }, horo_help: { ta: "படம் அல்லது PDF, 5 MB வரை. பிறகும் சேர்க்கலாம்.", en: "Photo or PDF, up to 5 MB. You can add it later too." },
    terms: { ta: "விதிமுறைகள் மற்றும் தனியுரிமைக் கொள்கையை ஏற்கிறேன்; கொடுத்த விவரங்கள் சரியானவை.", en: "I agree to the Terms and Privacy Policy and confirm the details are correct." },
    help_btn: { ta: "உதவி வேண்டுமா? எங்களை அழைக்கச் சொல்லுங்கள்", en: "Need help? Ask us to call you" }, help_title: { ta: "உங்கள் எண்ணைக் கொடுங்கள், எங்கள் குழு அழைக்கும்", en: "Give your number and our team will call you" }, help_send: { ta: "எனக்கு அழையுங்கள்", en: "Call me back" }, help_ok: { ta: "✅ நன்றி! விரைவில் அழைப்போம்.", en: "✅ Thank you! We will call you soon." },
    e_for: { ta: "யாருக்கு என்று தேர்ந்தெடுக்கவும்", en: "Please choose who the profile is for" }, e_name: { ta: "பெயரை எழுதுங்கள்", en: "Please enter the name" }, e_gender: { ta: "ஆண் / பெண் தேர்ந்தெடுக்கவும்", en: "Please choose male or female" },
    e_dob: { ta: "பிறந்த தேதியை தேர்ந்தெடுக்கவும்", en: "Please pick the date of birth" }, e_age: { ta: "குறைந்தபட்சம் 21 வயது வேண்டும்", en: "Minimum age is 21" }, e_comm: { ta: "சமூகத்தை தேர்ந்தெடுக்கவும்", en: "Please choose the community" },
    e_mobile: { ta: "10 இலக்க மொபைல் எண் கொடுக்கவும்", en: "Enter a 10-digit mobile number" }, e_email: { ta: "சரியான email கொடுக்கவும்", en: "Enter a valid email" },
  };
  const [lang, setLang] = useState(() => { try { return localStorage.getItem("vg_reg_lang") || "ta"; } catch { return "ta"; } });
  const L = (k) => (TXT[k] ? TXT[k][lang] : k);
  const toggleLang = () => { const n = lang === "ta" ? "en" : "ta"; setLang(n); try { localStorage.setItem("vg_reg_lang", n); } catch { /* ignore */ } };
  const [step, setStep] = useState(0);
  const [helpOpen, setHelpOpen] = useState(false);
  const [help, setHelp] = useState({ name: "", mobile: "" });
  const [helpBusy, setHelpBusy] = useState(false);
  const [helpMsg, setHelpMsg] = useState("");
  const sendHelp = async () => {
    if (help.mobile.length !== 10) return toast.error(L("e_mobile"));
    setHelpBusy(true);
    try {
      const r = await apiFetch("/help-requests", { method: "POST", body: JSON.stringify({ name: help.name || form.name, mobile: help.mobile, note: "Registration help (step " + (step + 1) + ")" }) });
      if (r.ok) setHelpMsg(L("help_ok")); else toast.error("Please try again");
    } catch { toast.error("Network error"); }
    setHelpBusy(false);
  };
  const stepError = () => {
    if (step === 0 && !form.profile_for) return L("e_for");
    if (step === 1) { if (form.name.trim().length < 2) return L("e_name"); if (!form.gender) return L("e_gender"); }
    if (step === 2) { if (!form.dob) return L("e_dob"); if (getAge(form.dob) < 21) return L("e_age"); }
    if (step === 3 && !form.community) return L("e_comm");
    if (step === 4) { if (!form.mobile || form.mobile.length !== 10) return L("e_mobile"); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return L("e_email"); }
    return "";
  };
  const goNext = () => { const e = stepError(); if (e) return toast.error(e); setStep((x) => Math.min(STEPS - 1, x + 1)); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const goBack = () => { setStep((x) => Math.max(0, x - 1)); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const ageNow = getAge(form.dob);
  const pw = form.password;
  const pwScore = (pw.length >= 8 ? 1 : 0) + (/[A-Za-z]/.test(pw) && /[0-9]/.test(pw) ? 1 : 0) + (pw.length >= 12 || /[^A-Za-z0-9]/.test(pw) ? 1 : 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!form.name.trim()) return toast.error("Full Name is required");
    if (!form.gender) return toast.error("Gender is required");
    if (!form.dob) return toast.error("Date of Birth is required");
    if (getAge(form.dob) < 21) return toast.error("You must be at least 21 years old.");
    if (!form.community) return toast.error("Community is required");
    if (!form.mobile || form.mobile.length !== 10) return toast.error("Valid 10-digit mobile is required");
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) return toast.error("Please enter a valid email address.");
    
    if (form.password.length < 8) return toast.error("Password must be at least 8 characters");
    if (!/[A-Za-z]/.test(form.password) || !/[0-9]/.test(form.password)) return toast.error("Password needs at least one letter and one number");
    if (form.password !== form.confirmPassword) return toast.error("Passwords don't match");
    if (!form.terms) return toast.error("You must agree to the Terms & Privacy Policy");
    if (TURNSTILE_SITE_KEY && !captchaToken) return toast.error("Please complete the security check");

    setLoading(true);
    try {
      const res = await apiFetch(`/auth/signup`, {
        method: "POST",
        body: JSON.stringify({
          email: form.email.trim(), captchaToken, password: form.password, community: form.community, caste: form.community, name: form.name.trim(), gender: form.gender.toLowerCase(), dob: form.dob, mobile: form.mobile, profile_for: form.profile_for, marital_status: form.marital_status, religion: form.religion, mother_tongue: form.mother_tongue, custom_fields: {}
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Registration failed");

      if (data.needsVerification) {
        // Email verification is ON: send the confirmation mail, then wait on the verify page
        try {
          await supabase.auth.resend({
            type: "signup",
            email: form.email.trim(),
            options: { emailRedirectTo: `${window.location.origin}/login?verified=1` },
          });
        } catch (e) { /* the verify page has a Resend button */ }
        toast.success(horoFile ? "📧 Account created! Verify your email, then add your jathakam from Profile." : "📧 Account created! Please verify your email.");
        navigate(`/verify-email?email=${encodeURIComponent(form.email.trim())}`);
        return;
      }

      toast.success("🎉 Account Created! Let's complete your profile.");
      
      const { error: loginError } = await supabase.auth.signInWithPassword({
        email: form.email.trim(), password: form.password,
      });
      
      if (loginError) { navigate("/login"); return; }
      if (horoFile) { try { await uploadHoroscope(horoFile); toast.success("📜 Jathakam uploaded"); } catch (e3) { toast.error("Jathakam not uploaded: " + (e3.message || "try again from your Profile")); } }
      navigate("/onboarding");
    } catch (err) {
      toast.error(err.message || "Network error. Please try again.");
      try {
        if (window.turnstile && captchaWidgetId.current !== null) window.turnstile.reset(captchaWidgetId.current);
        setCaptchaToken("");
      } catch (e2) { /* ignore */ }
    } finally {
      setLoading(false);
    }
  };

  if (checkingSettings) return <div style={{ padding: 60, textAlign: "center" }}>Loading...</div>;
  
  if (!registrationAllowed) {
    return (
      <div style={{ padding: 60, textAlign: "center", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ background: "white", padding: "40px", borderRadius: "20px", boxShadow: "0 10px 40px rgba(0,0,0,0.1)" }}>
          <div style={{ fontSize: 64, textAlign: "center", marginBottom: 16 }}>🚫</div>
          <h2 style={{ color: "#0A6B34", textAlign: "center", marginBottom: 8 }}>Registration Closed</h2>
          <p style={{ color: "#666", textAlign: "center" }}>New registrations are currently paused.</p>
          <Link to="/login" style={{ display: "block", textAlign: "center", marginTop: 16, color: "#0A6B34", fontWeight: "bold" }}>← Back to Login</Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <style>{`
        :root {
          --green: #ac1a5c; --green-dark: #3d1b40; --green-soft: #fde2ef;
          --ink: #371c37; --muted: #786278; --white-glass: rgba(255,255,255,.64);
          --glass-border: rgba(255,255,255,.88);
        }
        * { box-sizing: border-box; }
        .auth-body {
          margin: 0; min-height: 100vh; font-family: Inter, sans-serif;
          color: var(--ink); background: radial-gradient(ellipse at 15% 12%, rgba(255,255,255,.9), transparent 32%),
            radial-gradient(ellipse at 82% 18%, rgba(251,186,197,.8), transparent 30%),
            radial-gradient(ellipse at 72% 90%, rgba(201,184,251,.72), transparent 34%),
            linear-gradient(135deg, #ebe4fd, #ffeef1 48%, #fcdeed);
          overflow-x: hidden; display: flex; align-items: center; justify-content: center; padding: 20px;
        }
        .auth-body::before, .auth-body::after {
          content: ""; position: fixed; z-index: -1; width: 360px; height: 360px; border-radius: 50%;
          filter: blur(55px); opacity: .55; pointer-events: none;
        }
        .auth-body::before { background: #f993a4; top: -140px; left: -120px; }
        .auth-body::after { background: #bba6fa; right: -150px; bottom: -140px; }
        button, input, select { font: inherit; }
        
        /* 🛡️ FIX: Increased max-width from 580px to 850px */
        .panel {
          width: 100%; max-width: 850px; position: relative; display: flex; flex-direction: column; align-items: center;
          justify-content: center; padding: 30px; border-radius: 30px; overflow: hidden; isolation: isolate;
          background: linear-gradient(145deg, rgba(255,255,255,.26), rgba(255,255,255,.06)),
            radial-gradient(ellipse at 50% 10%, rgba(255,255,255,.55), transparent 48%);
          border: 1px solid rgba(255,255,255,.65);
        }
        .panel::before {
          content: ""; position: absolute; inset: 0; z-index: -2;
          background: linear-gradient(180deg, rgba(240,236,253,.78), rgba(252,224,238,.76)),
            url("https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1400&q=85") center/cover;
          filter: blur(1px) saturate(.7);
        }
        .brand { text-align: center; margin-bottom: 15px; position: relative; z-index: 1; }
        .brand h1 { margin: 0; font-family: Georgia, serif; font-size: 3rem; letter-spacing: -1.5px; color: var(--green-dark); line-height: 1; }
        .brand p { margin: 7px 0 0; color: #5d415d; font-size: .95rem; }
        
        /* Glass card scales with the wider panel */
        .glass-card {
          width: 100%; padding: 30px 40px; border-radius: 25px; background: rgba(255,255,255,.58);
          border: 1px solid var(--glass-border); box-shadow: 0 22px 55px rgba(72,44,72,.16), inset 0 1px 0 rgba(255,255,255,.9);
          backdrop-filter: blur(22px) saturate(135%); -webkit-backdrop-filter: blur(22px) saturate(135%);
        }
        .tabs { display: flex; padding: 5px; margin-bottom: 24px; border-radius: 999px; background: rgba(255,255,255,.45); border: 1px solid rgba(255,255,255,.78); }
        .tab { flex: 1; padding: 11px; border: 0; border-radius: 999px; background: transparent; color: #645164; font-weight: 650; text-align: center; text-decoration: none; }
        .tab.active { color: white; background: linear-gradient(135deg, #834a83, #58298e); box-shadow: 0 7px 18px rgba(100,47,161,.25); }
        
        h2 { margin: 0 0 8px; font: 700 2rem/1.15 Georgia, serif; color: var(--green-dark); text-align: center; }
        .intro { margin: 0 0 20px; color: #6e5a6e; text-align: center; font-size: 0.95rem; }
        
        .row-fields { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 16px; }
        .field { margin-bottom: 16px; }
        .field:last-child { margin-bottom: 0; }
        
        label { display: block; margin: 0 0 7px; font-size: .87rem; font-weight: 700; color: #432c43; }
        .required { color: #b41b60; }
        .input-wrap { position: relative; }
        .symbol { position: absolute; left: 15px; top: 50%; transform: translateY(-50%); color: #573c57; font-size: 1.05rem; pointer-events: none; }
        
        input, select { width: 100%; height: 51px; padding: 0 15px 0 43px; color: #3a233a; background: rgba(255,255,255,.49); border: 1px solid rgba(255,255,255,.98); outline: 1px solid rgba(131,91,131,.13); border-radius: 13px; }
        input:focus, select:focus { border-color: #d75f91; outline: 0; background: rgba(255,255,255,.82); box-shadow: 0 0 0 4px rgba(124,64,124,.12); }
        select { padding-left: 15px; }
        
        .password-input { padding-right: 48px; }
        .toggle-password { position: absolute; right: 8px; top: 50%; transform: translateY(-50%); border: 0; background: transparent; color: #614361; padding: 8px; border-radius: 8px; cursor: pointer; }
        
        .terms { display: flex; gap: 9px; align-items: flex-start; margin: 16px 0; color: #705c70; font-size: .83rem; line-height: 1.45; }
        .terms input { width: 16px; height: 16px; margin: 2px 0 0; accent-color: #b21b5f; flex-shrink: 0; padding: 0; }
        
        .primary-btn { width: 100%; min-height: 51px; border: 1px solid rgba(255,255,255,.92); border-radius: 999px; color: #fff; font-weight: 750; background: linear-gradient(110deg, #ce3b79, #5d2c96); box-shadow: 0 9px 20px rgba(99,46,160,.22); cursor: pointer; margin-top: 10px; }
        
        .switch-copy { margin: 20px 0 0; text-align: center; color: #6c586c; font-size: .88rem; }
        .switch-copy a { color: #a9195a; font-weight: 700; text-decoration: none; }
        
        @media (max-width: 768px) {
          .glass-card { padding: 24px 20px; }
          .panel { padding: 20px; }
        }
        
        @media (max-width: 520px) {
          .row-fields { grid-template-columns: 1fr; gap: 0; }
          .row-fields .field { margin-bottom: 16px; }
        }

        /* ===== Home-page look: cream background, white card, forest green ===== */
        :root { --green: #0A6B34; --green-dark: #05451F; --green-soft: #E8F5EE; --ink: #161816; --muted: #6B7169; --glass-border: #EAE7DF; }
        .auth-body { font-family: 'Plus Jakarta Sans', Inter, sans-serif; background: #FBF9F4 !important; }
        .auth-body::before, .auth-body::after { display: none !important; }
        .panel { background: transparent !important; border: 0 !important; }
        .panel::before { display: none !important; }
        .brand h1, h2 { font-family: 'Catamaran', 'Plus Jakarta Sans', sans-serif !important; color: #05451F; letter-spacing: -0.5px; }
        .brand p, .intro, .switch-copy, .divider, .remember { color: #6B7169 !important; }
        .glass-card { background: #FFFFFF !important; border: 1px solid #EAE7DF !important; box-shadow: 0 10px 30px rgba(0,0,0,.06) !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }
        .tabs { background: #FBF9F4 !important; border: 1px solid #EAE7DF !important; }
        .tab { color: #6B7169 !important; }
        .tab.active { color: #fff !important; background: linear-gradient(135deg, #0A6B34, #05451F) !important; box-shadow: 0 6px 16px rgba(10,107,52,.25) !important; }
        label { color: #161816 !important; }
        .symbol, .toggle-password { color: #6B7169 !important; }
        .auth-body input[data-vg-bg], .auth-body select[data-vg-bg], .auth-body input, .auth-body select { background: #FFFFFF !important; }
        input { color: #161816 !important; background: #FFFFFF !important; border: 1px solid #EAE7DF !important; outline: 0 !important; }
        input:focus { border-color: #0A6B34 !important; box-shadow: 0 0 0 4px rgba(10,107,52,.12) !important; background: #fff !important; }
        .remember input { accent-color: #0A6B34 !important; }
        a, .forgot-btn { color: #0A6B34 !important; }
        .primary-btn { background: linear-gradient(135deg, #0A6B34, #05451F) !important; border: 0 !important; box-shadow: 0 8px 20px rgba(10,107,52,.25) !important; }
        .divider::before, .divider::after { background: #EAE7DF !important; }

        /* ===== Step-by-step registration: big, simple, thumb-friendly ===== */
        .wz { font-size: 18px; }
        .wz-q { font-size: 1.25rem; font-weight: 800; color: #05451F; margin: 4px 0 12px; line-height: 1.35; font-family: 'Catamaran','Plus Jakarta Sans',sans-serif; }
        .wz input:not([type="checkbox"]):not([type="file"]), .wz select { height: 60px !important; font-size: 1.15rem !important; padding: 0 16px !important; border-radius: 14px !important; width: 100%; box-sizing: border-box; }
        .wz label { font-size: .95rem; margin-bottom: 6px; }
        .wz-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .wz-grid.two { grid-template-columns: 1fr 1fr; }
        .wz-opt { min-height: 64px; border-radius: 16px; border: 2px solid #EAE7DF; background: #fff; color: #161816; font-size: 1.1rem; font-weight: 800; cursor: pointer; font-family: inherit; padding: 8px; }
        .wz-opt.on { border-color: #0A6B34; background: #E8F5EE; color: #05451F; box-shadow: 0 0 0 3px rgba(10,107,52,.15); }
        .wz-note { margin-top: 8px; font-size: .9rem; font-weight: 600; color: #6B7169; }
        .wz-note.ok { color: #0A6B34; } .wz-note.bad { color: #991B1B; } .wz-note.warn { color: #B8862B; }
        .wz-nav { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-top: 26px; }
        .wz-next { flex: 1; min-height: 58px; border: 0; border-radius: 999px; background: linear-gradient(135deg,#0A6B34,#05451F); color: #fff; font-size: 1.1rem; font-weight: 800; cursor: pointer; font-family: inherit; box-shadow: 0 8px 20px rgba(10,107,52,.25); padding: 0 22px; }
        .wz-next:disabled { opacity: .6; }
        .wz-back { min-height: 58px; border: 2px solid #EAE7DF; border-radius: 999px; background: #fff; color: #05451F; font-size: 1rem; font-weight: 800; cursor: pointer; font-family: inherit; padding: 0 20px; }
        .wz-lang { border: 1px solid #0A6B34; background: #fff; color: #0A6B34; border-radius: 999px; padding: 7px 14px; font-weight: 800; cursor: pointer; font-family: inherit; font-size: .9rem; }
        .wz-more { margin-top: 18px; } .wz-more summary { cursor: pointer; font-weight: 800; color: #0A6B34; font-size: 1rem; }
        .wz-check { display: flex; gap: 10px; align-items: flex-start; margin-top: 12px; font-size: .95rem; line-height: 1.45; color: #4B5A50; }
        .wz-check input { width: 22px !important; height: 22px !important; flex: 0 0 22px; margin-top: 2px; accent-color: #0A6B34; }
        .wz-help { margin-top: 22px; padding-top: 16px; border-top: 1px dashed #EAE7DF; text-align: center; }
        .wz-help > button { border: 2px solid #B8862B; background: #FFF9EB; color: #7A5A12; font-weight: 800; border-radius: 999px; padding: 12px 18px; cursor: pointer; font-family: inherit; font-size: 1rem; }
        .wz-help div { text-align: left; }
      `}</style>

      <div className="auth-body">
        <section className="panel">
          <header className="brand">
            <h1>{brand.short}</h1>
            <p>Find Your Life Partner</p>
          </header>

          <div className="glass-card">
            <div className="tabs">
              <Link to="/login" className="tab">Login</Link>
              <button className="tab active" type="button">Register</button>
            </div>
            
            <h2>Create Your Account</h2>
            <p className="intro">Join thousands of people looking for their life partner.</p>
            
            {/* ===== Step-by-step registration (one question per screen, Tamil / English) ===== */}
            <div className="wz" data-vg-skip="1">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: "#05451F" }}>{L("step")} {step + 1}/{STEPS}</div>
                <button type="button" onClick={toggleLang} className="wz-lang">{lang === "ta" ? "English" : "தமிழ்"}</button>
              </div>
              <div style={{ height: 8, background: "#EAE7DF", borderRadius: 8, overflow: "hidden", marginBottom: 18 }}>
                <div style={{ width: `${((step + 1) / STEPS) * 100}%`, height: "100%", background: "linear-gradient(90deg,#0A6B34,#B8862B)", transition: "width .25s" }} />
              </div>

              <form onSubmit={(e) => { if (step < STEPS - 1) { e.preventDefault(); goNext(); } else handleSubmit(e); }}>
                {step === 0 ? (
                  <div>
                    <div className="wz-q">{L("q_for")}</div>
                    <div className="wz-grid">
                      {PROFILE_FOR.map((v) => (
                        <button key={v} type="button" className={"wz-opt" + (form.profile_for === v ? " on" : "")} onClick={() => { onProfileFor(v); }}>{PF_LABEL[v][lang]}</button>
                      ))}
                    </div>
                    <details className="wz-more">
                      <summary>{L("quick_title")}</summary>
                      <div style={{ marginTop: 10 }}><QuickFill communities={communities} onFill={onQuickFill} /></div>
                    </details>
                  </div>
                ) : null}

                {step === 1 ? (
                  <div>
                    <div className="wz-q">{form.profile_for === "Myself" ? L("q_name_me") : L("q_name_other")}</div>
                    <input type="text" placeholder={L("ph_name")} value={form.name} style={hl("name")} onChange={(e) => update("name", e.target.value)} autoFocus />
                    <div className="wz-q" style={{ marginTop: 22 }}>{L("q_gender")}</div>
                    <div className="wz-grid two">
                      <button type="button" className={"wz-opt" + (form.gender === "male" ? " on" : "")} onClick={() => update("gender", "male")}>👨 {L("male")}</button>
                      <button type="button" className={"wz-opt" + (form.gender === "female" ? " on" : "")} onClick={() => update("gender", "female")}>👩 {L("female")}</button>
                    </div>
                  </div>
                ) : null}

                {step === 2 ? (
                  <div>
                    <div className="wz-q">{L("q_dob")}</div>
                    <input type="date" value={form.dob} max={new Date().toISOString().slice(0, 10)} style={hl("dob")} onChange={(e) => { update("dob", e.target.value); setHints((h) => ({ ...h, dob: "" })); }} />
                    {form.dob ? (ageNow < 21 ? <div className="wz-note bad">{L("age")} {ageNow} — {L("min_age")}</div> : <div className="wz-note ok">✓ {L("age")} {ageNow}</div>) : hints.dob ? <div className="wz-note warn">{hints.dob}</div> : <div className="wz-note">{L("dob_help")}</div>}
                  </div>
                ) : null}

                {step === 3 ? (
                  <div>
                    <div className="wz-q">{L("q_comm")}</div>
                    <select value={form.community} style={hl("community")} onChange={(e) => update("community", e.target.value)}>
                      <option value="">{L("select")}</option>
                      {communities.map((c) => <option key={c.slug} value={c.slug}>{c.emoji || "👥"} {c.name}</option>)}
                    </select>
                    <details className="wz-more" open={!!(filled.marital_status || filled.religion || filled.mother_tongue)}>
                      <summary>{L("more")}</summary>
                      <div style={{ marginTop: 12 }}>
                        <label>{L("marital")}</label>
                        <select value={form.marital_status} style={hl("marital_status")} onChange={(e) => update("marital_status", e.target.value)}>{["Never Married", "Divorced", "Widowed", "Awaiting Divorce"].map((x) => <option key={x}>{x}</option>)}</select>
                        <label style={{ marginTop: 12 }}>{L("religion")}</label>
                        <select value={form.religion} style={hl("religion")} onChange={(e) => update("religion", e.target.value)}>{["Hindu", "Christian", "Muslim", "Other"].map((x) => <option key={x}>{x}</option>)}</select>
                        <label style={{ marginTop: 12 }}>{L("tongue")}</label>
                        <select value={form.mother_tongue} style={hl("mother_tongue")} onChange={(e) => update("mother_tongue", e.target.value)}>{["Tamil", "Telugu", "Malayalam", "Kannada", "Hindi", "English", "Other"].map((x) => <option key={x}>{x}</option>)}</select>
                      </div>
                    </details>
                  </div>
                ) : null}

                {step === 4 ? (
                  <div>
                    <div className="wz-q">{L("q_mobile")}</div>
                    <input type="tel" inputMode="numeric" maxLength="10" placeholder="9876543210" value={form.mobile} style={hl("mobile")} onChange={(e) => update("mobile", e.target.value.replace(/\D/g, ""))} autoFocus />
                    {form.mobile && form.mobile.length < 10 ? <div className="wz-note warn">{form.mobile.length}/10</div> : form.mobile.length === 10 ? <div className="wz-note ok">✓ OK</div> : null}
                    <div className="wz-q" style={{ marginTop: 22 }}>{L("q_email")}</div>
                    <input type="email" inputMode="email" placeholder="you@example.com" value={form.email} style={hl("email")} onChange={(e) => update("email", e.target.value)} />
                    <div className="wz-note">{L("email_help")}</div>
                  </div>
                ) : null}

                {step === 5 ? (
                  <div>
                    <div className="wz-q">{L("q_pass")}</div>
                    <input type={showPassword ? "text" : "password"} placeholder={L("ph_pass")} value={form.password} onChange={(e) => update("password", e.target.value)} />
                    {pw ? <div style={{ marginTop: 8 }}><div style={{ display: "flex", gap: 4 }}>{[1, 2, 3].map((i) => <span key={i} style={{ flex: 1, height: 6, borderRadius: 4, background: pwScore >= i ? (pwScore === 1 ? "#B91C1C" : pwScore === 2 ? "#B8862B" : "#0A6B34") : "#EAE7DF" }} />)}</div></div> : null}
                    <input type={showPassword ? "text" : "password"} placeholder={L("ph_pass2")} value={form.confirmPassword} onChange={(e) => update("confirmPassword", e.target.value)} style={{ marginTop: 12 }} />
                    {form.confirmPassword ? (form.confirmPassword === form.password ? <div className="wz-note ok">✓ {L("match")}</div> : <div className="wz-note bad">{L("nomatch")}</div>) : <div className="wz-note">{L("pass_help")}</div>}
                    <label className="wz-check"><input type="checkbox" checked={showPassword} onChange={(e) => setShowPassword(e.target.checked)} /> {L("show_pass")}</label>

                    <div className="wz-q" style={{ marginTop: 20 }}>📜 {L("q_horo")}</div>
                    <input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={(e) => setHoroFile((e.target.files && e.target.files[0]) || null)} style={{ height: "auto", padding: "12px", fontSize: 14 }} />
                    <div className="wz-note">{horoFile ? `✓ ${horoFile.name}` : L("horo_help")}</div>

                    <label className="wz-check" style={{ marginTop: 16 }}><input type="checkbox" checked={form.terms} onChange={(e) => update("terms", e.target.checked)} /> <span>{L("terms")}</span></label>
                  </div>
                ) : null}

                <div style={{ display: step === STEPS - 1 ? "block" : "none" }}>
                  {TURNSTILE_SITE_KEY && <div ref={captchaBoxRef} style={{ margin: "12px 0", minHeight: 65, display: "flex", justifyContent: "center", overflow: "hidden" }} />}
                </div>

                <div className="wz-nav">
                  {step > 0 ? <button type="button" className="wz-back" onClick={goBack}>← {L("back")}</button> : <span />}
                  {step < STEPS - 1
                    ? <button type="button" className="wz-next" onClick={goNext}>{L("next")} →</button>
                    : <button className="wz-next" type="submit" disabled={loading}>{loading ? L("creating") : L("create") + " 💍"}</button>}
                </div>
              </form>

              <div className="wz-help">
                {!helpOpen ? <button type="button" onClick={() => setHelpOpen(true)}>🙋 {L("help_btn")}</button> : (
                  <div>
                    <div style={{ fontWeight: 800, color: "#05451F", marginBottom: 8 }}>{L("help_title")}</div>
                    <input type="text" placeholder={L("ph_name")} value={help.name} onChange={(e) => setHelp({ ...help, name: e.target.value })} />
                    <input type="tel" inputMode="numeric" maxLength="10" placeholder={L("q_mobile")} value={help.mobile} onChange={(e) => setHelp({ ...help, mobile: e.target.value.replace(/\D/g, "") })} style={{ marginTop: 10 }} />
                    <button type="button" className="wz-next" style={{ marginTop: 12, width: "100%" }} onClick={sendHelp} disabled={helpBusy}>{helpBusy ? "…" : L("help_send")}</button>
                    {helpMsg ? <div className="wz-note ok" style={{ marginTop: 8 }}>{helpMsg}</div> : null}
                  </div>
                )}
              </div>
            </div>
            
            <p className="switch-copy">Already have an account? <Link to="/login">Login</Link></p>
          </div>
        </section>
      </div>
    </>
  );
}

export default Register;
