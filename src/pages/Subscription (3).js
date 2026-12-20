import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import supabase from "../supabaseClient";
import BackButton from "../components/BackButton";
import { apiFetch } from "../utils/api";

function Subscription() {
  const navigate = useNavigate();
  const [plans, setPlans] = useState([]);
  const [currentSub, setCurrentSub] = useState(null);
  const [loading, setLoading] = useState(true);
  const [subscribing, setSubscribing] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);

        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) {
          navigate("/login");
          return;
        }

        // Fetch plans
        const plansRes = await apiFetch(`/subscriptions/plans`);
        if (plansRes.ok) {
          const data = await plansRes.json();
          setPlans(data.plans || []);
        }

        // Fetch current subscription
        const subRes = await apiFetch(`/subscriptions/my-subscription`);
        if (subRes.ok) {
          const data = await subRes.json();
          setCurrentSub(data.subscription);
        }
      } catch (err) {
        console.error("Load error:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [navigate]);

  const handleSubscribe = async (planId, planPrice) => {
    if (planId === "free") {
      alert("You're already on the free plan.");
      return;
    }

    try {
      setSubscribing(planId);

      // 1. Create order in backend
      const orderRes = await apiFetch('/payments/create-order', {
        method: "POST",
        body: JSON.stringify({ planName: planId, amount: planPrice }),
      });
      const orderData = await orderRes.json();
      
      if (!orderRes.ok) {
        // 🛡️ FIX: Show actual error from backend
        alert("Cashfree Error: " + (orderData.error || "Unknown error"));
        throw new Error(orderData.error);
      }

      // 2. Open Cashfree Checkout
      const cashfree = window.Cashfree({
        mode: orderData.cashfree_env === 'PRODUCTION' ? 'production' : 'sandbox',
      });

      const checkoutResult = await cashfree.checkout({
        paymentSessionId: orderData.payment_session_id,
        redirectTarget: '_modal',
      });

      if (checkoutResult.error) {
        alert('Payment cancelled or failed: ' + checkoutResult.error.message);
        return;
      }

      // 3. Verify Payment in Backend
      const verifyRes = await apiFetch('/payments/verify-payment', {
        method: "POST",
        body: JSON.stringify({
          order_id: orderData.order_id,
          planName: planId,
        }),
      });
      const verifyData = await verifyRes.json();

      if (verifyRes.ok) {
        alert('🎉 ' + verifyData.message);
        setCurrentSub(verifyData.subscription);
      } else {
        alert('Verification failed: ' + verifyData.error);
      }
    } catch (err) {
      console.error("Subscribe error:", err);
      // We already alerted the user above, so just console log here
    } finally {
      setSubscribing(null);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: "60px 20px", textAlign: "center" }}>
        <p style={{ fontSize: "18px", color: "#666" }}>
          Loading plans... ⏳
        </p>
      </div>
    );
  }

  // an EXPIRED / cancelled plan is not "current" any more, so the same plan can be bought again
  const subLive = !!currentSub && currentSub.status === "active" && (!currentSub.expires_at || new Date(currentSub.expires_at) > new Date());
  const currentPlan = subLive ? String(currentSub.plan || "free").toLowerCase().replace(/\s+/g, "_") : "free";
  const expiredPlanName = !subLive && currentSub && currentSub.plan && String(currentSub.plan).toLowerCase() !== "free" ? currentSub.plan : "";

  return (
    <div style={pageStyle}>
      <BackButton />
      {/* HEADER */}
      <div style={headerStyle}>
        <style>{`@keyframes vgPlanShine{0%{background-position:0% 0%}100%{background-position:200% 200%}}@media (prefers-reduced-motion:reduce){.vg-plan-frame{animation:none !important}}`}</style>
        <h1 style={titleStyle}>Membership plans</h1>
        <p style={subtitleStyle}>
          Unlock premium features and find your perfect match faster
        </p>
      </div>

      {expiredPlanName ? (
        <div style={{ margin: "0 auto 14px", maxWidth: 560, padding: "10px 14px", borderRadius: 12, background: "#FFF8E6", border: "1px solid #E9D59B", fontSize: 13, color: "#6B4E0A" }}>
          Your <b>{expiredPlanName.charAt(0).toUpperCase() + expiredPlanName.slice(1)}</b> plan has ended. Choose a plan below to renew.
        </div>
      ) : null}

      {/* CURRENT SUBSCRIPTION BANNER */}
      {currentSub && currentPlan !== "free" && (
        <div style={currentPlanBannerStyle}>
          <div>
            <p style={{ margin: 0, fontSize: "14px", opacity: 0.9 }}>
              You're on the
            </p>
            <p style={{ margin: "4px 0 0 0", fontSize: "20px", fontWeight: "bold" }}>
              {currentPlan.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())} Plan
            </p>
            {currentSub.expires_at && (
              <p style={{ margin: "4px 0 0 0", fontSize: "13px", opacity: 0.9 }}>
                {Math.max(0, Math.ceil((new Date(currentSub.expires_at) - new Date()) / 86400000))} days left &middot; expires on{" "}
                {new Date(currentSub.expires_at).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            )}
          </div>
          <Link to="/subscription-dashboard" style={managePlanBtnStyle}>
            Manage Plan →
          </Link>
        </div>
      )}

      {/* PLANS GRID */}
      <div style={plansGridStyle}>
        {plans.map((plan) => (
          <PlanCard
            key={plan.id}
            plan={plan}
            isCurrent={plan.id === currentPlan}
            onSubscribe={() => handleSubscribe(plan.id, plan.price)}
            loading={subscribing === plan.id}
          />
        ))}
      </div>

      {/* COMPARISON NOTE */}
      <div style={noteStyle}>
        <p style={{ margin: 0, fontSize: "14px", color: "#666" }}>
          💡 <strong>Note:</strong> Secure payments powered by Cashfree. Supports UPI, Cards, and NetBanking.
        </p>
      </div>
    </div>
  );
}

