import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Check, Trophy, Zap } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../utils/api";
import toast from "react-hot-toast";

const features = [
  "Enter every monthly prize draw",
  "Track up to 5 Stableford scores",
  "Automatic charity contribution",
  "View your win history",
  "Score-based draw analysis",
  "Winner verification & payout",
];

export default function Subscribe() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(null);

  const handleSubscribe = async (plan) => {
    if (!user) {
      navigate("/register");
      return;
    }
    setLoading(plan);
    try {
      const res = await api.post("/subscriptions/create-checkout", { plan });
      window.location.href = res.data.url;
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to start checkout");
      setLoading(null);
    }
  };

  return (
    <div className="gradient-bg min-h-screen pt-24 pb-20 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-14 animate-slide-up">
          <div className="badge-green inline-flex mb-4">
            <Zap className="w-3 h-3" /> Simple, transparent pricing
          </div>
          <h1 className="section-title">Choose your plan</h1>
          <p className="section-subtitle mx-auto">
            Every subscription contributes to real prizes and real charity. Save 25% with yearly.
          </p>
        </div>

        {/* Pricing cards */}
        <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
          {/* Monthly */}
          <div className="card hover:border-white/20 transition-all hover:-translate-y-1">
            <div className="mb-6">
              <p className="text-slate-400 text-sm font-medium mb-2">Monthly</p>
              <div className="flex items-end gap-2">
                <span className="text-5xl font-black text-white">£9.99</span>
                <span className="text-slate-400 mb-1">/month</span>
              </div>
              <p className="text-slate-500 text-sm mt-2">Billed monthly · Cancel anytime</p>
            </div>

            <ul className="space-y-3 mb-8">
              {features.map((f) => (
                <li key={f} className="flex items-center gap-3 text-sm text-slate-300">
                  <div className="w-5 h-5 bg-brand-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <Check className="w-3 h-3 text-brand-400" />
                  </div>
                  {f}
                </li>
              ))}
            </ul>

            <button
              onClick={() => handleSubscribe("monthly")}
              disabled={loading === "monthly"}
              className="btn-secondary w-full flex items-center justify-center gap-2"
            >
              {loading === "monthly" ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : "Get started monthly"}
            </button>
          </div>

          {/* Yearly — recommended */}
          <div className="card-green relative hover:-translate-y-1 transition-all shadow-xl shadow-brand-500/10">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2">
              <span className="badge-green text-xs px-3 py-1 shadow-lg">
                <Trophy className="w-3 h-3" /> Most popular
              </span>
            </div>

            <div className="mb-6">
              <p className="text-slate-400 text-sm font-medium mb-2">Yearly</p>
              <div className="flex items-end gap-2">
                <span className="text-5xl font-black text-white">£89</span>
                <span className="text-slate-400 mb-1">/year</span>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-slate-500 text-sm line-through">£119.88</span>
                <span className="badge-green text-xs">Save 25%</span>
              </div>
            </div>

            <ul className="space-y-3 mb-8">
              {features.map((f) => (
                <li key={f} className="flex items-center gap-3 text-sm text-slate-300">
                  <div className="w-5 h-5 bg-brand-500/30 rounded-full flex items-center justify-center flex-shrink-0">
                    <Check className="w-3 h-3 text-brand-400" />
                  </div>
                  {f}
                </li>
              ))}
              <li className="flex items-center gap-3 text-sm text-brand-300 font-medium">
                <div className="w-5 h-5 bg-brand-500/30 rounded-full flex items-center justify-center flex-shrink-0">
                  <Zap className="w-3 h-3 text-brand-400" />
                </div>
                Enter all 12 monthly draws
              </li>
            </ul>

            <button
              onClick={() => handleSubscribe("yearly")}
              disabled={loading === "yearly"}
              className="btn-primary w-full flex items-center justify-center gap-2 animate-glow"
            >
              {loading === "yearly" ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : "Get started yearly"}
            </button>
          </div>
        </div>

        {/* Small print */}
        <div className="text-center mt-10 space-y-2 text-slate-500 text-sm">
          <p>Secure payment via Stripe · No hidden fees · Cancel anytime</p>
          <p>At least 10% of every subscription goes directly to your chosen charity</p>
          {!user && (
            <p>
              Already have an account?{" "}
              <Link to="/login" className="text-brand-400 hover:text-brand-300 transition-colors">Sign in</Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}