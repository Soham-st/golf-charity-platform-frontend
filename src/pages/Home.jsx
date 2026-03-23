import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Trophy, Heart, Target, ArrowRight, Star, ChevronDown, Zap, Shield, Users } from "lucide-react";
import api from "../utils/api";

// Animated number ball component
function Ball({ number, delay = 0 }) {
  return (
    <div
      className="number-ball w-14 h-14 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center shadow-lg shadow-brand-500/30 font-black text-lg text-white border-2 border-brand-300/30"
      style={{ animationDelay: `${delay}s` }}
    >
      {number}
    </div>
  );
}

// Stats counter
function StatCard({ value, label, icon: Icon, color }) {
  return (
    <div className="card text-center group hover:border-white/20 transition-colors">
      <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center mx-auto mb-3`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <div className="text-3xl font-black text-white mb-1">{value}</div>
      <div className="text-slate-400 text-sm">{label}</div>
    </div>
  );
}

// How it works step
function Step({ number, title, desc, icon: Icon }) {
  return (
    <div className="flex gap-4 group">
      <div className="flex-shrink-0">
        <div className="w-10 h-10 bg-brand-500/20 border border-brand-500/30 rounded-xl flex items-center justify-center group-hover:bg-brand-500/30 transition-colors">
          <span className="text-brand-400 font-bold text-sm">{number}</span>
        </div>
      </div>
      <div>
        <h3 className="font-bold text-white mb-1">{title}</h3>
        <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}

export default function Home() {
  const [latestDraw, setLatestDraw] = useState(null);
  const [animKey, setAnimKey] = useState(0);

  useEffect(() => {
    api.get("/draws/latest")
      .then((res) => setLatestDraw(res.data.draw))
      .catch(() => {});
  }, []);

  // Re-trigger ball animation every 4 seconds
  useEffect(() => {
    const interval = setInterval(() => setAnimKey((k) => k + 1), 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="gradient-bg min-h-screen">
      {/* ── Hero ── */}
      <section className="relative pt-32 pb-20 px-4 overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl" />
          <div className="absolute top-1/2 -left-40 w-80 h-80 bg-blue-500/8 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/3 w-64 h-64 bg-purple-500/6 rounded-full blur-3xl" />
        </div>

        <div className="max-w-6xl mx-auto relative">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            {/* Left: Copy */}
            <div className="flex-1 text-center lg:text-left animate-slide-up">
              <div className="inline-flex items-center gap-2 badge-green mb-6 text-sm">
                <Zap className="w-3 h-3" />
                Monthly draws · Real prizes · Real impact
              </div>
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-black text-white leading-[1.05] tracking-tight mb-6">
                Golf that
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-brand-400 to-emerald-300">
                  changes lives.
                </span>
              </h1>
              <p className="text-slate-400 text-lg md:text-xl leading-relaxed max-w-xl mb-8">
                Track your Stableford scores, enter monthly prize draws, and donate to the charity you believe in — all in one place.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link to="/register" className="btn-primary text-base py-4 px-8 flex items-center justify-center gap-2 group">
                  Start for free
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link to="/charities" className="btn-secondary text-base py-4 px-8">
                  Browse charities
                </Link>
              </div>
              <p className="text-slate-500 text-sm mt-4">No credit card required to register</p>
            </div>

            {/* Right: Draw visual */}
            <div className="flex-1 flex justify-center lg:justify-end">
              <div className="card-green rounded-3xl p-8 w-full max-w-sm shadow-2xl shadow-brand-500/10 animate-float">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <p className="text-slate-400 text-sm">Latest draw result</p>
                    <p className="text-white font-bold">Monthly Jackpot</p>
                  </div>
                  <div className="w-10 h-10 bg-brand-500 rounded-xl flex items-center justify-center animate-glow">
                    <Trophy className="w-5 h-5 text-white" />
                  </div>
                </div>

                {/* Draw balls */}
                <div key={animKey} className="flex justify-center gap-2 mb-6">
                  {latestDraw?.draw_numbers
                    ? latestDraw.draw_numbers.map((n, i) => <Ball key={i} number={n} delay={i * 0.1} />)
                    : [7, 14, 22, 31, 40].map((n, i) => <Ball key={i} number={n} delay={i * 0.1} />)}
                </div>

                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="bg-white/5 rounded-xl p-3">
                    <div className="text-brand-400 font-black text-lg">£2,400</div>
                    <div className="text-slate-500 text-xs">Jackpot</div>
                  </div>
                  <div className="bg-white/5 rounded-xl p-3">
                    <div className="text-blue-400 font-black text-lg">£840</div>
                    <div className="text-slate-500 text-xs">4-Match</div>
                  </div>
                  <div className="bg-white/5 rounded-xl p-3">
                    <div className="text-purple-400 font-black text-lg">£600</div>
                    <div className="text-slate-500 text-xs">3-Match</div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between text-xs">
                  <span className="text-slate-500">Next draw in</span>
                  <span className="badge-green">12 days</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-slate-600 animate-bounce">
          <ChevronDown className="w-5 h-5" />
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="py-16 px-4 border-t border-white/5">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard value="2,400+" label="Active members" icon={Users} color="bg-brand-500/20" />
          <StatCard value="£48k+" label="Prizes awarded" icon={Trophy} color="bg-yellow-500/20" />
          <StatCard value="£12k+" label="Donated to charity" icon={Heart} color="bg-red-500/20" />
          <StatCard value="18" label="Monthly draws held" icon={Target} color="bg-blue-500/20" />
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="section-title">How GreenDraw works</h2>
            <p className="section-subtitle mx-auto">Simple, transparent, and genuinely rewarding.</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="card space-y-6">
              <h3 className="font-bold text-white text-lg border-b border-white/10 pb-4">For players</h3>
              <Step number="1" title="Subscribe monthly or yearly" desc="Choose your plan and complete checkout. Your subscription contributes directly to the prize pool and your chosen charity." />
              <Step number="2" title="Enter your 5 Stableford scores" desc="Log your last 5 rounds (score 1–45). Only the most recent 5 are kept. Scores are your draw entries." />
              <Step number="3" title="Win the monthly draw" desc="Our engine draws 5 numbers. Match 3, 4, or all 5 and you win. Jackpot rolls over if unclaimed!" />
            </div>
            <div className="card space-y-6">
              <h3 className="font-bold text-white text-lg border-b border-white/10 pb-4">For charities</h3>
              <Step number="1" title="Choose your cause" desc="Browse our directory of verified charities. Select the one that resonates with you at signup or any time after." />
              <Step number="2" title="10% goes automatically" desc="At least 10% of your subscription fee flows to your chosen charity every month, automatically." />
              <Step number="3" title="Increase your giving" desc="Want to give more? Raise your contribution percentage at any time from your dashboard." />
            </div>
          </div>
        </div>
      </section>

      {/* ── Prize breakdown ── */}
      <section className="py-20 px-4 border-t border-white/5">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="section-title">Prize pool breakdown</h2>
            <p className="section-subtitle mx-auto">60% of all subscriptions feed the prize pool. Here's how it splits.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              { label: "5-Number Match", share: "40%", color: "from-yellow-400 to-orange-500", glow: "shadow-yellow-500/20", note: "Jackpot — rolls over if unclaimed" },
              { label: "4-Number Match", share: "35%", color: "from-brand-400 to-emerald-500", glow: "shadow-brand-500/20", note: "Split equally among winners" },
              { label: "3-Number Match", share: "25%", color: "from-blue-400 to-purple-500", glow: "shadow-blue-500/20", note: "Split equally among winners" },
            ].map(({ label, share, color, glow, note }) => (
              <div key={label} className={`card text-center hover:-translate-y-1 transition-transform shadow-xl ${glow}`}>
                <div className={`text-5xl font-black text-transparent bg-clip-text bg-gradient-to-br ${color} mb-3`}>
                  {share}
                </div>
                <div className="font-bold text-white mb-2">{label}</div>
                <div className="text-slate-400 text-sm">{note}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Trust ── */}
      <section className="py-16 px-4 border-t border-white/5">
        <div className="max-w-4xl mx-auto">
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: Shield, title: "Secure payments", desc: "PCI-compliant Stripe checkout. We never store your card details." },
              { icon: Heart, title: "Verified charities", desc: "Every charity in our directory is verified. Your donation goes directly to them." },
              { icon: Star, title: "Transparent draws", desc: "Draw results are published openly. Every winner is verified before payout." },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card hover:border-white/20 transition-colors">
                <Icon className="w-8 h-8 text-brand-400 mb-3" />
                <h3 className="font-bold text-white mb-2">{title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <div className="card-green rounded-3xl p-12">
            <Trophy className="w-14 h-14 text-brand-400 mx-auto mb-6 animate-float" />
            <h2 className="text-4xl font-black text-white mb-4">Ready to play your part?</h2>
            <p className="text-slate-400 mb-8 text-lg">
              Join thousands of golfers winning prizes and changing lives every month.
            </p>
            <Link to="/register" className="btn-primary text-lg py-4 px-10 inline-flex items-center gap-2 group">
              Join GreenDraw today
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <p className="text-slate-500 text-sm mt-4">From £9.99/month · Cancel anytime</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 px-4 text-center text-slate-600 text-sm">
        <p>© 2025 GreenDraw · Built with ❤️ for golfers and charities</p>
      </footer>
    </div>
  );
}