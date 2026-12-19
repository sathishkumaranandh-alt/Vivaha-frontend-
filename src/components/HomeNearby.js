// HomeNearby.js — Home sections: "Premium members" (metal cards) and "Nearby" (round radar of nearby cities)
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../utils/api";
import ProfileCard from "./ProfileCard";
import { matchCity, distanceKm, bearing, nearestCity } from "../utils/cities";

if (typeof document !== "undefined" && !document.getElementById("hv-nr-css")) {
  const st = document.createElement("style");
  st.id = "hv-nr-css";
  st.textContent = "@keyframes hvNrSweep{to{transform:rotate(360deg)}}@keyframes hvNrPulse{0%,100%{box-shadow:0 0 0 0 rgba(184,134,43,.5)}50%{box-shadow:0 0 0 10px rgba(184,134,43,0)}}@media (prefers-reduced-motion:reduce){.hv-nr-sweep,.hv-nr-me{animation:none !important}}";
  document.head.appendChild(st);
}

const TIER_RANK = { diamond: 3, platinum: 2, gold: 1 };
const TIER_COLOR = { diamond: "#A78BFA", platinum: "#D1D5DB", gold: "#F3D37A" };
const TIER_LABEL = { diamond: "Diamond", platinum: "Platinum", gold: "Gold" };
const tierOf = (p) => p.member_tier || (p.owner_is_paid ? "gold" : null);
const isReal = (p) => !!(p && p.id && !p.hidden_by_owner);
const firstName = (p) => String((p && p.name) || "Member").trim().split(/\s+/)[0];

/* ---------------- Premium members row ---------------- */
export function PremiumSpotlight({ profiles, gender }) {
  const list = useMemo(() => (profiles || [])
    .filter((p) => isReal(p) && tierOf(p))
    .sort((a, b) => (TIER_RANK[tierOf(b)] - TIER_RANK[tierOf(a)]) || ((b.is_online ? 1 : 0) - (a.is_online ? 1 : 0)))
    .slice(0, 12), [profiles]);
  if (list.length === 0) return null;
  const online = list.filter((p) => p.is_online).length;
  const to = `/search${gender ? `?gender=${gender}` : ""}`;
  return (
    <section className="hv-sec" data-vg-skip="1">
      <h2 className="hv-t">
        Premium Members
        {online > 0 ? <span style={{ marginLeft: 8, fontSize: 11, fontWeight: 800, color: "#0E8F57" }}>&#9679; {online} online</span> : null}
        <Link to={to}>See All &rarr;</Link>
      </h2>
      <div className="sw-wrap"><div className="sw">{list.map((p) => <div className="pf" key={p.id}><ProfileCard user={p} isMobile /></div>)}</div></div>
    </section>
  );
}

/* ---------------- Nearby radar ---------------- */
const RADII = [25, 50, 100, 200, 400];

function layout(items, radius) {
  let near = 0;   // same-city profiles are spread round the "You" dot instead of stacking on it
  const pts = items.map((it) => {
    let rr = Math.max(0.16, Math.min(1, it.d / radius));
    let ang = it.ang;
    if (it.d < 4) { ang = near * 2.399963; rr = 0.28 + (near % 3) * 0.08; near += 1; }
    return { id: it.p.id, x: Math.sin(ang) * rr, y: -Math.cos(ang) * rr };
  });
  for (let k = 0; k < 30; k++) {   // push overlapping avatars apart
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const dx = pts[j].x - pts[i].x, dy = pts[j].y - pts[i].y;
      const dist = Math.sqrt(dx * dx + dy * dy) || 0.001;
      if (dist < 0.17) { const push = (0.17 - dist) / 2; const ux = dx / dist, uy = dy / dist; pts[i].x -= ux * push; pts[i].y -= uy * push; pts[j].x += ux * push; pts[j].y += uy * push; }
    }
    pts.forEach((q) => { const m = Math.sqrt(q.x * q.x + q.y * q.y); if (m > 1) { q.x /= m; q.y /= m; } });
  }
  const out = {};
  pts.forEach((q) => { out[q.id] = q; });
  return out;
}

