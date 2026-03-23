import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Menu, X, Trophy, LogOut, User, LayoutDashboard, Shield } from "lucide-react";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
    setMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  const navLink = (to, label) => (
    <Link
      to={to}
      onClick={() => setMenuOpen(false)}
      className={`text-sm font-medium transition-colors duration-200 ${
        isActive(to) ? "text-brand-400" : "text-slate-400 hover:text-white"
      }`}
    >
      {label}
    </Link>
  );

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center shadow-lg group-hover:shadow-brand-500/40 transition-shadow">
              <Trophy className="w-4 h-4 text-white" />
            </div>
            <span className="font-black text-lg tracking-tight text-white">
              Green<span className="text-brand-400">Draw</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {navLink("/", "Home")}
            {navLink("/charities", "Charities")}
            {!user && navLink("/subscribe", "Pricing")}
            {user && navLink("/dashboard", "Dashboard")}
            {user?.role === "admin" && navLink("/admin", "Admin")}
          </div>

          {/* Desktop Auth */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 glass px-3 py-1.5 rounded-lg">
                  <div className="w-6 h-6 bg-brand-500/20 rounded-full flex items-center justify-center">
                    <User className="w-3 h-3 text-brand-400" />
                  </div>
                  <span className="text-sm text-slate-300 max-w-[120px] truncate">{user.name}</span>
                  {user.subscription_status === "active" && (
                    <span className="badge-green text-[10px] px-1.5 py-0.5">PRO</span>
                  )}
                </div>
                {user?.role === "admin" && (
                  <Link to="/admin" className="glass p-2 rounded-lg hover:border-brand-500/50 transition-colors">
                    <Shield className="w-4 h-4 text-brand-400" />
                  </Link>
                )}
                <button onClick={handleLogout} className="glass p-2 rounded-lg hover:border-red-500/50 transition-colors group">
                  <LogOut className="w-4 h-4 text-slate-400 group-hover:text-red-400 transition-colors" />
                </button>
              </div>
            ) : (
              <>
                <Link to="/login" className="text-sm font-medium text-slate-400 hover:text-white transition-colors">
                  Sign in
                </Link>
                <Link to="/register" className="btn-primary py-2 px-4 text-sm">
                  Get started
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden glass p-2 rounded-lg"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden glass border-t border-white/5 px-4 py-4 flex flex-col gap-4 animate-fade-in">
          {navLink("/", "Home")}
          {navLink("/charities", "Charities")}
          {!user && navLink("/subscribe", "Pricing")}
          {user && navLink("/dashboard", "Dashboard")}
          {user?.role === "admin" && navLink("/admin", "Admin")}
          <div className="border-t border-white/10 pt-4">
            {user ? (
              <button onClick={handleLogout} className="flex items-center gap-2 text-red-400 text-sm font-medium">
                <LogOut className="w-4 h-4" /> Sign out
              </button>
            ) : (
              <div className="flex flex-col gap-2">
                <Link to="/login" onClick={() => setMenuOpen(false)} className="text-sm text-slate-400">Sign in</Link>
                <Link to="/register" onClick={() => setMenuOpen(false)} className="btn-primary text-center text-sm">Get started</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}