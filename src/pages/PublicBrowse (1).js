import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { apiFetch } from "../utils/api";
import { useCommunities } from "../utils/communities";
import { CITIES } from "../utils/cities";
import { AgentChip } from "../components/AgentBadge";

/* ============================================================
   👀 /browse  — look at profiles WITHOUT logging in.
   Photos stay locked (blurred picture from the server), names are first-name only, no contact / family / bio.
   To see everything: Register (free) or Login. After login the person returns to where they were.
   ============================================================ */
const G = "#0A6B34", GOLD = "#B8862B", CREAM = "#FBF9F4", LINE = "#EAE7DF", INK = "#161816";
const AGE_OPTS = Array.from({ length: 43 }, (_, i) => 18 + i);

const rememberReturn = (path) => { try { sessionStorage.setItem("post_login_path", JSON.stringify({ p: path, t: Date.now() })); } catch (e) { /* ignore */ } };

function LockedPhoto({ src, size }) {
  return (
    <div style={{ position: "relative", width: size, height: size, borderRadius: 16, overflow: "hidden", background: "#E8F5EE", flexShrink: 0 }}>
      <img src={src} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", filter: "blur(6px)", transform: "scale(1.1)" }} />
      <div aria-hidden="true" style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", background: "rgba(10,107,52,.22)", fontSize: Math.round(size / 3), color: "#fff" }}>🔒</div>
    </div>
  );
}

function Cta({ returnTo, compact }) {
  return (
    <div data-vg-skip="1" style={{ background: "#FFF6DA", border: "2px solid #F0DDA0", borderRadius: 20, padding: compact ? 12 : 16 }}>
      <div style={{ fontSize: compact ? 15 : 17, fontWeight: 800, lineHeight: 1.5, marginBottom: 10, color: "#3B2E0B" }}>
        🔓 முழு படம், விவரம், பேச — இலவசமாகப் பதிவு செய்யுங்கள்
        <div style={{ fontSize: 13, fontWeight: 600, color: "#5C4A1A" }}>See clear photos, full details and chat — register free.</div>
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        <Link to="/register" onClick={() => returnTo && rememberReturn(returnTo)} style={{ flex: 1, minHeight: 52, borderRadius: 999, background: G, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none", fontWeight: 800, fontSize: 15 }}>பதிவு / Register</Link>
        <Link to="/login" onClick={() => returnTo && rememberReturn(returnTo)} style={{ flex: 1, minHeight: 52, borderRadius: 999, background: "#fff", color: G, border: `2px solid ${G}`, display: "flex", alignItems: "center", justifyContent: "center", textDecoration: "none", fontWeight: 800, fontSize: 15 }}>உள்நுழை / Login</Link>
      </div>
    </div>
  );
}

function Detail({ id }) {
  const [state, setState] = useState({ loading: true });
  useEffect(() => {
    let on = true;
    (async () => {
      try {
        const r = await apiFetch(`/profile/public/profile/${id}`); const d = await r.json().catch(() => ({}));
        if (on) setState(r.ok ? { profile: d.profile, locked: d.locked || [] } : { error: `${d.error || "Profile not found"}${d.reason ? ` (${d.reason})` : ""}` });
      } catch (e) { if (on) setState({ error: "Network error" }); }
    })();
    return () => { on = false; };
  }, [id]);
  if (state.loading) return <div style={{ padding: 20, fontWeight: 700 }}>⏳ Loading…</div>;
  if (state.error) return <div style={{ padding: 20, color: "#991B1B", fontWeight: 700 }}>{state.error}</div>;
  const p = state.profile;
  const rows = [["Age", p.age ? `${p.age}` : null], ["Place", p.location], ["Community", p.community], ["Religion", p.religion], ["Marital status", p.marital_status], ["Mother tongue", p.mother_tongue], ["Education", p.education], ["Occupation", p.occupation]].filter((x) => x[1]);
  return (
    <div>
      <div style={{ background: "#fff", border: `1px solid ${LINE}`, borderRadius: 22, padding: 16, marginBottom: 14 }}>
        <div style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 12 }}>
          <LockedPhoto src={p.photo_url} size={104} />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 22, fontWeight: 800 }}>{p.name}{p.age ? `, ${p.age}` : ""} {p.is_verified ? <span title="Verified" style={{ color: G }}>✓</span> : null}</div>
            <div style={{ fontSize: 14, color: "#5B605A" }}>{[p.location, p.occupation].filter(Boolean).join(" · ")}</div>
            {p.agent ? <div style={{ marginTop: 6 }}><AgentChip agent={p.agent} /></div> : null}
          </div>
        </div>
        {rows.map(([k, v]) => (
          <div key={k} style={{ display: "flex", justifyContent: "space-between", gap: 10, padding: "9px 0", borderTop: `1px solid ${LINE}`, fontSize: 15 }}>
            <span style={{ color: "#6B7169", fontWeight: 600 }}>{k}</span><span style={{ fontWeight: 700, textAlign: "right" }}>{v}</span>
          </div>
        ))}
      </div>
      <div style={{ background: "#fff", border: `1px dashed ${GOLD}`, borderRadius: 18, padding: 14, marginBottom: 14 }}>
        <div style={{ fontWeight: 800, marginBottom: 6 }}>🔒 Login-ku appuram kidaikkum</div>
        {state.locked.map((x) => <div key={x} style={{ fontSize: 14, padding: "3px 0", color: "#3B3F3A" }}>• {x}</div>)}
      </div>
      <Cta returnTo={`/profile/${id}`} />
    </div>
  );
}

