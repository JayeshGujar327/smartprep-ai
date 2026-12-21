import React, { useState, useMemo } from "react";
import MainLayout from "../../components/layout/MainLayout";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { SPPU_BRANCHES, SPPU_SUBJECTS } from "../../constants/subjects";
import {
  Calculator as CalcIcon,
  GraduationCap,
  CheckCircle2,
  AlertTriangle,
  Award,
  ArrowRight,
  Plus,
  Trash2,
  Sparkles,
  BookOpen,
  Info,
  Layers,
} from "lucide-react";

// Official SPPU Grade System
const SPPU_GRADE_MAP = [
  { grade: "O", point: 10, label: "Outstanding", minPercent: 80, color: "text-emerald-600 bg-emerald-50 border-emerald-200" },
  { grade: "A+", point: 9, label: "Excellent", minPercent: 70, color: "text-blue-600 bg-blue-50 border-blue-200" },
  { grade: "A", point: 8, label: "Very Good", minPercent: 60, color: "text-indigo-600 bg-indigo-50 border-indigo-200" },
  { grade: "B+", point: 7, label: "Good", minPercent: 55, color: "text-cyan-600 bg-cyan-50 border-cyan-200" },
  { grade: "B", point: 6, label: "Above Average", minPercent: 50, color: "text-amber-600 bg-amber-50 border-amber-200" },
  { grade: "C", point: 5, label: "Average", minPercent: 45, color: "text-orange-600 bg-orange-50 border-orange-200" },
  { grade: "P", point: 4, label: "Pass", minPercent: 40, color: "text-slate-600 bg-slate-50 border-slate-200" },
  { grade: "F", point: 0, label: "Fail", minPercent: 0, color: "text-rose-600 bg-rose-50 border-rose-200" },
];

