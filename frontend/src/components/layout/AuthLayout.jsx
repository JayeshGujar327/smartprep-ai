import { Link, Outlet } from "react-router-dom";
import { Sparkles, ShieldCheck } from "lucide-react";

export function AuthLayout({ children, title, subtitle }) {
  return (
    <div className="min-h-screen bg-radial from-blue-50 via-slate-50 to-slate-100 flex flex-col justify-between p-4 sm:p-6 lg:p-8">
      {/* Top Header */}
      <div className="flex items-center justify-between max-w-6xl w-full mx-auto">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-blue-700 via-indigo-700 to-violet-700 bg-clip-text text-transparent">
              SmartPrep AI
            </div>
            <div className="text-[10px] uppercase font-bold tracking-widest text-slate-400">
              SPPU Engineering
            </div>
          </div>
        </Link>

        <Link
          to="/"
          className="text-xs font-bold text-slate-600 hover:text-blue-600 px-3 py-1.5 rounded-lg hover:bg-white/80 transition-all"
        >
          ← Back to Portal
        </Link>
      </div>

      {/* Main Centered Content */}
      <div className="my-8 flex items-center justify-center">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/60 border border-slate-200/80 p-8 sm:p-10">
            {title && (
              <div className="text-center mb-8">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                  {title}
                </h1>
                {subtitle && (
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                    {subtitle}
                  </p>
                )}
              </div>
            )}
            {children || <Outlet />}
          </div>
        </div>
      </div>

      {/* Bottom Trust Badge */}
      <div className="text-center text-xs text-slate-400 flex items-center justify-center gap-1.5">
        <ShieldCheck className="w-4 h-4 text-emerald-500" />
        <span>Savitribai Phule Pune University • Engineering Student Portal</span>
      </div>
    </div>
  );
}

export default AuthLayout;