// ============================================================
// PLAN CARD COMPONENT
// ============================================================
const TIER_STYLE = {
  none: { frame: "#EAE7DF", name: "#161816", icon: "☆", glow: "rgba(0,0,0,.06)" },
  gold: { frame: "linear-gradient(135deg,#C89B3C 0%,#F3D37A 25%,#C89B3C 50%,#F3D37A 75%,#C89B3C 100%)", name: "#8A6212", icon: "♛", glow: "rgba(200,155,60,.35)" },
  platinum: { frame: "linear-gradient(135deg,#9CA3AF 0%,#E5E7EB 25%,#9CA3AF 50%,#E5E7EB 75%,#9CA3AF 100%)", name: "#374151", icon: "★", glow: "rgba(156,163,175,.45)" },
  diamond: { frame: "linear-gradient(135deg,#7C3AED 0%,#A78BFA 25%,#06B6D4 50%,#A78BFA 75%,#7C3AED 100%)", name: "#6D28D9", icon: "◆", glow: "rgba(124,58,237,.35)" },
};
function tierOfName(n) {
  const t = String(n || "").toLowerCase();
  if (t.includes("diamond")) return "diamond";
  if (t.includes("platinum")) return "platinum";
  if (t.includes("gold")) return "gold";
  return "none";
}

