import React, { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import supabase from "../supabaseClient";
import { useCommunities } from "../utils/communities";
import {
  PremiumHeader, PremiumStats, PremiumBanners, PremiumCommunity, PremiumCity, PremiumFeatured, PremiumRecommended, PremiumMatches,
  PremiumWhy, PremiumStories, PremiumSteps, PremiumCta, PremiumFloatNotice, PremiumTabBar, PremiumAges, PremiumFooter, PremiumPad,
  PremiumLiveTicker, PremiumMuhurtham, PremiumRasi, PremiumThermometer, PremiumRasiSummary, PremiumMatchOfDay, DARK_CSS,
} from "../components/HomePremium";
import { orderedSectionIds, isSectionOn } from "../utils/homeSections";
import { PremiumSpotlight, NearbyRadar } from "../components/HomeNearby";
import { apiFetch } from "../utils/api";
import { toast } from "../utils/toast";
import { useBrand } from "../utils/brand";

const CACHE_KEY = "vivaha_home_settings_v1";
// Each Home section fades / slides in once as it scrolls into view (instant when the browser has no IntersectionObserver)
function Reveal({ children }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (typeof IntersectionObserver === "undefined") {
      setOn(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setOn(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px 12% 0px", threshold: 0.01 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`hv-rv${on ? " on" : ""}`}>
      {children}
    </div>
  );
}

const DEFAULT_HERO_IMAGE = "/deltawedds-hero.webp";
const pickHeroImage = (v) => (!v || /images\.unsplash\.com/i.test(v) ? DEFAULT_HERO_IMAGE : v);

const fmtCount = (n) => {
  const v = Number(n) || 0;
  if (v >= 1000) return `${String(Math.floor(v / 100) / 10).replace(/\.0$/, "")}K+`;
  return String(v);
};

const DEFAULTS = {
  home_title: "Find Your Perfect Life Partner",
  home_tamil_subtitle: "நம் பாரம்பரியம்... உங்கள் வாழ்க்கைத் துணைக்கு...",
};

function getCachedSettings() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return DEFAULTS;
    return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch {
    return DEFAULTS;
  }
}

const HOME_FIXED_VARS = {
  "--vg-text": "#161816",
  "--vg-text-rgb": "22,24,22",
  "--vg-muted": "#6B7169",
  "--vg-accent": "#0A6B34",
  "--vg-accent-rgb": "10,107,52",
  "--vg-accent-hover": "#05451F",
  "--vg-accent-dark": "#05451F",
  "--vg-accent-soft": "#E8F5EE",
  "--vg-gold": "#B8862B",
  "--vg-brand": "#0A6B34",
  "--vg-glass": "#FFFFFF",
  "--vg-glass-in": "#FFFFFF",
  "--vg-soft": "#F4F2EE",
  "--vg-pop": "#FFFFFF",
  "--vg-border": "#EAE7DF",
  "--vg-bg-base": "#FFFFFF",
  "--vg-placeholder": "#9A9A9A",
};

const isRealProfile = (p) => {
  if (!p || !p.id || p.hidden_by_owner) return false;
  const nm = String(p.name || p.full_name || "").toLowerCase();
  if (/(alvq|course|demo|test user|dummy)/i.test(nm)) return false;
  return true;
};

function Home() {
  const navigate = useNavigate();
  const brand = useBrand();
  const { communities } = useCommunities();
  const [featured, setFeatured] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [stories, setStories] = useState([]);
  const [settings, setSettings] = useState(getCachedSettings);
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [sentIds, setSentIds] = useState([]);
  const [liveStats, setLiveStats] = useState(null);
  const [poruthamPick, setPoruthamPick] = useState(null);

  const [heroSearch, setHeroSearch] = useState({
    lookingFor: "female",
    age: "",
    location: "",
    community: "",
  });

  const handleLike = async (profile) => {
    if (!currentUser) {
      navigate("/login");
      return;
    }
    if (busyId || sentIds.includes(profile.id)) return;
    setBusyId(profile.id);
    try {
      const res = await apiFetch("/interests/send", {
        method: "POST",
        body: JSON.stringify({ receiver_id: profile.id, type: "interest" }),
      });
      if (res.ok) {
        setSentIds((prev) => [...prev, profile.id]);
        toast.success("💌 Interest sent!");
      } else {
        const e = await res.json().catch(() => ({}));
        toast.error(e.error || `Failed (${res.status})`);
      }
    } catch (err) {
      console.error("Like error:", err);
      toast.error("Network error. Please try again.");
    } finally {
      setBusyId(null);
    }
  };

  useEffect(() => {
    document.documentElement.classList.add("hv-on");
    return () => document.documentElement.classList.remove("hv-on");
  }, []);

  // 🌙 Light / Dark toggle (remembered on this device)
  const [dark, setDark] = useState(() => { try { return localStorage.getItem("vg_home_dark") === "1"; } catch { return false; } });
  useEffect(() => {
    document.documentElement.classList.toggle("hv-dark", dark);
    return () => document.documentElement.classList.remove("hv-dark");
  }, [dark]);
  const toggleDark = () => setDark((d) => { const n = !d; try { localStorage.setItem("vg_home_dark", n ? "1" : "0"); } catch { /* ignore */ } return n; });

  useEffect(() => {
    const handler = () => setSettings(getCachedSettings());
    window.addEventListener("theme-refresh", handler);
    return () => window.removeEventListener("theme-refresh", handler);
  }, []);

  useEffect(() => {
    const refresh = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const r = await apiFetch(`/settings?t=${Date.now()}`);
        if (r.ok) {
          const d = await r.json();
          const merged = { ...DEFAULTS, ...(d.settings || {}) };
          setSettings(merged);
          try { localStorage.setItem(CACHE_KEY, JSON.stringify(merged)); } catch {}
        }
      } catch {}
    };
    document.addEventListener("visibilitychange", refresh);
    return () => document.removeEventListener("visibilitychange", refresh);
  }, []);

  useEffect(() => {
    async function load() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        setCurrentUser(user || null);

        let oppositeGender = "";
        if (user) {
          try {
            const recRes = await apiFetch(`/profile/recommendations/${user.id}`);
            if (recRes.ok) {
              const recData = await recRes.json();
              setRecommendations((recData.recommendations || []).filter(isRealProfile));
            }
          } catch (recErr) {
            console.warn("Home recommendations unavailable:", recErr);
          }
          try {
            const myRes = await apiFetch(`/profile/${user.id}`);
            if (myRes.ok) {
              const myData = await myRes.json();
              setUserProfile(myData.profile || null);
              const g = String((myData.profile && myData.profile.gender) || "").toLowerCase();
              if (g === "male") oppositeGender = "female"; else if (g === "female") oppositeGender = "male";
            }
          } catch {}
        }

        const settle = (r) => (r.status === "fulfilled" ? r.value : null);
        const [settingsRes, featuredRes, storiesRes, statsRes] = (await Promise.allSettled([
          apiFetch(`/settings?t=${Date.now()}`),
          apiFetch(`/profile/search?allCommunities=true${oppositeGender ? `&gender=${oppositeGender}` : ""}`), // featured = every community
          apiFetch(`/success-stories`),
          apiFetch(`/public-stats`),
        ])).map(settle);

        if (statsRes && statsRes.ok) {
          try {
            const sd = await statsRes.json();
            if (sd && typeof sd.members === "number") setLiveStats(sd);
          } catch {}
        }

        if (settingsRes && settingsRes.ok) {
          const data = await settingsRes.json();
          const merged = { ...DEFAULTS, ...(data.settings || {}) };
          setSettings(merged);
          try { localStorage.setItem(CACHE_KEY, JSON.stringify(merged)); } catch {}
        }

        if (featuredRes && featuredRes.ok) {
          const data = await featuredRes.json();
          const all = (data.results || []).filter(isRealProfile);
          all.sort((a, b) => {
            if (a.is_boosted && !b.is_boosted) return -1;
            if (!a.is_boosted && b.is_boosted) return 1;
            if (a.is_verified && !b.is_verified) return -1;
            if (!a.is_verified && b.is_verified) return 1;
            return 0;
          });
          setFeatured(all.slice(0, 12));
        }

        if (storiesRes && storiesRes.ok) {
          const storyData = await storiesRes.json();
          setStories((storyData.stories || []).slice(0, 8));
        }
      } catch (err) {
        console.error("Home load error:", err);
      }
    }
    load();
  }, []);

  const matches = useMemo(() => {
    const myGender = ((userProfile && userProfile.gender) || "").toLowerCase();
    if (!currentUser || !myGender) return featured;
    const opposite = myGender === "male" ? "female" : "male";
    // Matches (and Today's special match / porutham) come ONLY from the member's own community.
    // The "Featured" lists below still show every community.
    const myCommunity = String((userProfile && userProfile.community) || "").trim().toLowerCase();
    return featured.filter((p) => (p.gender || "").toLowerCase() === opposite && (!myCommunity || String(p.community || "").trim().toLowerCase() === myCommunity));
  }, [currentUser, userProfile, featured]);

  const myGender = ((userProfile && userProfile.gender) || "").toLowerCase();
  const searchGender = currentUser && myGender ? (myGender === "male" ? "female" : "male") : heroSearch.lookingFor;

  // REAL 10-Porutham between the logged-in member and the top matches (picks the best score)
  useEffect(() => {
    let alive = true;
    setPoruthamPick(null);
    if (!currentUser || !userProfile || !userProfile.rasi || !userProfile.nakshatra) return undefined;
    const seen = new Set();
    const pool = [...recommendations, ...matches].filter((p) => p && p.id && !seen.has(p.id) && seen.add(p.id)).slice(0, 5);
    if (pool.length === 0) return undefined;
    (async () => {
      const results = await Promise.allSettled(pool.map(async (p) => {
        const r = await apiFetch(`/profile/porutham/${p.id}`);
        if (!r.ok) return null;
        const d = await r.json();
        return d && d.available ? { profile: p, data: d } : null;
      }));
      const ok = results.map((r) => (r.status === "fulfilled" ? r.value : null)).filter(Boolean);
      if (!alive || ok.length === 0) return;
      ok.sort((a, b) => b.data.score - a.data.score);
      setPoruthamPick(ok[0]);
    })();
    return () => { alive = false; };
  }, [currentUser, userProfile, recommendations, matches]);

  // Stats bar: live database counts (Admin → "Use Live Data") or the numbers the admin typed. Nothing else.
  const statsItems = useMemo(() => {
    if (settings.home_stats_live === "true" && liveStats) {
      return [
        { v: fmtCount(liveStats.members), l: "Members" },
        { v: fmtCount(liveStats.verified), l: "Verified" },
        { v: fmtCount(liveStats.stories), l: "Success Stories" },
      ].filter((x) => x.v !== "0");
    }
    return [1, 2, 3, 4]
      .map((i) => ({ v: String(settings[`home_stat${i}_v`] || "").trim(), l: String(settings[`home_stat${i}_l`] || "").trim() }))
      .filter((x) => x.v && x.l);
  }, [settings, liveStats]);

  // Ticker: lines typed by the admin, otherwise real success stories / real member count
  const tickerItems = useMemo(() => {
    const lines = String(settings.home_ticker || "").split(/\r?\n/).map((t) => t.trim()).filter(Boolean).slice(0, 12);
    if (lines.length > 0) return lines;
    const out = [];
    stories.slice(0, 4).forEach((s) => { if (s.couple_names) out.push(`💍 ${s.couple_names} found their match`); });
    if (liveStats && liveStats.members > 0) out.push(`✨ ${fmtCount(liveStats.members)} members on ${brand.short || brand.name}`);
    return out;
  }, [settings.home_ticker, stories, liveStats, brand.short, brand.name]);

  const motdMatch = poruthamPick ? poruthamPick.profile : (recommendations[0] || matches[0] || null);

  const tv = (k, d) => { const v = String(settings[`home_t_${k}`] || "").trim(); return /^#[0-9a-f]{6}$/i.test(v) ? v : d; };
  const pageBg = dark ? "#0A0A0A" : "#FFFFFF";
  const pageInk = dark ? "#F5F5F4" : tv("ink", "#161816");
  const themeVars = {
    ...HOME_FIXED_VARS,
    ...(dark ? { "--vg-accent": "#10B981", "--vg-brand": "#10B981", "--vg-accent-dark": "#34D399", "--vg-accent-soft": "rgba(16,185,129,.14)", "--vg-glass": "#141414", "--vg-glass-in": "#1A1A1A", "--vg-soft": "#1A1A1A", "--vg-pop": "#141414", "--vg-border": "#262626" } : {}),
    "--vg-text": pageInk,
    "--vg-muted": dark ? "#9CA3AF" : tv("muted", HOME_FIXED_VARS["--vg-muted"]),
    "--vg-accent": dark ? "#10B981" : tv("brand", HOME_FIXED_VARS["--vg-accent"]),
    "--vg-brand": dark ? "#10B981" : tv("brand", HOME_FIXED_VARS["--vg-brand"]),
    "--vg-bg-base": pageBg,
  };

  const sectionNodes = {
    ticker: <PremiumLiveTicker items={tickerItems} />,
    quick: <PremiumBanners isLoggedIn={!!currentUser} gender={searchGender} />,
    stats: <PremiumStats items={statsItems} />,
    muhurtham: <PremiumMuhurtham settings={settings} />,
    ages: <PremiumAges gender={searchGender} />,
    community: <PremiumCommunity communities={communities} settings={settings} gender={searchGender} />,
    city: <PremiumCity settings={settings} gender={searchGender} />,
    nearby: <NearbyRadar me={userProfile} gender={searchGender} isLoggedIn={!!currentUser} />,
    premium: <PremiumSpotlight profiles={featured} gender={searchGender} />,
    rasi: <PremiumRasi gender={searchGender} />,
    recommended: <PremiumRecommended profiles={recommendations} />,
    matches: (
      <PremiumMatches
        profiles={matches}
        onLike={handleLike}
        busyId={busyId}
        sentIds={sentIds}
        isLoggedIn={!!currentUser}
        gender={searchGender}
      />
    ),
    thermo: poruthamPick ? <PremiumThermometer data={poruthamPick.data} me={userProfile} partner={poruthamPick.profile} /> : null,
    jathagam: <PremiumRasiSummary profile={userProfile} isLoggedIn={!!currentUser} />,
    featured: <PremiumFeatured profiles={featured} gender={searchGender} />,
    motd: currentUser && motdMatch ? (
      <PremiumMatchOfDay me={userProfile} match={motdMatch} porutham={poruthamPick && poruthamPick.profile.id === motdMatch.id ? poruthamPick.data : null} onLike={handleLike} busyId={busyId} sentIds={sentIds} />
    ) : null,
    stories: <PremiumStories stories={stories} />,
    trust: <PremiumWhy />,
    steps: <PremiumSteps />,
    cta: <PremiumCta isLoggedIn={!!currentUser} />,
  };

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    params.append("gender", heroSearch.lookingFor);
    if (heroSearch.age) {
      const [min, max] = heroSearch.age.split("-");
      params.append("age_min", min);
      params.append("age_max", max);
    }
    if (!heroSearch.age) {
      // the search page would otherwise cut the list to 21-35
      params.append("age_min", "18");
      params.append("age_max", "60");
    }
    if (heroSearch.location) params.append("location", heroSearch.location.trim());
    if (heroSearch.community) params.append("community", heroSearch.community);
    // a typed city / community must not be limited to the viewer's own community
    if (!heroSearch.community) params.append("allCommunities", "true");
    navigate(`/search?${params.toString()}`);
  };

  return (
    <div
      className="hv"
      data-vg-skip="1"
      style={{
        minHeight: "100vh",
        width: "100%",
        boxSizing: "border-box",
        fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif",
        color: pageInk,
        backgroundColor: pageBg,
        ...themeVars,
      }}
    >
      <PremiumHeader
        settings={{ ...settings, brand_name: brand.name }}
        heroImage={pickHeroImage(settings.home_hero_image)}
        heroSearch={heroSearch}
        setHeroSearch={setHeroSearch}
        onSearch={handleHeroSearch}
      />
      {orderedSectionIds(settings)
        .filter((id) => isSectionOn(settings, id))
        .map((id) => (sectionNodes[id] ? <Reveal key={id}>{sectionNodes[id]}</Reveal> : null))}
      {isSectionOn(settings, "footer") && (
        <PremiumFooter isLoggedIn={!!currentUser} name={brand.name} settings={settings} communities={communities} />
      )}
      <PremiumPad />
      <PremiumFloatNotice settings={settings} />
      <PremiumTabBar isLoggedIn={!!currentUser} />
      <button
        type="button"
        className="hv-theme-btn"
        onClick={toggleDark}
        aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
        title={dark ? "Light theme" : "Dark theme"}
        style={{ position: "fixed", top: 76, right: 12, zIndex: 60, width: 40, height: 40, borderRadius: "50%", border: dark ? "1px solid #262626" : "1px solid #EAE7DF", background: dark ? "#1A1A1A" : "#FFFFFF", color: dark ? "#F3D37A" : "#B8862B", cursor: "pointer", fontSize: 18, lineHeight: 1, boxShadow: "0 6px 18px rgba(0,0,0,.18)" }}
      >
        {dark ? "☀" : "☾"}
      </button>
      {dark ? <style>{DARK_CSS}</style> : null}
    </div>
  );
}

export default Home;