export function Calculator() {
  useDocumentTitle("SPPU Passing & SGPA Calculator");

  const [activeTab, setActiveTab] = useState("passing"); // "passing" | "sgpa"

  // ==========================================
  // TAB 1: PASSING MARKS PREDICTOR STATE
  // ==========================================
  const [inSemMarks, setInSemMarks] = useState("18");
  const [targetGrade, setTargetGrade] = useState("PASS"); // "PASS", "FIRST", "DISTINCTION", "O"
  const [selectedSubject, setSelectedSubject] = useState("web technology");

  // Calculations for Passing Predictor
  const inSem = Math.min(30, Math.max(0, Number(inSemMarks) || 0));

  const passingCalculation = useMemo(() => {
    // Official SPPU Passing Rules:
    // 1. Min 28 marks in End-Sem out of 70 is COMPULSORY.
    // 2. Aggregate (In-Sem + End-Sem) must be >= 40 out of 100.
    const minEndSemThreshold = 28;
    const requiredFor40Total = Math.max(0, 40 - inSem);
    const minEndSemToPass = Math.max(minEndSemThreshold, requiredFor40Total);

    // Target marks based on choice:
    let targetTotal = 40;
    if (targetGrade === "SECOND") targetTotal = 50;
    if (targetGrade === "FIRST") targetTotal = 60;
    if (targetGrade === "DISTINCTION") targetTotal = 70;
    if (targetGrade === "O") targetTotal = 80;

    const rawEndSemNeeded = targetTotal - inSem;
    const endSemNeeded = Math.max(minEndSemThreshold, Math.min(70, rawEndSemNeeded));
    const achievable = rawEndSemNeeded <= 70;
    const projectedTotal = inSem + endSemNeeded;

    // Determine projected SPPU grade
    let gradeObj = SPPU_GRADE_MAP.find((g) => projectedTotal >= g.minPercent) || SPPU_GRADE_MAP[SPPU_GRADE_MAP.length - 1];
    if (endSemNeeded < 28) {
      gradeObj = SPPU_GRADE_MAP.find((g) => g.grade === "F") || SPPU_GRADE_MAP[SPPU_GRADE_MAP.length - 1];
    }

    return {
      minEndSemToPass,
      endSemNeeded,
      achievable,
      projectedTotal,
      gradeObj,
      targetTotal,
      rawEndSemNeeded,
    };
  }, [inSem, targetGrade]);

  // ==========================================
  // TAB 2: SEMESTER SGPA CALCULATOR STATE
  // ==========================================
  const [semesterSubjects, setSemesterSubjects] = useState([
    { id: "1", name: "Web Technology", credits: 3, gradePoint: 8 },
    { id: "2", name: "Database Management Systems", credits: 3, gradePoint: 9 },
    { id: "3", name: "Data Science & Big Data Analytics", credits: 3, gradePoint: 8 },
    { id: "4", name: "Computer Networks & Security", credits: 3, gradePoint: 7 },
    { id: "5", name: "Elective (Cloud Computing)", credits: 3, gradePoint: 8 },
    { id: "6", name: "Laboratory Practice I", credits: 2, gradePoint: 10 },
    { id: "7", name: "Audit Course / Seminar", credits: 1, gradePoint: 9 },
  ]);

  const addSubjectRow = () => {
    setSemesterSubjects([
      ...semesterSubjects,
      {
        id: String(Date.now()),
        name: `Subject ${semesterSubjects.length + 1}`,
        credits: 3,
        gradePoint: 8,
      },
    ]);
  };

  const removeSubjectRow = (id) => {
    if (semesterSubjects.length <= 1) return;
    setSemesterSubjects(semesterSubjects.filter((s) => s.id !== id));
  };

  const updateSubject = (id, field, value) => {
    setSemesterSubjects(
      semesterSubjects.map((s) => (s.id === id ? { ...s, [field]: value } : s))
    );
  };

  const sgpaCalculation = useMemo(() => {
    const totalCredits = semesterSubjects.reduce((acc, s) => acc + (Number(s.credits) || 0), 0);
    const totalWeightedPoints = semesterSubjects.reduce(
      (acc, s) => acc + (Number(s.credits) || 0) * (Number(s.gradePoint) || 0),
      0
    );
    const sgpa = totalCredits > 0 ? (totalWeightedPoints / totalCredits).toFixed(2) : "0.00";

    // SPPU Class Classification
    const sgpaNum = parseFloat(sgpa);
    let classLabel = "Pass Class";
    let badgeColor = "bg-slate-100 text-slate-800 border-slate-200";

    if (sgpaNum >= 7.75) {
      classLabel = "First Class with Distinction (Distinction)";
      badgeColor = "bg-emerald-50 text-emerald-800 border-emerald-300";
    } else if (sgpaNum >= 6.75) {
      classLabel = "First Class";
      badgeColor = "bg-blue-50 text-blue-800 border-blue-300";
    } else if (sgpaNum >= 6.25) {
      classLabel = "Higher Second Class";
      badgeColor = "bg-indigo-50 text-indigo-800 border-indigo-300";
    } else if (sgpaNum >= 5.5) {
      classLabel = "Second Class";
      badgeColor = "bg-amber-50 text-amber-800 border-amber-300";
    } else if (sgpaNum < 4.0) {
      classLabel = "Fail (Year Down / Backlogs)";
      badgeColor = "bg-rose-50 text-rose-800 border-rose-300";
    }

    return { totalCredits, totalWeightedPoints, sgpa, classLabel, badgeColor };
  }, [semesterSubjects]);

  return (
    <MainLayout>
      <div className="max-w-6xl w-full mx-auto p-4 md:p-8">
        {/* Header Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 via-indigo-700 to-violet-800 text-white p-6 md:p-8 mb-8 shadow-lg shadow-blue-500/10">
          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold text-blue-100 mb-3">
              <GraduationCap className="w-3.5 h-3.5" />
              Savitribai Phule Pune University • Official Passing Rules
            </span>
            <h1 className="text-2xl md:text-4xl font-black tracking-tight leading-tight">
              SPPU Passing & SGPA Calculator
            </h1>
            <p className="mt-2 text-blue-100 text-xs md:text-sm leading-relaxed">
              Calculate exact End-Sem marks required to pass or achieve Distinction based on SPPU's official 28-mark passing rule and credit grade matrix.
            </p>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="mt-6 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("passing")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === "passing"
                  ? "bg-white text-blue-900 shadow-md"
                  : "bg-white/10 hover:bg-white/20 text-white border border-white/20"
              }`}
            >
              <CalcIcon className="w-3.5 h-3.5" />
              End-Sem Passing Marks Predictor
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("sgpa")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === "sgpa"
                  ? "bg-white text-blue-900 shadow-md"
                  : "bg-white/10 hover:bg-white/20 text-white border border-white/20"
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              Semester SGPA / Credit Calculator
            </button>
          </div>
        </div>

        {/* ======================================================== */}
        {/* TAB 1: END-SEM PASSING MARKS PREDICTOR */}
        {/* ======================================================== */}
        {activeTab === "passing" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Column: Input Form */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-5">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <CalcIcon className="w-4 h-4 text-blue-600" />
                  Enter Your In-Sem Score
                </h3>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <label className="font-bold text-slate-700">In-Sem Marks (out of 30)</label>
                    <span className="font-bold text-blue-600 font-mono">{inSem} / 30</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="30"
                    value={inSem}
                    onChange={(e) => setInSemMarks(e.target.value)}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                  <div className="flex items-center gap-2 mt-2">
                    <input
                      type="number"
                      min="0"
                      max="30"
                      value={inSemMarks}
                      onChange={(e) => setInSemMarks(e.target.value)}
                      className="w-24 px-3 py-1.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-900 text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <span className="text-xs text-slate-500 font-medium">
                      {inSem >= 20 ? "🎉 Strong In-Sem score!" : inSem >= 12 ? "👍 Decent score." : "⚠️ Low In-Sem score. Extra End-Sem prep needed."}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">Target Grade / Goal</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: "PASS", label: "Just Pass", sub: "40% Aggregate", min: 40 },
                      { id: "SECOND", label: "Second Class", sub: "50% Aggregate", min: 50 },
                      { id: "FIRST", label: "First Class", sub: "60% Aggregate", min: 60 },
                      { id: "DISTINCTION", label: "Distinction", sub: "70% Aggregate", min: 70 },
                      { id: "O", label: "O Grade (90%+)", sub: "80% Aggregate", min: 80 },
                    ].map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setTargetGrade(g.id)}
                        className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                          targetGrade === g.id
                            ? "border-blue-600 bg-blue-50/70 shadow-xs ring-2 ring-blue-500/20"
                            : "border-slate-200 hover:border-slate-300 bg-white"
                        }`}
                      >
                        <div className="text-xs font-bold text-slate-900">{g.label}</div>
                        <div className="text-[10px] text-slate-500 mt-0.5">{g.sub}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Official SPPU 28-Mark Rule Explainer */}
              <div className="bg-amber-50/70 border border-amber-200 rounded-3xl p-5">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-amber-950 uppercase tracking-wide">
                      Official SPPU Passing Rule
                    </h4>
                    <p className="text-xs text-amber-900/90 mt-1.5 leading-relaxed">
                      You <strong>MUST</strong> score a minimum of <strong>28 marks out of 70 in End-Sem</strong>. Even if your In-Sem is 30/30, scoring 27/70 in End-Sem results in an immediate <strong>F (Fail) Backlog</strong>. Combined aggregate must also reach 40/100.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Calculated Results & Advice */}
            <div className="lg:col-span-7 space-y-6">
              {/* Primary Verdict Card */}
              <div className="bg-white p-7 rounded-3xl border border-slate-200/80 shadow-xs relative overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4 mb-5">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-ping" />
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      End-Sem Target Analysis
                    </span>
                  </div>

                  <span className={`text-xs font-bold px-3 py-1 rounded-full border ${passingCalculation.gradeObj.color}`}>
                    Projected Grade: {passingCalculation.gradeObj.grade} ({passingCalculation.gradeObj.label})
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <div className="text-xs font-semibold text-slate-500">In-Sem Score</div>
                    <div className="text-3xl font-black text-slate-900 mt-1 font-mono">{inSem} <span className="text-xs font-normal text-slate-400">/ 30</span></div>
                    <div className="text-[10px] text-slate-500 mt-1">Units 1 & 2</div>
                  </div>

                  <div className="bg-blue-50/80 p-4 rounded-2xl border border-blue-200">
                    <div className="text-xs font-bold text-blue-700">Required in End-Sem</div>
                    <div className="text-3xl font-black text-blue-700 mt-1 font-mono">
                      {passingCalculation.endSemNeeded} <span className="text-xs font-normal text-blue-500">/ 70</span>
                    </div>
                    <div className="text-[10px] text-blue-600 font-semibold mt-1">
                      (Min 28 mandatory)
                    </div>
                  </div>

                  <div className="bg-emerald-50/80 p-4 rounded-2xl border border-emerald-200">
                    <div className="text-xs font-bold text-emerald-700">Projected Total</div>
                    <div className="text-3xl font-black text-emerald-800 mt-1 font-mono">
                      {passingCalculation.projectedTotal} <span className="text-xs font-normal text-emerald-600">/ 100</span>
                    </div>
                    <div className="text-[10px] text-emerald-700 font-semibold mt-1">
                      {passingCalculation.projectedTotal >= 40 ? "✅ Clear Pass" : "❌ Below 40"}
                    </div>
                  </div>
                </div>

                {/* Strategic Advice */}
                <div className="mt-6 pt-6 border-t border-slate-100">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5 mb-3">
                    <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                    Recommended SPPU Exam Strategy
                  </h4>

                  <div className="space-y-2.5 text-xs text-slate-600 leading-relaxed">
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-slate-900">End-Sem Question Format:</strong> The 70-mark paper covers <strong>Units 3, 4, 5, and 6</strong> (approx. 17.5 marks each).
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
                      <BookOpen className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-slate-900">To secure {passingCalculation.endSemNeeded} marks:</strong> Thoroughly master any <strong>2 full units</strong> (approx. 36 marks) to guarantee clearing the mandatory 28-mark threshold with safety buffer.
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* SPPU Credit Grade Reference Table */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-indigo-600" />
                  SPPU Credit Grade Scale
                </h4>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  {SPPU_GRADE_MAP.map((g) => (
                    <div key={g.grade} className={`p-2.5 rounded-xl border ${g.color}`}>
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-sm">{g.grade}</span>
                        <span className="font-mono text-[11px] font-bold">Pt: {g.point}</span>
                      </div>
                      <div className="text-[10px] mt-0.5 font-medium">{g.label} ({g.minPercent}%+)</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 2: SEMESTER SGPA CALCULATOR */}
        {/* ======================================================== */}
        {activeTab === "sgpa" && (
          <div className="space-y-6">
            {/* SGPA Summary Banner */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Semester SGPA Prediction
                </span>
                <div className="flex items-baseline gap-3 mt-1">
                  <span className="text-4xl md:text-5xl font-black text-blue-600 font-mono tracking-tight">
                    {sgpaCalculation.sgpa}
                  </span>
                  <span className="text-xs text-slate-400 font-semibold">/ 10.00 Max</span>
                </div>
                <div className="mt-2">
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${sgpaCalculation.badgeColor}`}>
                    {sgpaCalculation.classLabel}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-6 text-xs text-slate-600">
                <div className="text-center">
                  <div className="text-slate-400 font-semibold uppercase text-[10px]">Total Credits</div>
                  <div className="text-2xl font-black text-slate-900 font-mono mt-0.5">
                    {sgpaCalculation.totalCredits}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-slate-400 font-semibold uppercase text-[10px]">Grade Points Total</div>
                  <div className="text-2xl font-black text-slate-900 font-mono mt-0.5">
                    {sgpaCalculation.totalWeightedPoints}
                  </div>
                </div>
              </div>
            </div>

            {/* Subject Grade Table */}
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Semester Course List</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Adjust course credits and expected grades to see real-time SGPA calculation.</p>
                </div>
                <button
                  type="button"
                  onClick={addSubjectRow}
                  className="px-3.5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Course
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px] border-b border-slate-100">
                    <tr>
                      <th className="py-3 px-4">Course / Subject Name</th>
                      <th className="py-3 px-4 w-28">Credits</th>
                      <th className="py-3 px-4 w-40">Expected Grade</th>
                      <th className="py-3 px-4 w-24">Grade Points</th>
                      <th className="py-3 px-4 w-16 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {semesterSubjects.map((sub, idx) => (
                      <tr key={sub.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-3 px-4">
                          <input
                            type="text"
                            value={sub.name}
                            onChange={(e) => updateSubject(sub.id, "name", e.target.value)}
                            placeholder={`Course ${idx + 1}`}
                            className="w-full font-semibold text-slate-900 bg-transparent focus:outline-none focus:ring-1 focus:ring-blue-500 rounded px-1.5 py-1"
                          />
                        </td>
                        <td className="py-3 px-4">
                          <select
                            value={sub.credits}
                            onChange={(e) => updateSubject(sub.id, "credits", Number(e.target.value))}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 font-bold text-slate-800"
                          >
                            <option value={1}>1 Credit</option>
                            <option value={2}>2 Credits</option>
                            <option value={3}>3 Credits</option>
                            <option value={4}>4 Credits</option>
                          </select>
                        </td>
                        <td className="py-3 px-4">
                          <select
                            value={sub.gradePoint}
                            onChange={(e) => updateSubject(sub.id, "gradePoint", Number(e.target.value))}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 font-bold text-slate-800"
                          >
                            {SPPU_GRADE_MAP.map((g) => (
                              <option key={g.grade} value={g.point}>
                                {g.grade} ({g.label} - {g.point} Pts)
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3 px-4 font-mono font-bold text-slate-800">
                          {sub.credits * sub.gradePoint} Pts
                        </td>
                        <td className="py-3 px-4 text-center">
                          <button
                            type="button"
                            onClick={() => removeSubjectRow(sub.id)}
                            disabled={semesterSubjects.length <= 1}
                            className="text-slate-400 hover:text-rose-600 disabled:opacity-30 transition-colors p-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}

export default Calculator;
