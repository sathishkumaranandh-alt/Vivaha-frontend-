import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import supabase from "../supabaseClient";
import { useCommunities } from "../utils/communities";
import {
  PremiumHeader, PremiumStats, PremiumBanners, PremiumBrowse, PremiumNewToday, PremiumRecommended, PremiumMatches,
  PremiumWhy, PremiumStories, PremiumSteps, PremiumCta, PremiumFloatNotice, PremiumTabBar,
} from "../components/HomePremium";
import { apiFetch } from "../utils/api";
import { toast } from "../utils/toast";
import { useBrand } from "../utils/brand";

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

// Fixed palette: Home always looks the same (Deltawedds Elite green + gold),
// whatever the Admin Site Theme is.
const HOME_FIXED_VARS = {
  "--vg-text": "#14201A",
  "--vg-text-rgb": "20,32,26",
  "--vg-muted": "#6B756F",
  "--vg-accent": "#0E7A38",
  "--vg-accent-rgb": "14,122,56",
  "--vg-accent-hover": "#0A5C28",
  "--vg-accent-dark": "#0A5C28",
  "--vg-accent-soft": "#F3F4F3",
  "--vg-gold": "#B8862B",
  "--vg-brand": "linear-gradient(135deg,#14903F,#0A5C28)",
  "--vg-glass": "#ffffff",
  "--vg-glass-in": "#ffffff",
  "--vg-soft": "#ffffff",
  "--vg-pop": "#ffffff",
  "--vg-border": "#E8E8E8",
  "--vg-bg-base": "#FFFFFF",
  "--vg-placeholder": "#8A938C",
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

  // lets HomePremium's CSS restyle the site nav + footer on the Home page only
  useEffect(() => {
    document.documentElement.classList.add("hv-on");
    return () => document.documentElement.classList.remove("hv-on");
  }, []);

  useEffect(() => {
    const handler = () => setSettings(getCachedSettings());
    window.addEventListener("theme-refresh", handler);
    return () => window.removeEventListener("theme-refresh", handler);
  }, []);

  // pick up admin changes when the visitor returns to this tab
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
              setRecommendations(recData.recommendations || []);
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

        // allSettled: one slow/failed request must not stop the others from showing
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
      data-vg-skip="1"
      style={{
        minHeight: "100vh",
        width: "100%",
        boxSizing: "border-box",
        fontFamily: "'Inter', sans-serif",
        color: "#14201A",
        backgroundColor: "transparent",
        backgroundImage: "linear-gradient(#ffffff, #ffffff)",
        ...HOME_FIXED_VARS,
      }}
    >
      <PremiumHeader
        settings={settings}
        heroImage={pickHeroImage(settings.home_hero_image)}
        heroSearch={heroSearch}
        setHeroSearch={setHeroSearch}
        onSearch={handleHeroSearch}
      />
      {settings.home_show_stats !== "false" && <PremiumStats />}
      <PremiumBanners isLoggedIn={!!currentUser} gender={searchGender} />
      <PremiumBrowse communities={communities} settings={settings} gender={searchGender} />
      <PremiumRecommended profiles={recommendations} />
      <PremiumMatches profiles={matches} onLike={handleLike} busy={busy} isLoggedIn={!!currentUser} gender={searchGender} />
      <PremiumNewToday profiles={featured} />
      <PremiumWhy />
      <PremiumStories stories={stories} />
      <PremiumSteps />
      <PremiumCta isLoggedIn={!!currentUser} name={brand.name} />
      <PremiumFloatNotice settings={settings} />
      <PremiumTabBar isLoggedIn={!!currentUser} />
    </div>
  );
}

export default Home;
    
