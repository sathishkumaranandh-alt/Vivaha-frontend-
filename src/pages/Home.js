import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import supabase from "../supabaseClient";
import { useCommunities } from "../utils/communities";
import {
  PremiumHeader, PremiumStats, PremiumBanners, PremiumBrowse, PremiumFeatured,
  PremiumRecommended, PremiumMatches, PremiumWhy, PremiumStories, PremiumSteps,
  PremiumCta, PremiumFloatNotice, PremiumTabBar, PremiumAges, PremiumFooter,
  PremiumLiveTicker, PremiumMuhurtham, PremiumRasi, PremiumThermometer,
  PremiumRasiSummary, PremiumPoruthamCalc, PremiumVoiceIntro, PremiumSuccessReels,
  PremiumMatchOfDay, PremiumMatchmakerChat,
} from "../components/HomePremium";
import { apiFetch } from "../utils/api";
import { toast } from "../utils/toast";
import { useBrand } from "../utils/brand";

const CACHE_KEY = "vivaha_home_settings_v1";
const DEFAULT_HERO_IMAGE = "/deltawedds-hero.webp";
const pickHeroImage = (v) => (!v || /images\.unsplash\.com/i.test(v) ? DEFAULT_HERO_IMAGE : v);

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
  "--vg-bg-base": "#FBF9F4",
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

  const [heroSearch, setHeroSearch] = useState({
    lookingFor: "female",
    age: "",
    location: "",
    community: "",
  });

  // Merge brand name into settings for the header logo
  const brandName = brand?.name || "Delaweededs";
  const effectiveSettings = useMemo(
    () => ({ ...settings, brand_name: settings.brand_name || brandName }),
    [settings, brandName]
  );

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
            }
          } catch {}
        }

        const settle = (r) => (r.status === "fulfilled" ? r.value : null);
        const [settingsRes, featuredRes, storiesRes] = (await Promise.allSettled([
          apiFetch(`/settings?t=${Date.now()}`),
          apiFetch(`/profile/search`),
          apiFetch(`/success-stories`),
        ])).map(settle);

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
    const list = featured.filter((p) => (p.gender || "").toLowerCase() === opposite);
    return list.length > 0 ? list : featured;
  }, [currentUser, userProfile, featured]);

  const myGender = ((userProfile && userProfile.gender) || "").toLowerCase();
  const searchGender = currentUser && myGender ? (myGender === "male" ? "female" : "male") : heroSearch.lookingFor;

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    params.append("gender", heroSearch.lookingFor);
    if (heroSearch.age) {
      const [min, max] = heroSearch.age.split("-");
      params.append("age_min", min);
      params.append("age_max", max);
    }
    if (heroSearch.location) params.append("location", heroSearch.location.trim());
    if (heroSearch.community) params.append("community", heroSearch.community);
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
        color: "#161816",
        backgroundColor: "#FBF9F4",
        ...HOME_FIXED_VARS,
      }}
    >
      <PremiumHeader
        settings={effectiveSettings}
        heroImage={pickHeroImage(settings.home_hero_image)}
        heroSearch={heroSearch}
        setHeroSearch={setHeroSearch}
        onSearch={handleHeroSearch}
      />
      <PremiumLiveTicker />
      <PremiumBanners isLoggedIn={!!currentUser} gender={searchGender} />
      {settings.home_show_stats !== "false" && <PremiumStats />}
      <PremiumMuhurtham />
      <PremiumAges gender={searchGender} />
      <PremiumBrowse communities={communities} settings={effectiveSettings} gender={searchGender} />
      <PremiumRasi gender={searchGender} />
      <PremiumRecommended profiles={recommendations} />
      <PremiumMatches
        profiles={matches}
        onLike={handleLike}
        busyId={busyId}
        sentIds={sentIds}
        isLoggedIn={!!currentUser}
        gender={searchGender}
      />
      <PremiumThermometer />
      <PremiumRasiSummary />
      <PremiumPoruthamCalc />
      <PremiumFeatured profiles={featured} gender={searchGender} />
      <PremiumVoiceIntro />
      <PremiumSuccessReels />
      <PremiumMatchOfDay />
      <PremiumMatchmakerChat />
      <PremiumWhy />
      <PremiumStories stories={stories} />
      <PremiumSteps />
      <PremiumCta isLoggedIn={!!currentUser} />
      <PremiumFooter isLoggedIn={!!currentUser} />
      <PremiumFloatNotice settings={effectiveSettings} />
      <PremiumTabBar isLoggedIn={!!currentUser} />
    </div>
  );
}

export default Home;
