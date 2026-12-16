import React, { useState, useEffect } from "react";
import supabase from "../supabaseClient";
import { useCommunities } from "../utils/communities";
import { PremiumFooter, FOOTER_CSS } from "./HomePremium";

const BACKEND_URL =
  process.env.REACT_APP_BACKEND_URL || "https://vivah-2rc8.onrender.com";

// Site-wide footer = the same footer as the Home page (one design everywhere).
function Footer() {
  const [settings, setSettings] = useState({});
  const [loggedIn, setLoggedIn] = useState(false);
  const { communities } = useCommunities();

  useEffect(() => {
    fetch(`${BACKEND_URL}/settings`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d && d.settings) setSettings(d.settings); })
      .catch(() => {});
    supabase.auth.getSession()
      .then(({ data }) => setLoggedIn(!!(data && data.session)))
      .catch(() => {});
  }, []);

  return (
    <div className="vg-foot-site" data-vg-skip="1" style={{ fontFamily: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif", color: "#161816" }}>
      <style>{FOOTER_CSS}</style>
      <PremiumFooter
        isLoggedIn={loggedIn}
        name={settings.site_name || "Deltawedds Matrimony"}
        settings={settings}
        communities={communities}
      />
    </div>
  );
}

export default Footer;
                                                          
