import { useState, useEffect } from "react";
import { Search, ExternalLink, Heart, Star } from "lucide-react";
import api from "../utils/api";

function CharityCard({ charity }) {
  return (
    <div className="card hover:border-white/20 transition-all hover:-translate-y-1 group">
      {/* Image */}
      <div className="h-40 rounded-xl overflow-hidden mb-4 bg-dark-700">
        {charity.image_url ? (
          <img
            src={charity.image_url}
            alt={charity.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={(e) => { e.target.style.display = "none"; }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Heart className="w-12 h-12 text-slate-600" />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="font-bold text-white group-hover:text-brand-300 transition-colors">{charity.name}</h3>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {charity.featured && (
            <span className="badge-yellow text-[10px] px-1.5 py-0.5">
              <Star className="w-2.5 h-2.5" /> Featured
            </span>
          )}
          {charity.category && (
            <span className="badge-blue text-[10px] px-1.5 py-0.5">{charity.category}</span>
          )}
        </div>
      </div>

      <p className="text-slate-400 text-sm leading-relaxed mb-4 line-clamp-3">{charity.description}</p>

      {charity.website && (
        <a
          href={charity.website}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-brand-400 text-sm hover:text-brand-300 transition-colors"
        >
          Visit website <ExternalLink className="w-3 h-3" />
        </a>
      )}
    </div>
  );
}

export default function Charities() {
  const [charities, setCharities] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    setLoading(true);
    api.get("/charities", { params: { search } })
      .then((res) => setCharities(res.data.charities))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [search]);

  const categories = ["all", ...new Set(charities.map((c) => c.category).filter(Boolean))];

  const filtered = filter === "all"
    ? charities
    : charities.filter((c) => c.category === filter);

  const featured = filtered.filter((c) => c.featured);
  const rest = filtered.filter((c) => !c.featured);

  return (
    <div className="gradient-bg min-h-screen pt-24 pb-20 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12 animate-slide-up">
          <h1 className="section-title">Our charity partners</h1>
          <p className="section-subtitle mx-auto">
            Every organisation here is verified. Your contribution goes directly to your chosen cause.
          </p>
        </div>

        {/* Search + filter */}
        <div className="flex flex-col sm:flex-row gap-4 mb-10">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search charities..."
              className="input-field pl-10"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all capitalize ${
                  filter === cat
                    ? "bg-brand-500 text-white"
                    : "glass text-slate-400 hover:text-white hover:border-white/20"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            {/* Featured */}
            {featured.length > 0 && (
              <div className="mb-10">
                <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">Featured charities</h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {featured.map((c) => <CharityCard key={c.id} charity={c} />)}
                </div>
              </div>
            )}

            {/* Rest */}
            {rest.length > 0 && (
              <div>
                {featured.length > 0 && (
                  <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-4">All charities</h2>
                )}
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {rest.map((c) => <CharityCard key={c.id} charity={c} />)}
                </div>
              </div>
            )}

            {filtered.length === 0 && (
              <div className="text-center py-20 text-slate-500">
                <Heart className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>No charities found{search ? ` for "${search}"` : ""}.</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}