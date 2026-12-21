import MainLayout from "../../components/layout/MainLayout";
import { TeamSection } from "../../components/common/TeamSection";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { PROJECT_INFO } from "../../constants/team";
import { Sparkles, Target, Layers, Cpu, CheckCircle2 } from "lucide-react";

export function About() {
  useDocumentTitle("About & Team • SmartPrep AI");

  return (
    <MainLayout>
      <div className="max-w-7xl w-full mx-auto p-4 md:p-8 space-y-12">
        {/* Hero Overview Banner */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 via-indigo-700 to-violet-800 text-white p-8 md:p-12 shadow-lg shadow-indigo-500/10">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold text-blue-100 mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              {PROJECT_INFO.subtitle}
            </span>
            <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-tight">
              About {PROJECT_INFO.title}
            </h1>
            <p className="mt-4 text-blue-100 text-sm md:text-base leading-relaxed">
              {PROJECT_INFO.abstract}
            </p>
          </div>
        </section>

        {/* Project Objectives & Core Modules */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
            <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
              <Target className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-slate-900 mb-2">Problem Statement</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Engineering students spend hours manually sorting past university PDFs to spot recurring topics and calculate In-Sem / End-Sem passing requirements.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
            <div className="w-11 h-11 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center mb-4">
              <Cpu className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-slate-900 mb-2">AI-First Solution</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Combines automated SPPU PDF parsing, frequency scoring, and Google Gemini AI to generate structured 8-mark answers, unit priorities, and practice tests.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
            <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
              <Layers className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold text-slate-900 mb-2">Multi-Branch Coverage</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Supports 8+ SPPU engineering disciplines including FE Common, Computer, IT, E&TC, Mechanical, Civil, Electrical, and AI & Data Science.
            </p>
          </div>
        </section>

        {/* 4 Developers & Roles Section */}
        <section id="team">
          <TeamSection />
        </section>

        {/* Key Deliverables Summary */}
        <section className="bg-white rounded-3xl border border-slate-200/80 p-6 md:p-8 shadow-xs">
          <h2 className="text-lg font-black text-slate-900 mb-4">
            Key Project Highlights
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs text-slate-700">
            {[
              "Automated SPPU Question Paper PDF Extraction & Indexing",
              "AI-Generated 8-Mark Exam Answers with Viva Questions",
              "PYQ Recurrence Matrix & High-Yield Topic Predictor",
              "Official SPPU 28-Mark End-Sem & SGPA Calculator",
              "Redis Caching & Rate-Limiting with MongoDB Fallback",
              "59+ Automated Unit & Integration Tests (Vitest)",
            ].map((item) => (
              <div
                key={item}
                className="flex items-start gap-2.5 p-3 rounded-2xl bg-slate-50 border border-slate-200/70"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span className="font-semibold">{item}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </MainLayout>
  );
}

export default About;
