import { Link } from "react-router-dom";
import MainLayout from "../../components/layout/MainLayout";
import { TeamSection } from "../../components/common/TeamSection";
import { useAuth } from "../../hooks/useAuth";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import {
  Sparkles,
  BarChart3,
  FileText,
  MessageSquare,
  ArrowRight,
  Calculator,
  Users,
} from "lucide-react";

function Home() {
  const { isAuthenticated } = useAuth();
  useDocumentTitle("SmartPrep AI • SPPU Engineering Exam Platform");

  return (
    <MainLayout>
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 px-4 md:px-8 text-center bg-radial from-blue-50 via-slate-50 to-slate-50">
        <div className="max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-100/80 border border-blue-200/80 text-blue-800 text-xs font-bold uppercase tracking-wider mb-6">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            Savitribai Phule Pune University • AI Exam Platform
          </div>

          <h1 className="text-4xl md:text-6xl font-black text-slate-950 tracking-tight leading-[1.15]">
            Master Your SPPU Exams with{" "}
            <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent">
              AI-Powered PYQ Intelligence
            </span>
          </h1>

          <p className="mt-5 text-base md:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Stop guessing what to study. Analyze 2022-2025 question papers, predict recurring 8-mark
            theory questions, generate instant topper revision notes, and chat with your AI exam tutor.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to={isAuthenticated ? "/dashboard" : "/login"}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-7 py-3.5 rounded-xl shadow-lg shadow-blue-500/20 transition-all hover:scale-[1.02] flex items-center gap-2 text-sm cursor-pointer"
            >
              <span>{isAuthenticated ? "Go to Dashboard" : "Get Started Free"}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/pyq-analyzer"
              className="bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-bold px-6 py-3.5 rounded-xl transition-all shadow-xs text-sm flex items-center gap-2 cursor-pointer"
            >
              <BarChart3 className="w-4 h-4 text-blue-600" />
              <span>Explore PYQ Analyzer</span>
            </Link>

            <Link
              to="/calculator"
              className="bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-bold px-6 py-3.5 rounded-xl transition-all shadow-xs text-sm flex items-center gap-2 cursor-pointer"
            >
              <Calculator className="w-4 h-4 text-indigo-600" />
              <span>Passing & SGPA Calculator</span>
            </Link>
          </div>

          {/* Social Proof / Metrics */}
          <div className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto pt-8 border-t border-slate-200/60">
            <div>
              <div className="text-2xl md:text-3xl font-black text-slate-900">30M+70M</div>
              <div className="text-xs font-semibold text-slate-500 mt-0.5">In-Sem & End-Sem Pattern</div>
            </div>
            <div>
              <div className="text-2xl md:text-3xl font-black text-blue-600">80%+</div>
              <div className="text-xs font-semibold text-slate-500 mt-0.5">Recurrence Accuracy</div>
            </div>
            <div>
              <div className="text-2xl md:text-3xl font-black text-indigo-600">8+ Branches</div>
              <div className="text-xs font-semibold text-slate-500 mt-0.5">25+ SPPU Subjects</div>
            </div>
            <div>
              <div className="text-2xl md:text-3xl font-black text-emerald-600">8-Mark</div>
              <div className="text-xs font-semibold text-slate-500 mt-0.5">Standard Model Answers</div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section className="py-16 px-4 md:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-xl mx-auto mb-12">
          <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
            Everything You Need to Clear SPPU Exams
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            A targeted toolset engineered around Pune University examination criteria and marking patterns.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-7 rounded-3xl border border-slate-200/80 shadow-xs hover:border-blue-300 transition-all group">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
              <BarChart3 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">PYQ Analyzer</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Scan through all past university papers to uncover recurrence patterns and frequency
              charts for high-yield questions.
            </p>
          </div>

          <div className="bg-white p-7 rounded-3xl border border-slate-200/80 shadow-xs hover:border-violet-300 transition-all group">
            <div className="w-12 h-12 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">AI 8-Mark Notes</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Generate structured answers with clear definitions, block diagrams, advantages, and
              viva questions formatted for maximum marks.
            </p>
          </div>

          <div className="bg-white p-7 rounded-3xl border border-slate-200/80 shadow-xs hover:border-emerald-300 transition-all group">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
              <MessageSquare className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">SPPU AI Exam Tutor</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Clear syllabus doubts in real-time. Ask for algorithm explanations, comparative tables,
              and exam presentation strategies.
            </p>
          </div>

          <div className="bg-white p-7 rounded-3xl border border-slate-200/80 shadow-xs hover:border-indigo-300 transition-all group">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
              <Calculator className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Passing Calculator</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Input In-Sem marks to calculate exact End-Sem scores required under SPPU's 28-mark threshold rule and predict semester SGPA.
            </p>
          </div>
        </div>
      </section>

      {/* About & 4 Developers Section */}
      <section id="about" className="py-16 px-4 md:px-8 max-w-7xl mx-auto border-t border-slate-200/70">
        <TeamSection />

        <div className="mt-8 text-center">
          <Link
            to="/about"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 font-bold text-xs shadow-xs transition-all"
          >
            <Users className="w-4 h-4 text-blue-600" />
            <span>Read More About SmartPrep AI & Our Team</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>
    </MainLayout>
  );
}

export default Home;