function PlanCard({ plan, isCurrent, onSubscribe, loading }) {
  const isPopular = plan.popular;
  const tier = plan.id === "free" ? "none" : tierOfName(plan.name);
  const ts = TIER_STYLE[tier];
  const metal = tier !== "none";
  const ctaBg = isCurrent ? "#94a3b8" : plan.id === "free" ? "#EAE7DF" : tier === "gold" ? "linear-gradient(135deg,#F3D37A,#C89B3C)" : "#0A6B34";
  const ctaColor = isCurrent ? "#fff" : plan.id === "free" ? "#666" : tier === "gold" ? "#064E24" : "#fff";

  return (
    <div
      className="vg-plan-frame"
      style={{
        position: "relative",
        borderRadius: 24,
        padding: 3,
        boxSizing: "border-box",
        background: ts.frame,
        backgroundSize: metal ? "200% 200%" : undefined,
        animation: metal ? "vgPlanShine 4s linear infinite" : "none",
        boxShadow: `0 10px 26px ${ts.glow}`,
        height: "100%",
      }}
    >
      {isPopular && <div style={popularBadgeStyle}>MOST CHOSEN</div>}
      <div style={{ ...planCardStyle, borderRadius: 21, boxShadow: "none" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: "center", marginBottom: 4 }}>
          <span aria-hidden="true" style={{ width: 38, height: 38, borderRadius: 12, background: "#E8F5EE", color: ts.name, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>{ts.icon}</span>
          <h2 style={{ ...planNameStyle, color: ts.name, margin: 0 }}>{plan.name}</h2>
        </div>
        <p style={planDurationStyle}>{plan.duration}</p>

        <div style={priceRowStyle}>
          <span style={{ ...priceStyle, color: "#161816", fontFamily: "Catamaran, sans-serif" }}>₹{plan.price}</span>
          {plan.price > 0 && (
            <span style={priceSubStyle}>
              /{plan.duration.replace(" days", "d")}
            </span>
          )}
        </div>

        <ul style={featuresListStyle}>
          {plan.features.map((f, i) => (
            <li key={i} style={featureItemStyle}>
              <span style={checkIconStyle}>✓</span>
              <span>{f}</span>
            </li>
          ))}
        </ul>

        <button
          onClick={onSubscribe}
          disabled={isCurrent || loading || plan.id === "free"}
          style={{
            ...subscribeBtnStyle,
            minHeight: 50,
            borderRadius: 999,
            background: ctaBg,
            color: ctaColor,
            cursor: isCurrent || plan.id === "free" ? "not-allowed" : "pointer",
          }}
        >
          {isCurrent
            ? "✓ Current Plan"
            : plan.id === "free"
            ? "Free Plan"
            : loading
            ? "Processing..."
            : `Choose ${plan.name}`}
        </button>
      </div>
    </div>
  );
}

// ============================================================
// STYLES
// ============================================================
const pageStyle = {
  maxWidth: "1100px",
  margin: "0 auto",
  padding: "24px 16px",
};

const headerStyle = {
  textAlign: "center",
  marginBottom: "30px",
};

const titleStyle = {
  color: "#0A6B34",
  fontFamily: "Catamaran, sans-serif",
  fontWeight: 800,
  fontSize: "32px",
  margin: "0 0 8px 0",
};

const subtitleStyle = {
  color: "#666",
  fontSize: "15px",
  margin: 0,
};

const currentPlanBannerStyle = {
  background: "linear-gradient(150deg, #05451F 0%, #0A6B34 100%)",
  color: "white",
  borderRadius: "12px",
  padding: "20px",
  marginBottom: "30px",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  flexWrap: "wrap",
  gap: "12px",
};

const managePlanBtnStyle = {
  background: "white",
  color: "#0A6B34",
  padding: "12px 20px",
  borderRadius: "8px",
  textDecoration: "none",
  fontWeight: "bold",
  fontSize: "14px",
};

const plansGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
  gap: "26px 20px",
  marginTop: "18px",
  marginBottom: "30px",
  alignItems: "stretch",
};

const planCardStyle = {
  background: "white",
  borderRadius: "16px",
  padding: "28px 20px",
  boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
  textAlign: "center",
  display: "flex",
  flexDirection: "column",
  height: "100%",
};

const popularBadgeStyle = {
  position: "absolute",
  top: "-13px",
  left: "50%",
  transform: "translateX(-50%)",
  zIndex: 2,
  background: "#0A6B34",
  color: "#fff",
  padding: "4px 14px",
  borderRadius: "12px",
  fontSize: "11px",
  fontWeight: "bold",
  whiteSpace: "nowrap",
};

const planNameStyle = {
  color: "#0A6B34",
  fontSize: "24px",
  margin: "0 0 4px 0",
};

const planDurationStyle = {
  color: "#888",
  fontSize: "13px",
  margin: "0 0 16px 0",
};

const priceRowStyle = {
  display: "flex",
  justifyContent: "center",
  alignItems: "baseline",
  gap: "4px",
  marginBottom: "20px",
};

const priceStyle = {
  fontSize: "40px",
  fontWeight: "bold",
  color: "#0A6B34",
};

const priceSubStyle = {
  fontSize: "14px",
  color: "#888",
};

const featuresListStyle = {
  listStyle: "none",
  padding: 0,
  margin: "0 0 24px 0",
  textAlign: "left",
  flex: 1,
};

const featureItemStyle = {
  display: "flex",
  alignItems: "flex-start",
  gap: "8px",
  padding: "6px 0",
  fontSize: "14px",
  color: "#444",
};

const checkIconStyle = {
  color: "#16a34a",
  fontWeight: "bold",
  flexShrink: 0,
};

const subscribeBtnStyle = {
  width: "100%",
  padding: "14px",
  border: "none",
  borderRadius: "10px",
  fontSize: "15px",
  fontWeight: "bold",
  cursor: "pointer",
  transition: "all 0.2s",
};

const noteStyle = {
  background: "#fef3c7",
  padding: "16px",
  borderRadius: "10px",
  textAlign: "center",
};

export default Subscription;
