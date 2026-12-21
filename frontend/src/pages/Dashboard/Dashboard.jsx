import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import MainLayout from "../../components/layout/MainLayout";
import { useAuth } from "../../hooks/useAuth";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { getPapers } from "../../services/smartprepService";
import { DASHBOARD_FEATURES } from "../../constants/navigation";
import {
  BarChart3,
  BookOpen,
  Sparkles,
  TrendingUp,
  Award,
  ArrowRight,
  User,
  CreditCard,
  Calculator,
} from "lucide-react";

function Dashboard() {
  const { user } = useAuth();
  useDocumentTitle("Dashboard");
  const navigate = useNavigate();
  const [paperCount, setPaperCount] = useState(6);

  useEffect(() => {
    getPapers()
      .then((data) => {
        if (data && data.length) setPaperCount(data.length);
      })
      .catch((err) => console.log(err));
  }, []);

  return (
    <MainLayout>
      <div className="max-w-7xl w-full mx-auto p-4 md:p-8">
        {/* Welcome Hero Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 via-indigo-700 to-violet-800 text-white p-8 md:p-10 mb-8 shadow-lg shadow-indigo-500/10">
          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold text-blue-100 mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              Savitribai Phule Pune University • All Branches
            </span>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight leading-tight">
              Welcome back, {user?.name || "Student"}! 🎓
            </h1>
            <p className="mt-2 text-blue-100 text-sm md:text-base leading-relaxed">
              Your AI-powered study companion is ready. Analyze past papers, generate 8-mark revision
              notes, practice mock tests, and boost your university SGPA.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={() => navigate("/pyq-analyzer")}
              className="bg-white text-blue-700 hover:bg-blue-50 font-bold px-5 py-2.5 rounded-xl text-sm transition-all shadow-sm flex items-center gap-2 cursor-pointer"
            >
              Open PYQ Analyzer
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => navigate("/ai-notes")}
              className="bg-blue-900/60 hover:bg-blue-900 text-white font-medium px-5 py-2.5 rounded-xl text-sm transition-all border border-blue-400/30 flex items-center gap-2 cursor-pointer"
            >
              Generate AI Notes
            </button>
            <button
              onClick={() => navigate("/calculator")}
              className="bg-white/10 hover:bg-white/20 text-white font-medium px-5 py-2.5 rounded-xl text-sm transition-all border border-white/20 flex items-center gap-2 cursor-pointer backdrop-blur-xs"
            >
              <Calculator className="w-4 h-4 text-cyan-300" />
              Passing & SGPA Calculator
            </button>
            <button
              onClick={() => navigate("/profile")}
              className="bg-white/10 hover:bg-white/20 text-white font-medium px-5 py-2.5 rounded-xl text-sm transition-all border border-white/20 flex items-center gap-2 cursor-pointer backdrop-blur-xs"
            >
              <User className="w-4 h-4" />
              Account & Storage
            </button>
            <button
              onClick={() => navigate("/billing")}
              className="bg-white/10 hover:bg-white/20 text-white font-medium px-5 py-2.5 rounded-xl text-sm transition-all border border-white/20 flex items-center gap-2 cursor-pointer backdrop-blur-xs"
            >
              <CreditCard className="w-4 h-4 text-amber-300" />
              Subscription & Quotas
            </button>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">PYQ Papers</span>
              <BarChart3 className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-2xl md:text-3xl font-black text-slate-900">{paperCount}</div>
            <div className="text-xs text-emerald-600 font-semibold mt-1 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" /> 2022-2025 Analyzed
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Engineering Disciplines</span>
              <BookOpen className="w-4 h-4 text-violet-600" />
            </div>
            <div className="text-2xl md:text-3xl font-black text-slate-900">8 Branches</div>
            <div className="text-xs text-slate-500 font-semibold mt-1">
              25+ Subjects (FE, Comp, IT, Mech, E&TC, Civil, Elect, AI&DS)
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Prediction Engine</span>
              <Award className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-2xl md:text-3xl font-black text-slate-900">94.2%</div>
            <div className="text-xs text-amber-600 font-semibold mt-1">High-yield accuracy</div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">AI Tutor Status</span>
              <Sparkles className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl md:text-3xl font-black text-emerald-600">Online</div>
            <div className="text-xs text-slate-500 font-semibold mt-1">Ready for queries</div>
          </div>
        </div>

        {/* Tools & Features Grid */}
        <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
          <span>Explore Study Tools</span>
        </h2>

        <div className="grid md:grid-cols-3 gap-5 mb-10">
          {DASHBOARD_FEATURES.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={idx}
                onClick={() => navigate(feat.route)}
                className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs hover:shadow-md transition-all hover:border-blue-300 cursor-pointer group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div
                      className={`w-12 h-12 rounded-xl bg-gradient-to-tr ${feat.color} text-white flex items-center justify-center shadow-md shadow-blue-500/10 group-hover:scale-110 transition-transform`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 bg-slate-100 text-slate-600 rounded-md border border-slate-200">
                      {feat.badge}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                    {feat.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
                    {feat.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center text-xs font-bold text-blue-600 group-hover:gap-2 transition-all">
                  <span>Launch Tool</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </MainLayout>
  );
}

export default Dashboard;