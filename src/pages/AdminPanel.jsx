import { useState, useEffect } from "react";
import {
  Users, Trophy, Heart, BarChart3, Play, CheckCircle, XCircle,
  DollarSign, Shield, RefreshCw, Plus, ChevronDown, ChevronUp
} from "lucide-react";
import api from "../utils/api";
import toast from "react-hot-toast";

// Tab button
function Tab({ label, icon: Icon, active, onClick, badge }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
        active ? "bg-brand-500 text-white" : "glass text-slate-400 hover:text-white"
      }`}
    >
      <Icon className="w-4 h-4" />
      {label}
      {badge > 0 && (
        <span className="bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5 min-w-[20px] text-center">
          {badge}
        </span>
      )}
    </button>
  );
}

// ── Stats overview ──────────────────────────────────────────────────────────
function StatsTab({ stats }) {
  if (!stats) return <div className="text-slate-400 text-center py-12">Loading stats…</div>;
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
      {[
        { label: "Total users", value: stats.totalUsers, color: "text-blue-400" },
        { label: "Active subscribers", value: stats.activeSubscribers, color: "text-brand-400" },
        { label: "Draws run", value: stats.totalDraws, color: "text-yellow-400" },
        { label: "Charity donations", value: `£${stats.totalCharityContributions?.toFixed(2)}`, color: "text-red-400" },
        { label: "Total prize pool", value: `£${stats.totalPrizePool?.toFixed(2)}`, color: "text-purple-400" },
      ].map(({ label, value, color }) => (
        <div key={label} className="card text-center">
          <div className={`text-2xl font-black ${color} mb-1`}>{value}</div>
          <div className="text-slate-400 text-xs">{label}</div>
        </div>
      ))}
    </div>
  );
}

// ── Users tab ───────────────────────────────────────────────────────────────
function UsersTab() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/admin/users")
      .then((res) => setUsers(res.data.users))
      .catch(() => toast.error("Failed to load users"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-slate-400 text-center py-12">Loading users…</div>;

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-white/10 text-left">
            <th className="pb-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Name</th>
            <th className="pb-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Email</th>
            <th className="pb-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Status</th>
            <th className="pb-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Plan</th>
            <th className="pb-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Joined</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {users.map((u) => (
            <tr key={u.id} className="hover:bg-white/2 transition-colors">
              <td className="py-3 text-sm text-white font-medium">{u.name}</td>
              <td className="py-3 text-sm text-slate-400">{u.email}</td>
              <td className="py-3">
                <span className={`badge text-xs ${
                  u.subscription_status === "active" ? "badge-green" :
                  u.subscription_status === "cancelling" ? "badge-yellow" : "badge-red"
                }`}>
                  {u.subscription_status}
                </span>
              </td>
              <td className="py-3 text-sm text-slate-400 capitalize">{u.subscription_plan || "—"}</td>
              <td className="py-3 text-sm text-slate-500">
                {new Date(u.created_at).toLocaleDateString("en-GB")}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {users.length === 0 && (
        <div className="text-center py-12 text-slate-500">No users found.</div>
      )}
    </div>
  );
}

// ── Draws tab ────────────────────────────────────────────────────────────────
function DrawsTab() {
  const [simulation, setSimulation] = useState(null);
  const [mode, setMode] = useState("random");
  const [drawDate, setDrawDate] = useState(new Date().toISOString().split("T")[0]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);

  const runSimulation = async () => {
    setLoading(true);
    try {
      const res = await api.post("/draws/simulate", { mode });
      setSimulation(res.data);
      toast.success("Simulation complete");
    } catch {
      toast.error("Simulation failed");
    } finally {
      setLoading(false);
    }
  };

  const createDraw = async (publish) => {
    setCreating(true);
    try {
      await api.post("/draws/create", {
        mode,
        drawDate,
        publish,
        drawNumbers: simulation?.numbers,
      });
      toast.success(publish ? "Draw published!" : "Draw saved as draft");
      setSimulation(null);
    } catch {
      toast.error("Failed to create draw");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="card">
        <h3 className="font-bold text-white mb-4">Draw configuration</h3>
        <div className="grid md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-xs text-slate-400 mb-2">Draw mode</label>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="input-field text-sm"
            >
              <option value="random">Random (lottery-style)</option>
              <option value="algorithmic">Algorithmic (score-weighted)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-2">Draw date</label>
            <input
              type="date"
              value={drawDate}
              onChange={(e) => setDrawDate(e.target.value)}
              className="input-field text-sm"
            />
          </div>
          <div className="flex items-end">
            <button onClick={runSimulation} disabled={loading} className="btn-secondary w-full flex items-center justify-center gap-2 text-sm">
              {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Play className="w-4 h-4" /> Simulate draw</>}
            </button>
          </div>
        </div>

        {/* Simulation result */}
        {simulation && (
          <div className="p-4 bg-brand-500/10 border border-brand-500/20 rounded-xl space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-brand-300">Simulation result ({simulation.mode})</span>
              <button onClick={() => setSimulation(null)} className="text-slate-500 hover:text-slate-300 text-xs">Reset</button>
            </div>
            <div className="flex gap-3">
              {simulation.numbers.map((n, i) => (
                <div key={i} className="w-12 h-12 rounded-full bg-brand-500 flex items-center justify-center font-black text-white shadow-lg shadow-brand-500/30">
                  {n}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-3 text-sm text-center">
              <div className="bg-white/5 rounded-xl p-2">
                <div className="text-yellow-400 font-bold">£{simulation.prizePool?.jackpot?.toFixed(2)}</div>
                <div className="text-slate-500 text-xs">Jackpot</div>
              </div>
              <div className="bg-white/5 rounded-xl p-2">
                <div className="text-brand-400 font-bold">£{simulation.prizePool?.fourMatch?.toFixed(2)}</div>
                <div className="text-slate-500 text-xs">4-match</div>
              </div>
              <div className="bg-white/5 rounded-xl p-2">
                <div className="text-blue-400 font-bold">£{simulation.prizePool?.threeMatch?.toFixed(2)}</div>
                <div className="text-slate-500 text-xs">3-match</div>
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => createDraw(false)} disabled={creating} className="btn-secondary flex-1 text-sm">Save as draft</button>
              <button onClick={() => createDraw(true)} disabled={creating} className="btn-primary flex-1 text-sm flex items-center justify-center gap-2">
                {creating ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : "Publish & process winners"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Winners tab ─────────────────────────────────────────────────────────────
function WinnersTab({ pendingCount, onRefresh }) {
  const [winners, setWinners] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchWinners = () => {
    setLoading(true);
    api.get("/admin/winners")
      .then((res) => { setWinners(res.data.winners); onRefresh(); })
      .catch(() => toast.error("Failed to load winners"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchWinners(); }, []);

  const verify = async (id, status) => {
    try {
      await api.patch(`/admin/winners/${id}/verify`, { status });
      setWinners((prev) => prev.map((w) => w.id === id ? { ...w, verification_status: status } : w));
      toast.success(`Winner ${status}`);
      onRefresh();
    } catch {
      toast.error("Action failed");
    }
  };

  const payout = async (id) => {
    try {
      await api.patch(`/admin/winners/${id}/payout`);
      setWinners((prev) => prev.map((w) => w.id === id ? { ...w, payment_status: "paid" } : w));
      toast.success("Marked as paid");
    } catch {
      toast.error("Failed to mark payout");
    }
  };

  if (loading) return <div className="text-slate-400 text-center py-12">Loading winners…</div>;

  return (
    <div className="space-y-4">
      <button onClick={fetchWinners} className="btn-secondary flex items-center gap-2 text-sm">
        <RefreshCw className="w-3.5 h-3.5" /> Refresh
      </button>
      {winners.length === 0 ? (
        <div className="text-center py-12 text-slate-500">No winners yet.</div>
      ) : (
        winners.map((w) => (
          <div key={w.id} className="card">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-bold text-white">{w.users?.name}</span>
                  <span className={`badge text-xs ${w.prize_type === "jackpot" ? "badge-yellow" : w.prize_type === "4-match" ? "badge-green" : "badge-blue"}`}>
                    {w.prize_type}
                  </span>
                </div>
                <div className="text-slate-400 text-sm">{w.users?.email}</div>
                <div className="text-slate-500 text-xs mt-1">
                  Draw: {w.draws?.draw_date ? new Date(w.draws.draw_date).toLocaleDateString("en-GB") : "—"} · Matched {w.matched_count} numbers
                </div>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`badge text-xs ${w.verification_status === "approved" ? "badge-green" : w.verification_status === "rejected" ? "badge-red" : "badge-yellow"}`}>
                  {w.verification_status}
                </span>
                <span className={`badge text-xs ${w.payment_status === "paid" ? "badge-green" : "badge-yellow"}`}>
                  {w.payment_status}
                </span>
                {w.verification_status === "pending" && (
                  <>
                    <button onClick={() => verify(w.id, "approved")} className="glass p-1.5 rounded-lg hover:border-brand-500/50 transition-colors">
                      <CheckCircle className="w-4 h-4 text-brand-400" />
                    </button>
                    <button onClick={() => verify(w.id, "rejected")} className="glass p-1.5 rounded-lg hover:border-red-500/50 transition-colors">
                      <XCircle className="w-4 h-4 text-red-400" />
                    </button>
                  </>
                )}
                {w.verification_status === "approved" && w.payment_status === "pending" && (
                  <button onClick={() => payout(w.id)} className="btn-primary py-1.5 px-3 text-xs flex items-center gap-1">
                    <DollarSign className="w-3 h-3" /> Mark paid
                  </button>
                )}
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

// ── Main admin panel ─────────────────────────────────────────────────────────
export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState("stats");
  const [stats, setStats] = useState(null);
  const [pendingWinners, setPendingWinners] = useState(0);

  const fetchStats = () => {
    api.get("/admin/stats").then((res) => setStats(res.data)).catch(() => {});
    api.get("/admin/winners")
      .then((res) => setPendingWinners(res.data.winners?.filter((w) => w.verification_status === "pending").length || 0))
      .catch(() => {});
  };

  useEffect(() => { fetchStats(); }, []);

  const tabs = [
    { key: "stats", label: "Overview", icon: BarChart3 },
    { key: "users", label: "Users", icon: Users },
    { key: "draws", label: "Draws", icon: Trophy },
    { key: "winners", label: "Winners", icon: CheckCircle, badge: pendingWinners },
  ];

  return (
    <div className="gradient-bg min-h-screen pt-24 pb-20 px-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-brand-500 rounded-xl flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">Admin Panel</h1>
            <p className="text-slate-400 text-sm">GreenDraw platform management</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 flex-wrap">
          {tabs.map((t) => (
            <Tab key={t.key} {...t} active={activeTab === t.key} onClick={() => setActiveTab(t.key)} />
          ))}
        </div>

        {/* Tab content */}
        <div className="animate-fade-in">
          {activeTab === "stats" && <StatsTab stats={stats} />}
          {activeTab === "users" && <UsersTab />}
          {activeTab === "draws" && <DrawsTab />}
          {activeTab === "winners" && <WinnersTab pendingCount={pendingWinners} onRefresh={fetchStats} />}
        </div>
      </div>
    </div>
  );
}