import { Link } from "react-router-dom";
import { Trophy, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="gradient-bg min-h-screen flex items-center justify-center px-4 text-center">
      <div className="animate-slide-up">
        <div className="text-9xl font-black text-white/5 mb-4">404</div>
        <Trophy className="w-16 h-16 text-brand-400 mx-auto mb-4 animate-float" />
        <h1 className="text-3xl font-black text-white mb-3">Hole not found</h1>
        <p className="text-slate-400 mb-8">Looks like this page took a wrong turn on the fairway.</p>
        <Link to="/" className="btn-primary inline-flex items-center gap-2">
          <Home className="w-4 h-4" /> Back to the clubhouse
        </Link>
      </div>
    </div>
  );
}