export default function PublicBrowse() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [sp] = useSearchParams();
  const { communities } = useCommunities();
  const [f, setF] = useState({ gender: sp.get("gender") || "female", age_min: sp.get("age_min") || "21", age_max: sp.get("age_max") || "35", location: sp.get("location") || "", community: sp.get("community") || "" });
  const [data, setData] = useState({ loading: true });

  const seq = useRef(0); // ignore slow, older answers
  const load = useCallback(async (vals) => {
    const mine = ++seq.current;
    setData({ loading: true });
    try {
      const q = new URLSearchParams();
      Object.entries(vals).forEach(([k, v]) => { if (v) q.set(k, v); });
      const r = await apiFetch(`/profile/public/search?${q.toString()}`); const d = await r.json().catch(() => ({}));
      if (mine !== seq.current) return;
      setData(r.ok ? d : { error: `${d.error || "Could not load profiles"}${d.reason ? ` (${d.reason})` : ""}` });
    } catch (e) { if (mine === seq.current) setData({ error: "Network error" }); }
  }, []);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (!id) load(f); }, [id]);

  const search = () => { const q = new URLSearchParams(); Object.entries(f).forEach(([k, v]) => { if (v) q.set(k, v); }); navigate(`/browse?${q.toString()}`, { replace: true }); load(f); };
  const returnSearch = `/search?${new URLSearchParams(Object.entries(f).filter((x) => x[1])).toString()}${f.community ? "" : "&allCommunities=true"}`;

  const inp = { width: "100%", boxSizing: "border-box", minHeight: 48, borderRadius: 12, border: `1.5px solid ${LINE}`, padding: "0 10px", fontSize: 15, fontFamily: "inherit", background: "#fff", color: INK };
  const pill = (on) => ({ flex: 1, minHeight: 46, borderRadius: 999, border: `2px solid ${on ? G : LINE}`, background: on ? G : "#fff", color: on ? "#fff" : INK, fontWeight: 800, fontSize: 15, cursor: "pointer", fontFamily: "inherit" });

  return (
    <div data-vg-skip="1" style={{ background: CREAM, minHeight: "80vh", padding: "84px 14px 120px", fontFamily: "'Plus Jakarta Sans','Noto Sans Tamil',sans-serif", color: INK }}>
      <div style={{ maxWidth: 640, margin: "0 auto" }}>
        {id ? (
          <>
            <button type="button" onClick={() => navigate(-1)} style={{ border: 0, background: "transparent", color: G, fontWeight: 800, fontSize: 15, padding: "6px 0 12px", cursor: "pointer", fontFamily: "inherit" }}>← Back</button>
            <Detail id={id} />
          </>
        ) : (
          <>
            <h1 style={{ margin: "0 0 4px", fontFamily: "'Catamaran','Noto Sans Tamil',sans-serif", fontSize: 28 }}>வரன்களைப் பாருங்கள்</h1>
            <p style={{ margin: "0 0 14px", fontSize: 14, color: "#5B605A", lineHeight: 1.5 }}>Login இல்லாமலே பார்க்கலாம். படங்கள் பாதுகாப்பிற்காக மறைக்கப்பட்டிருக்கும்.</p>

            <div style={{ background: "#fff", border: `1px solid ${LINE}`, borderRadius: 20, padding: 14, marginBottom: 14 }}>
              <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
                <button type="button" style={pill(f.gender === "female")} onClick={() => setF({ ...f, gender: "female" })}>👰 மணமகள் / Bride</button>
                <button type="button" style={pill(f.gender === "male")} onClick={() => setF({ ...f, gender: "male" })}>🤵 மணமகன் / Groom</button>
              </div>
              <div style={{ display: "grid", gap: 8, gridTemplateColumns: "1fr 1fr", marginBottom: 8 }}>
                <select aria-label="Min age" style={inp} value={f.age_min} onChange={(e) => setF({ ...f, age_min: e.target.value })}>{AGE_OPTS.map((a) => <option key={a} value={a}>{a} வயது முதல்</option>)}</select>
                <select aria-label="Max age" style={inp} value={f.age_max} onChange={(e) => setF({ ...f, age_max: e.target.value })}>{AGE_OPTS.map((a) => <option key={a} value={a}>{a} வரை</option>)}</select>
              </div>
              <input style={{ ...inp, marginBottom: 8 }} list="pb-cities" placeholder="ஊர் / City (எ.கா. Madurai)" value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })} />
              <datalist id="pb-cities">{CITIES.map((c) => <option key={c.name} value={c.name} />)}</datalist>
              <select aria-label="Community" style={{ ...inp, marginBottom: 10 }} value={f.community} onChange={(e) => setF({ ...f, community: e.target.value })}>
                <option value="">எந்த சமுதாயமும் / Any community</option>
                {(communities || []).map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
              </select>
              <button type="button" onClick={search} style={{ width: "100%", minHeight: 54, borderRadius: 999, border: 0, background: G, color: "#fff", fontWeight: 800, fontSize: 16, cursor: "pointer", fontFamily: "inherit" }}>🔍 தேடு / Search</button>
            </div>

            {data.loading ? <div style={{ padding: 16, fontWeight: 700 }}>⏳ Loading…</div> : null}
            {data.error ? <div style={{ padding: 16, color: "#991B1B", fontWeight: 700 }}>{data.error}</div> : null}
            {!data.loading && !data.error && (data.results || []).length === 0 ? <div style={{ padding: 16, fontWeight: 700 }}>பொருத்தமான வரன்கள் இல்லை. வயது அல்லது ஊரை மாற்றிப் பாருங்கள். / No matches. Try a different age or place.</div> : null}

            {(data.results || []).map((p) => (
              <Link key={p.id} to={`/browse/${p.id}`} style={{ display: "flex", gap: 12, alignItems: "center", background: "#fff", border: `1px solid ${LINE}`, borderRadius: 18, padding: 12, marginBottom: 10, textDecoration: "none", color: INK }}>
                <LockedPhoto src={p.photo_url} size={76} />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: 17, fontWeight: 800 }}>{p.name}{p.age ? `, ${p.age}` : ""} {p.is_verified ? <span style={{ color: G }}>✓</span> : null}</div>
                  <div style={{ fontSize: 13.5, color: "#5B605A", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{[p.location, p.community].filter(Boolean).join(" · ")}</div>
                  <div style={{ fontSize: 13.5, color: "#5B605A", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{[p.education, p.occupation].filter(Boolean).join(" · ")}</div>
                  {p.agent ? <div style={{ marginTop: 4 }}><AgentChip agent={p.agent} /></div> : null}
                </div>
                <span aria-hidden="true" style={{ color: G, fontWeight: 800 }}>›</span>
              </Link>
            ))}

            {(data.results || []).length > 0 ? (
              <div style={{ marginTop: 14 }}>
                {data.more > 0 ? <div style={{ textAlign: "center", fontWeight: 800, marginBottom: 10, fontSize: 15 }}>➕ இன்னும் {data.more}+ வரன்கள் உள்ளன</div> : null}
                <Cta returnTo={returnSearch} />
              </div>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
