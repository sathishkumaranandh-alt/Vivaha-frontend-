import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import supabase from "../supabaseClient";
import { useCommunities } from "../utils/communities";
import {
  PremiumHeader, PremiumBanners, PremiumBrowse, PremiumNewToday, PremiumMatches,
  PremiumWhy, PremiumStories, PremiumSteps, PremiumCta, PremiumFloatNotice,
} from "../components/HomePremium";
import { apiFetch } from "../utils/api";
import { toast } from "../utils/toast";

const CACHE_KEY = "vivaha_home_settings_v1";

// Bundled hero (public/hero-sunset.jpg). Used when the admin has not uploaded their own picture
// (an old Unsplash default saved in settings also counts as "not uploaded").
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

// Fixed palette: Home always looks the same (green + yellow), whatever the Admin Site Theme is.
const HOME_FIXED_VARS = {
  "--vg-text": "#183b2a",
  "--vg-text-rgb": "24,59,42",
  "--vg-muted": "#66796d",
  "--vg-accent": "#087344",
  "--vg-accent-rgb": "8,115,68",
  "--vg-accent-hover": "#075c37",
  "--vg-accent-dark": "#064a2b",
  "--vg-accent-soft": "#e5f2e9",
  "--vg-gold": "#b78335",
  "--vg-brand": "linear-gradient(135deg,#0a8548,#064a2b)",
  "--vg-glass": "rgba(255,255,255,.78)",
  "--vg-glass-in": "rgba(255,255,255,.68)",
  "--vg-soft": "#fff7f4",
  "--vg-pop": "#ffffff",
  "--vg-border": "#eadbd4",
  "--vg-bg-base": "#fff9f7",
  "--vg-placeholder": "#8a948d",
};

function Home() {
  const navigate = useNavigate();
  const { communities } = useCommunities();
  const [featured, setFeatured] = useState([]);
  const [stories, setStories] = useState([]);
  const [settings, setSettings] = useState(getCachedSettings);
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [busy, setBusy] = useState(false);

  // age is left empty on purpose: the home search only filters by what the visitor typed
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
    setBusy(true);
    try {
      const res = await apiFetch("/interests/send", {
        method: "POST",
        body: JSON.stringify({ receiver_id: profile.id, type: "interest" }),
      });
      if (res.ok) {
        toast.success("💌 Interest sent!");
      } else {
        const e = await res.json().catch(() => ({}));
        toast.error(e.error || `Failed (${res.status})`);
      }
    } catch (err) {
      console.error("Like error:", err);
      toast.error("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    const handler = () => setSettings(getCachedSettings());
    window.addEventListener("theme-refresh", handler);
    return () => window.removeEventListener("theme-refresh", handler);
  }, []);

  useEffect(() => {
    async function load() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        setCurrentUser(user || null);

        if (user) {
          try {
            const myRes = await apiFetch(`/profile/${user.id}`);
            if (myRes.ok) {
              const myData = await myRes.json();
              setUserProfile(myData.profile || null);
            }
          } catch {}
        }

        // allSettled: one slow/failed request must not stop the others from showing
        const settle = (r) => (r.status === "fulfilled" ? r.value : null);
        const [settingsRes, featuredRes, storiesRes] = (await Promise.allSettled([
          apiFetch(`/settings`),
          apiFetch(`/profile/search`),
          apiFetch(`/success-stories`),
        ])).map(settle);

        if (settingsRes && settingsRes.ok) {
          const data = await settingsRes.json();
          const merged = { ...DEFAULTS, ...(data.settings || {}) };
          setSettings(merged);
          try {
            localStorage.setItem(CACHE_KEY, JSON.stringify(merged));
          } catch {}
        }

        if (featuredRes && featuredRes.ok) {
          const data = await featuredRes.json();
          const all = data.results || [];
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

  // Logged-in members see profiles of the opposite gender first
  const matches = (() => {
    const myGender = ((userProfile && userProfile.gender) || "").toLowerCase();
    if (!currentUser || !myGender) return featured;
    const opposite = myGender === "male" ? "female" : "male";
    const list = featured.filter((p) => (p.gender || "").toLowerCase() === opposite);
    return list.length > 0 ? list : featured;
  })();

  // which gender the Search links should show: members see the opposite gender, visitors use the Bride/Groom switch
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
      style={{
        minHeight: "100vh",
        width: "100%",
        boxSizing: "border-box",
        fontFamily: "'Inter', sans-serif",
        color: "#1C1C1C",
        background: "linear-gradient(180deg,#fff9f7 0%,#fffdf9 55%,#f7fbf6 100%)",
        ...HOME_FIXED_VARS,
      }}
    >
      <PremiumHeader
        currentUser={currentUser}
        settings={settings}
        heroSearch={heroSearch}
        setHeroSearch={setHeroSearch}
        onSearch={handleHeroSearch}
      />
      <PremiumBanners isLoggedIn={!!currentUser} heroImage={pickHeroImage(settings.home_hero_image)} gender={searchGender} />
      <PremiumBrowse communities={communities} settings={settings} gender={searchGender} />
      <PremiumNewToday profiles={featured} />
      <PremiumMatches profiles={matches} onLike={handleLike} busy={busy} isLoggedIn={!!currentUser} gender={searchGender} />
      <PremiumWhy />
      <PremiumStories stories={stories} />
      <PremiumSteps />
      <PremiumCta isLoggedIn={!!currentUser} />
      <PremiumFloatNotice settings={settings} />
    </div>
  );
}

export default Home;