function Avatar({ p, size, ring }) {
  const has = p.photo_url && !String(p.photo_url).startsWith("data:image/svg");
  return (
    <span style={{ width: size, height: size, borderRadius: "50%", display: "block", boxSizing: "border-box", border: `2.5px solid ${ring}`, background: has ? `center/cover no-repeat url(${p.photo_url})` : "linear-gradient(135deg,#0A6B34,#05451F)", color: "#fff", fontWeight: 800, fontSize: size * 0.4, lineHeight: `${size - 5}px`, textAlign: "center", overflow: "hidden" }}>
      {has ? null : firstName(p).charAt(0).toUpperCase()}
    </span>
  );
}

// try every place-like field on a profile: location, city, district, native place ...
const placeOf = (p) => {
  if (!p) return null;
  const cf = p.custom_fields || {};
  const cands = [p.location, p.city, p.district, p.native_place, p.place, cf.place, cf.city, cf.district, cf.native_place, cf.location];
  for (const t of cands) { if (t) { const c = matchCity(t); if (c) return c; } }
  return matchCity(cands.filter(Boolean).join(" , "));
};

export function NearbyRadar({ me, gender, isLoggedIn }) {
  const [radius, setRadius] = useState(100);
  const [raw, setRaw] = useState([]);
  const [loading, setLoading] = useState(false);
  const [gps, setGps] = useState(null);
  const [sel, setSel] = useState(null);
  const [picked, setPicked] = useState(false);   // true once the member taps a distance chip
  const [msg, setMsg] = useState("");
  const myId = me && me.id;
  const home = useMemo(() => placeOf(me), [me]);
  const origin = gps || home;

  useEffect(() => {
    if (!isLoggedIn || !gender) return undefined;
    let dead = false;
    setLoading(true);
    Promise.all([1, 2, 3, 4].map((pg) => apiFetch(`/profile/search?gender=${gender}&page=${pg}`).then((r) => (r.ok ? r.json() : { results: [] })).catch(() => ({ results: [] }))))
      .then((pages) => { if (!dead) setRaw(pages.flatMap((d) => d.results || []).filter((p) => isReal(p) && p.id !== myId)); })
      .finally(() => { if (!dead) setLoading(false); });
    return () => { dead = true; };
  }, [isLoggedIn, gender, myId]);

  const items = useMemo(() => {
    if (!origin) return [];
    const seen = new Set();
    return raw.map((p) => {
      const c = placeOf(p);
      if (!c || seen.has(p.id)) return null;
      seen.add(p.id);
      return { p, city: c, d: distanceKm(origin, c), ang: bearing(origin, c) };
    }).filter(Boolean).sort((a, b) => a.d - b.d);
  }, [raw, origin]);

  // until the member picks a distance, open on the smallest ring that already holds at least 3 members
  useEffect(() => {
    if (picked || loading || !items.length) return;
    const fit = RADII.find((r) => items.filter((it) => it.d <= r).length >= 3) || RADII[RADII.length - 1];
    setRadius(fit);
  }, [items, picked, loading]);

  const inRange = useMemo(() => items.filter((it) => it.d <= radius), [items, radius]);
  const shown = useMemo(() => inRange.slice(0, 16), [inRange]);
  const pos = useMemo(() => layout(shown, radius), [shown, radius]);
  const current = shown.find((it) => it.p.id === sel) || shown[0] || null;

  const locate = () => {
    setMsg("");
    if (!navigator.geolocation) { setMsg("Location is not supported on this phone."); return; }
    navigator.geolocation.getCurrentPosition(
      (g) => { const c = nearestCity(g.coords.latitude, g.coords.longitude); setGps({ name: c ? c.name : "your location", lat: g.coords.latitude, lng: g.coords.longitude }); },
      () => setMsg("Could not get your location. Allow location for this site, or add your city in your profile."),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 }
    );
  };

  if (!isLoggedIn) return null;
  const card = { background: "var(--hv-surface,#fff)", border: "1px solid var(--hv-line,#EAE7DF)", borderRadius: 22, padding: 14 };
  const chip = (on) => ({ flex: "0 0 auto", height: 34, padding: "0 12px", borderRadius: 999, border: `1px solid ${on ? "var(--hv-brand,#0A6B34)" : "var(--hv-line,#EAE7DF)"}`, background: on ? "var(--hv-brand,#0A6B34)" : "transparent", color: on ? "#fff" : "var(--hv-ink,#161816)", fontWeight: 800, fontSize: 12, cursor: "pointer", fontFamily: "inherit" });

  return (
    <section className="hv-sec" data-vg-skip="1">
      <h2 className="hv-t">Nearby{origin ? <span style={{ marginLeft: 8, fontSize: 12, fontWeight: 700, color: "var(--hv-muted,#5C635D)" }}>around {origin.name}</span> : null}</h2>
      <div style={card}>
        <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 10 }}>
          {RADII.map((r) => <button key={r} type="button" style={chip(r === radius)} onClick={() => { setPicked(true); setRadius(r); setSel(null); }}>{r} km</button>)}
          <button type="button" style={{ ...chip(false), borderColor: "var(--hv-gold,#B8862B)", color: "var(--hv-gold,#B8862B)" }} onClick={locate}>&#9678; Use my location</button>
        </div>
        {msg ? <div style={{ fontSize: 12, color: "#B42318", marginBottom: 8 }}>{msg}</div> : null}

        {!origin ? (
          <div style={{ padding: "26px 8px", textAlign: "center", fontSize: 13, color: "var(--hv-muted,#5C635D)", lineHeight: 1.5 }}>
            Add your city in your profile, or tap <b>Use my location</b>, to see members near you.
          </div>
        ) : (
          <>
            <div style={{ position: "relative", width: "100%", maxWidth: 340, aspectRatio: "1 / 1", margin: "4px auto 10px" }}>
              {[1, 0.75, 0.5, 0.25].map((f) => (
                <div key={f} style={{ position: "absolute", left: "50%", top: "50%", width: `${f * 92}%`, height: `${f * 92}%`, transform: "translate(-50%,-50%)", borderRadius: "50%", border: "1px dashed var(--hv-line,#D9D5CA)", background: f === 1 ? "radial-gradient(circle, rgba(10,107,52,.05), rgba(10,107,52,.10))" : "transparent" }}>
                  <span style={{ position: "absolute", top: -7, left: "50%", transform: "translateX(-50%)", fontSize: 9.5, fontWeight: 800, padding: "0 4px", background: "var(--hv-surface,#fff)", color: "var(--hv-muted,#5C635D)" }}>{Math.round(radius * f)} km</span>
                </div>
              ))}
              <div className="hv-nr-sweep" style={{ position: "absolute", left: "4%", top: "4%", width: "92%", height: "92%", borderRadius: "50%", background: "conic-gradient(from 0deg, rgba(184,134,43,0) 0deg, rgba(184,134,43,.28) 70deg, rgba(184,134,43,0) 71deg)", animation: "hvNrSweep 5s linear infinite", pointerEvents: "none" }} />
              <div className="hv-nr-me" style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", width: 44, height: 44, borderRadius: "50%", background: "linear-gradient(135deg,#C89B3C,#F3D37A)", color: "#064E24", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 12, animation: "hvNrPulse 2.4s infinite", zIndex: 3 }}>You</div>
              {shown.map((it) => {
                const q = pos[it.p.id]; if (!q) return null;
                const t = tierOf(it.p); const on = current && current.p.id === it.p.id;
                return (
                  <button key={it.p.id} type="button" aria-label={`${firstName(it.p)}, ${Math.round(it.d)} km`} onClick={() => setSel(it.p.id)}
                    style={{ position: "absolute", left: `${50 + q.x * 46}%`, top: `${50 + q.y * 46}%`, transform: `translate(-50%,-50%) scale(${on ? 1.22 : 1})`, padding: 0, border: 0, background: "transparent", cursor: "pointer", zIndex: on ? 5 : 2, transition: "transform .2s", filter: on ? "drop-shadow(0 4px 8px rgba(0,0,0,.35))" : "none" }}>
                    <Avatar p={it.p} size={40} ring={t ? TIER_COLOR[t] : "#fff"} />
                    {it.p.is_online ? <span style={{ position: "absolute", right: 0, bottom: 0, width: 11, height: 11, borderRadius: "50%", background: "#10B981", border: "2px solid #fff" }} /> : null}
                  </button>
                );
              })}
            </div>

            <div style={{ fontSize: 12, fontWeight: 700, color: "var(--hv-muted,#5C635D)", textAlign: "center", marginBottom: 10 }}>
              {loading ? "Searching nearby…" : `${inRange.length} ${inRange.length === 1 ? "profile" : "profiles"} within ${radius} km`}
            </div>

            {!loading && raw.length > items.length ? (
              <div style={{ fontSize: 11, color: "var(--hv-muted,#5C635D)", textAlign: "center", marginBottom: 8, lineHeight: 1.4 }}>
                {raw.length - items.length} of {raw.length} profiles have a place I cannot read: {raw.filter((p) => !placeOf(p)).slice(0, 4).map((p) => `"${String(p.location || (p.custom_fields && p.custom_fields.place) || "empty").slice(0, 24)}"`).join(", ")}
              </div>
            ) : null}

            {(() => {
              const nxt = RADII.find((r) => r > radius && items.filter((it) => it.d <= r).length > inRange.length);
              if (!nxt || loading) return null;
              const more = items.filter((it) => it.d <= nxt).length - inRange.length;
              return <button type="button" onClick={() => { setPicked(true); setRadius(nxt); setSel(null); }} style={{ display: "block", margin: "0 auto 10px", border: "1px dashed var(--hv-gold,#B8862B)", background: "transparent", color: "var(--hv-gold,#B8862B)", borderRadius: 999, padding: "6px 14px", fontWeight: 800, fontSize: 12, cursor: "pointer", fontFamily: "inherit" }}>+{more} more within {nxt} km &rarr;</button>;
            })()}

            {current ? (
              <Link to={`/profile/${current.p.id}`} style={{ display: "flex", alignItems: "center", gap: 12, padding: 10, borderRadius: 16, textDecoration: "none", border: `1.5px solid ${tierOf(current.p) ? TIER_COLOR[tierOf(current.p)] : "var(--hv-line,#EAE7DF)"}`, background: "var(--hv-bg,#FBF9F4)", color: "var(--hv-ink,#161816)" }}>
                <Avatar p={current.p} size={54} ring={tierOf(current.p) ? TIER_COLOR[tierOf(current.p)] : "#fff"} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 800, fontSize: 16 }}>{firstName(current.p)}{current.p.age ? `, ${current.p.age}` : ""}</div>
                  <div style={{ fontSize: 12.5, color: "var(--hv-muted,#5C635D)" }}>{current.city.name} &middot; {current.d < 3 ? "Same city" : `${Math.round(current.d)} km away`}</div>
                  <div style={{ display: "flex", gap: 6, marginTop: 4, flexWrap: "wrap" }}>
                    {tierOf(current.p) ? <span style={{ fontSize: 10.5, fontWeight: 800, padding: "2px 8px", borderRadius: 999, background: TIER_COLOR[tierOf(current.p)], color: "#1F2937" }}>{TIER_LABEL[tierOf(current.p)]}</span> : null}
                    {current.p.is_online ? <span style={{ fontSize: 10.5, fontWeight: 800, color: "#0E8F57" }}>&#9679; Online</span> : null}
                  </div>
                </div>
                <span style={{ fontWeight: 800, fontSize: 13, color: "var(--hv-brand,#0A6B34)" }}>View &rarr;</span>
              </Link>
            ) : (!loading ? <div style={{ textAlign: "center", fontSize: 13, color: "var(--hv-muted,#5C635D)", padding: 8 }}>No profiles within {radius} km. Try a bigger distance.</div> : null)}

            {inRange.length > 1 ? (
              <div style={{ display: "flex", gap: 10, overflowX: "auto", padding: "12px 2px 2px" }}>
                {inRange.slice(0, 12).map((it) => (
                  <button key={it.p.id} type="button" onClick={() => setSel(it.p.id)} style={{ flex: "0 0 auto", width: 74, border: 0, background: "transparent", cursor: "pointer", textAlign: "center", fontFamily: "inherit", color: "var(--hv-ink,#161816)" }}>
                    <div style={{ display: "flex", justifyContent: "center" }}><Avatar p={it.p} size={46} ring={tierOf(it.p) ? TIER_COLOR[tierOf(it.p)] : "#fff"} /></div>
                    <div style={{ fontSize: 11.5, fontWeight: 800, marginTop: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{firstName(it.p)}</div>
                    <div style={{ fontSize: 10.5, color: "var(--hv-muted,#5C635D)" }}>{it.d < 3 ? "Same city" : `${Math.round(it.d)} km`}</div>
                  </button>
                ))}
              </div>
            ) : null}
          </>
        )}
      </div>
    </section>
  );
}
