import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Trophy, Target, Heart, Calendar, Plus, Edit3, Check, X,
  TrendingUp, Award, Clock, Zap
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../utils/api";
import toast from "react-hot-toast";
import Confetti from "react-confetti";

// Score entry row
function ScoreRow({ score, onEdit }) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(score.score);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (val < 1 || val > 45) { toast.error("Score must be 1–45"); return; }
    setSaving(true);
    try {
      await onEdit(score.id, parseInt(val));
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const pct = (score.score / 45) * 100;
  const barColor = score.score >= 30 ? "bg-brand-500" : score.score >= 20 ? "bg-yellow-500" : "bg-red-500";

  return (
    <div className="flex items-center gap-4 py-3 border-b border-white/5 last:border-0">
      {/* Bar */}
      <div className="flex-1">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs text-slate-500">{new Date(score.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span>
          {editing ? (
            <div className="flex items-center gap-1">
              <input
                type="number"
                min="1" max="45"
                value={val}
                onChange={(e) => setVal(e.target.value)}
                className="w-16 bg-dark-700 border border-white/20 rounded-lg px-2 py-0.5 text-sm text-white text-right focus:outline-none focus:border-brand-500"
              />
              <button onClick={save} disabled={saving} className="p-1 text-brand-400 hover:text-brand-300">
                <Check className="w-3.5 h-3.5" />
              </button>
              <button onClick={() => { setEditing(false); setVal(score.score); }} className="p-1 text-slate-500 hover:text-slate-300">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span className="font-black text-white text-lg">{score.score}</span>
              <button onClick={() => setEditing(true)} className="p-1 text-slate-600 hover:text-slate-400 transition-colors">
                <Edit3 className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>
        <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
          <div className={`h-full score-bar ${barColor} rounded-full`} style={{ width: `${pct}%` }} />
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user, updateUser } = useAuth();
  const [searchParams] = useSearchParams();
  const [scores, setScores] = useState([]);
  const [latestDraw, setLatestDraw] = useState(null);
  const [myResult, setMyResult] = useState(null);
  const [newScore, setNewScore] = useState({ score: "", date: new Date().toISOString().split("T")[0] });
  const [addingScore, setAddingScore] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  const isSubscribed = user?.subscription_status === "active";

  useEffect(() => {
    if (searchParams.get("subscribed") === "true") {
      toast.success("Subscription activated! Welcome to GreenDraw 🎉");
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 6000);
    }
  }, []);

  useEffect(() => {
    if (!isSubscribed) return;
    Promise.all([
      api.get("/scores"),
      api.get("/draws/latest"),
    ]).then(([scoresRes, drawRes]) => {
      setScores(scoresRes.data.scores);
      setLatestDraw(drawRes.data.draw);
      if (drawRes.data.draw) {
        api.get(`/draws/${drawRes.data.draw.id}/my-result`)
          .then((r) => setMyResult(r.data))
          .catch(() => {});
      }
    }).catch(() => {});
  }, [isSubscribed]);

  const handleAddScore = async (e) => {
    e.preventDefault();
    if (!newScore.score || !newScore.date) return;
    const s = parseInt(newScore.score);
    if (s < 1 || s > 45) { toast.error("Score must be between 1 and 45"); return; }
    setSubmitting(true);
    try {
      const res = await api.post("/scores", { score: s, date: newScore.date });
      setScores((prev) => {
        const updated = [res.data.score, ...prev];
        return updated.slice(0, 5);
      });
      setNewScore({ score: "", date: new Date().toISOString().split("T")[0] });
      setAddingScore(false);
      toast.success("Score added!");
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to add score");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditScore = async (id, newVal) => {
    try {
      await api.put(`/scores/${id}`, { score: newVal });
      setScores((prev) => prev.map((s) => s.id === id ? { ...s, score: newVal } : s));
      toast.success("Score updated!");
    } catch (err) {
      toast.error("Failed to update score");
      throw err;
    }
  };

  const prizeLabel = myResult?.prize === "jackpot" ? "🏆 Jackpot winner!" : myResult?.prize === "4-match" ? "🎯 4-match winner!" : myResult?.prize === "3-match" ? "✨ 3-match winner!" : null;

  return (
    <div className="gradient-bg min-h-screen pt-24 pb-20 px-4">
      {showConfetti && <Confetti recycle={false} numberOfPieces={300} colors={["#22c55e", "#4ade80", "#fff", "#fbbf24"]} />}

      <div className="max-w-5xl mx-auto space-y-6">
        {/* Welcome header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-white">Hey, {user?.name?.split(" ")[0]} 👋</h1>
            <p className="text-slate-400 text-sm mt-0.5">
              {isSubscribed ? "You're in the next draw." : "Subscribe to start playing."}
            </p>
          </div>
          <div className={`badge ${isSubscribed ? "badge-green" : "badge-red"}`}>
            <div className={`w-1.5 h-1.5 rounded-full ${isSubscribed ? "bg-brand-400 animate-pulse" : "bg-red-400"}`} />
            {isSubscribed ? `${user.subscription_plan?.toUpperCase() || "ACTIVE"}` : "Inactive"}
          </div>
        </div>

        {/* Subscribe CTA if not subscribed */}
        {!isSubscribed && (
          <div className="card-green text-center py-10">
            <Zap className="w-12 h-12 text-brand-400 mx-auto mb-4" />
            <h2 className="text-xl font-black text-white mb-2">Activate your subscription</h2>
            <p className="text-slate-400 mb-6">Subscribe to enter monthly draws, track scores, and support charity.</p>
            <Link to="/subscribe" className="btn-primary inline-flex items-center gap-2">
              View plans <Trophy className="w-4 h-4" />
            </Link>
          </div>
        )}

        {isSubscribed && (
          <div className="grid md:grid-cols-2 gap-6">
            {/* ── Left column ── */}
            <div className="space-y-6">
              {/* Scores card */}
              <div className="card">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2">
                    <Target className="w-5 h-5 text-brand-400" />
                    <h2 className="font-bold text-white">My scores</h2>
                    <span className="badge-green text-xs">{scores.length}/5</span>
                  </div>
                  {scores.length < 5 && !addingScore && (
                    <button onClick={() => setAddingScore(true)} className="glass px-3 py-1.5 rounded-lg text-sm text-brand-400 hover:border-brand-500/50 transition-colors flex items-center gap-1">
                      <Plus className="w-3.5 h-3.5" /> Add score
                    </button>
                  )}
                </div>

                {/* Add score form */}
                {addingScore && (
                  <form onSubmit={handleAddScore} className="mb-4 p-4 bg-brand-500/10 border border-brand-500/20 rounded-xl space-y-3">
                    <h3 className="text-sm font-semibold text-brand-300">New Stableford score</h3>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Score (1–45)</label>
                        <input
                          type="number"
                          min="1" max="45"
                          required
                          value={newScore.score}
                          onChange={(e) => setNewScore({ ...newScore, score: e.target.value })}
                          className="input-field text-sm py-2"
                          placeholder="e.g. 28"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">Date played</label>
                        <input
                          type="date"
                          required
                          value={newScore.date}
                          onChange={(e) => setNewScore({ ...newScore, date: e.target.value })}
                          className="input-field text-sm py-2"
                        />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button type="submit" disabled={submitting} className="btn-primary py-2 px-4 text-sm flex-1 flex justify-center items-center gap-2">
                        {submitting ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : "Save score"}
                      </button>
                      <button type="button" onClick={() => setAddingScore(false)} className="btn-secondary py-2 px-4 text-sm">
                        Cancel
                      </button>
                    </div>
                    <p className="text-xs text-slate-500">If you already have 5 scores, the oldest one will be replaced.</p>
                  </form>
                )}

                {scores.length === 0 ? (
                  <div className="text-center py-8 text-slate-500">
                    <Target className="w-10 h-10 mx-auto mb-2 opacity-30" />
                    <p className="text-sm">No scores yet. Add your first round!</p>
                    <button onClick={() => setAddingScore(true)} className="btn-primary mt-3 py-2 px-4 text-sm">
                      Add first score
                    </button>
                  </div>
                ) : (
                  <div>
                    {scores.map((s) => (
                      <ScoreRow key={s.id} score={s} onEdit={handleEditScore} />
                    ))}
                    {scores.length === 5 && (
                      <p className="text-xs text-slate-500 mt-3 text-center">
                        You have 5 scores. Adding a new one will replace the oldest.
                      </p>
                    )}
                    {scores.length < 5 && !addingScore && (
                      <button onClick={() => setAddingScore(true)} className="w-full mt-3 py-2 border border-dashed border-white/10 rounded-xl text-slate-500 text-sm hover:border-brand-500/40 hover:text-brand-400 transition-all flex items-center justify-center gap-1">
                        <Plus className="w-3.5 h-3.5" /> Add score
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Subscription card */}
              <div className="card">
                <div className="flex items-center gap-2 mb-4">
                  <Calendar className="w-5 h-5 text-blue-400" />
                  <h2 className="font-bold text-white">Subscription</h2>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 text-sm">Plan</span>
                    <span className="font-semibold text-white capitalize">{user.subscription_plan || "—"}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 text-sm">Status</span>
                    <span className={`badge ${user.subscription_status === "active" ? "badge-green" : user.subscription_status === "cancelling" ? "badge-yellow" : "badge-red"}`}>
                      {user.subscription_status}
                    </span>
                  </div>
                  {user.subscription_renews_at && (
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400 text-sm">Renews</span>
                      <span className="text-white text-sm">{new Date(user.subscription_renews_at).toLocaleDateString("en-GB")}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* ── Right column ── */}
            <div className="space-y-6">
              {/* Latest draw result */}
              {latestDraw && (
                <div className={`card ${prizeLabel ? "card-green border-brand-500/40" : ""}`}>
                  <div className="flex items-center gap-2 mb-4">
                    <Trophy className="w-5 h-5 text-yellow-400" />
                    <h2 className="font-bold text-white">Latest draw</h2>
                  </div>

                  {prizeLabel && (
                    <div className="badge-green mb-4 text-sm py-2 px-4 w-full justify-center text-center">
                      {prizeLabel}
                    </div>
                  )}

                  <div className="flex justify-center gap-2 mb-4">
                    {latestDraw.draw_numbers?.map((n, i) => {
                      const myScoreNums = scores.map((s) => s.score);
                      const matched = myScoreNums.includes(n);
                      return (
                        <div
                          key={i}
                          className={`w-11 h-11 rounded-full flex items-center justify-center font-black text-sm border-2 ${
                            matched
                              ? "bg-brand-500 border-brand-300 text-white shadow-lg shadow-brand-500/40"
                              : "bg-white/5 border-white/10 text-slate-400"
                          }`}
                        >
                          {n}
                        </div>
                      );
                    })}
                  </div>

                  {myResult !== null && (
                    <div className="text-center text-sm text-slate-400">
                      {myResult.matched >= 3
                        ? <span className="text-brand-400 font-semibold">You matched {myResult.matched} numbers!</span>
                        : `You matched ${myResult.matched} number${myResult.matched === 1 ? "" : "s"}`}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3 mt-4">
                    <div className="bg-white/5 rounded-xl p-3 text-center">
                      <div className="text-yellow-400 font-black">£{latestDraw.jackpot_amount?.toFixed(2)}</div>
                      <div className="text-slate-500 text-xs">Jackpot</div>
                    </div>
                    <div className="bg-white/5 rounded-xl p-3 text-center">
                      <div className="text-brand-400 font-black">{latestDraw.rolled_over ? "Yes" : "No"}</div>
                      <div className="text-slate-500 text-xs">Rolled over</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Charity card */}
              <div className="card">
                <div className="flex items-center gap-2 mb-4">
                  <Heart className="w-5 h-5 text-red-400" />
                  <h2 className="font-bold text-white">My charity</h2>
                </div>
                {user.charity_id ? (
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400 text-sm">Contribution</span>
                      <span className="font-black text-brand-400 text-lg">{user.charity_percentage}%</span>
                    </div>
                    <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-brand-500 to-emerald-400 rounded-full transition-all"
                        style={{ width: `${(user.charity_percentage / 50) * 100}%` }}
                      />
                    </div>
                    <p className="text-slate-500 text-xs">of your subscription fee is donated automatically</p>
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-slate-500 text-sm mb-3">You haven't selected a charity yet.</p>
                    <Link to="/charities" className="btn-secondary py-2 px-4 text-sm inline-flex items-center gap-1">
                      Browse charities <Heart className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                )}
              </div>

              {/* Stats summary */}
              <div className="card">
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp className="w-5 h-5 text-purple-400" />
                  <h2 className="font-bold text-white">Score summary</h2>
                </div>
                {scores.length > 0 ? (
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="bg-white/5 rounded-xl p-3">
                      <div className="text-white font-black text-lg">{Math.max(...scores.map((s) => s.score))}</div>
                      <div className="text-slate-500 text-xs">Best</div>
                    </div>
                    <div className="bg-white/5 rounded-xl p-3">
                      <div className="text-white font-black text-lg">
                        {Math.round(scores.reduce((a, s) => a + s.score, 0) / scores.length)}
                      </div>
                      <div className="text-slate-500 text-xs">Average</div>
                    </div>
                    <div className="bg-white/5 rounded-xl p-3">
                      <div className="text-white font-black text-lg">{scores.length}</div>
                      <div className="text-slate-500 text-xs">Rounds</div>
                    </div>
                  </div>
                ) : (
                  <p className="text-slate-500 text-sm text-center py-4">Add scores to see your stats</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}