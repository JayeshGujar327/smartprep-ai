import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import MainLayout from "../../components/layout/MainLayout";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { SPPU_SUBJECTS, SPPU_BRANCHES, getSubjectsByBranch } from "../../constants/subjects";
import { getUnitAnalysis, getSubjectNotes } from "../../services/smartprepService";
import {
  BookOpen,
  Sparkles,
  CheckCircle,
  ArrowRight,
  TrendingUp,
  FileText,
  HelpCircle,
  Layers,
  GraduationCap,
} from "lucide-react";

export function Subjects() {
  useDocumentTitle("Syllabus & Course Explorer • All Branches • SPPU");
  const [selectedBranch, setSelectedBranch] = useState("all");
  const [selectedSubject, setSelectedSubject] = useState(SPPU_SUBJECTS[0]);
  const [unitAnalysis, setUnitAnalysis] = useState([]);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const filteredSubjects = getSubjectsByBranch(selectedBranch);

  const handleBranchChange = (branchId) => {
    setSelectedBranch(branchId);
    const branchSubs = getSubjectsByBranch(branchId);
    if (branchSubs.length > 0 && !branchSubs.some((s) => s.id === selectedSubject?.id)) {
      setSelectedSubject(branchSubs[0]);
    }
  };

  useEffect(() => {
    let isMounted = true;
    const fetchData = async () => {
      setLoading(true);
      try {
        const [analysisRes, notesRes] = await Promise.all([
          getUnitAnalysis(selectedSubject.id).catch(() => []),
          getSubjectNotes(selectedSubject.id).catch(() => []),
        ]);
        if (isMounted) {
          setUnitAnalysis(Array.isArray(analysisRes) ? analysisRes : []);
          setNotes(Array.isArray(notesRes) ? notesRes : []);
        }
      } catch (err) {
        console.error("Failed to fetch syllabus curriculum:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchData();
    return () => {
      isMounted = false;
    };
  }, [selectedSubject]);

  // Combine official syllabus units (1-6) with analysis data
  const combinedUnits = (selectedSubject?.units || []).map((u, index) => {
    // Find matching unit analysis if available
    const analysis =
      unitAnalysis.find(
        (a) =>
          a.unitName?.toLowerCase().includes(`unit ${u.unit}`) ||
          a.unitName?.toLowerCase().includes(`unit-${u.unit}`)
      ) || unitAnalysis[index] || {};

    const veryHigh = Array.isArray(analysis?.veryHighChance) ? analysis.veryHighChance : [];
    const high = Array.isArray(analysis?.highChance) ? analysis.highChance : [];
    const rare = Array.isArray(analysis?.rareQuestions) ? analysis.rareQuestions : [];

    const highYieldTopics = [...veryHigh, ...high].slice(0, 5);

    return {
      unitNumber: u.unit,
      title: u.title,
      weightage: u.unit <= 2 ? "In-Sem Exam • 15 Marks" : "End-Sem Exam • 18 Marks",
      examType: u.unit <= 2 ? "In-Sem (30M)" : "End-Sem (70M)",
      highYieldTopics,
      rareQuestions: rare,
    };
  });

  return (
    <MainLayout>
      <div className="max-w-7xl w-full mx-auto p-4 md:p-8">
        {/* Header Banner */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-blue-700 text-xs font-bold mb-3">
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Savitribai Phule Pune University • Engineering Curriculum • All Branches</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
            SPPU Syllabus & Course Explorer
          </h1>
          <p className="text-sm text-slate-500 mt-1 max-w-3xl">
            Official 6-unit syllabus breakdown for all SPPU engineering branches. Select your branch to explore unit weightage, identify high-probability exam topics, and launch AI revision notes.
          </p>
        </div>

        {/* Branch Filter Pills Bar */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-blue-600" />
              Filter by Engineering Branch:
            </span>
            <span className="text-xs font-semibold text-slate-400">
              Showing {filteredSubjects.length} subjects
            </span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {SPPU_BRANCHES.map((b) => {
              const isCurrent = selectedBranch === b.id;
              const count = b.id === "all" ? SPPU_SUBJECTS.length : SPPU_SUBJECTS.filter((s) => s.branchId === b.id).length;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => handleBranchChange(b.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    isCurrent
                      ? "bg-blue-600 text-white shadow-md shadow-blue-500/20 ring-2 ring-blue-500/30"
                      : "bg-white text-slate-700 border border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  <span>{b.icon}</span>
                  <span>{b.short}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                      isCurrent ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Subject Selection Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 mb-8">
          {filteredSubjects.map((subj) => {
            const isSelected = selectedSubject?.id === subj.id;
            return (
              <button
                key={subj.id}
                type="button"
                onClick={() => setSelectedSubject(subj)}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer relative overflow-hidden ${
                  isSelected
                    ? "border-blue-600 bg-blue-50/80 shadow-sm shadow-blue-500/10 ring-2 ring-blue-500/20"
                    : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-2xl">{subj.icon}</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200">
                    {subj.branchId?.toUpperCase() || "SPPU"}
                  </span>
                </div>
                <div className="font-bold text-slate-900 text-sm leading-tight line-clamp-1">
                  {subj.name}
                </div>
                <div className="text-[11px] font-semibold text-slate-400 mt-1">
                  {subj.code} • {subj.sem}
                </div>
                <div className="text-[10px] text-blue-600 font-medium mt-1 truncate">
                  {subj.branch}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Subject Overview Card */}
        {selectedSubject && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-md border border-blue-200">
                  Course Code: {selectedSubject.code}
                </span>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200">
                  {selectedSubject.branch}
                </span>
                <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-md">
                  {selectedSubject.sem}
                </span>
                <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-md border border-indigo-200">
                  {selectedSubject.pattern}
                </span>
              </div>
              <h2 className="text-2xl font-black text-slate-900">{selectedSubject.name}</h2>
              <p className="text-xs text-slate-500 mt-1">
                Curated 6-unit structure as prescribed by the Board of Studies in {selectedSubject.branch}, Savitribai Phule Pune University.
              </p>
            </div>

          <div className="flex items-center gap-2 self-start md:self-auto">
            <button
              type="button"
              onClick={() => navigate(`/pyq-analyzer`)}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>PYQ Trend Matrix</span>
            </button>
            <button
              type="button"
              onClick={() =>
                navigate(
                  `/ai-chat?q=Provide%20a%20study%20plan%20for%20${encodeURIComponent(
                    selectedSubject.name
                  )}%20SPPU%20exams`
                )
              }
              className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-bold text-xs px-3.5 py-2.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              <span>Ask AI Tutor</span>
            </button>
          </div>
        </div>
        )}

        {/* Units Grid */}
        <div className="mb-10">
          <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
            <span>Syllabus Units & Exam Weightage</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
              6 Units Total
            </span>
          </h3>

          {loading ? (
            <div className="p-12 text-center text-slate-400 text-sm bg-white rounded-2xl border border-slate-200">
              Loading syllabus curriculum for {selectedSubject.name}...
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-5">
              {combinedUnits.map((u) => (
                <div
                  key={u.unitNumber}
                  className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs hover:border-blue-200 hover:shadow-sm transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-100">
                        Unit {u.unitNumber}
                      </span>
                      <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200">
                        {u.weightage}
                      </span>
                    </div>

                    <h4 className="text-base font-bold text-slate-900 mb-2 leading-snug">
                      {u.title}
                    </h4>

                    {/* High-yield Topics */}
                    <div className="mt-4">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                        High-Yield Recurring Exam Topics
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {u.highYieldTopics.length > 0 ? (
                          u.highYieldTopics.map((topic, ti) => (
                            <button
                              key={ti}
                              type="button"
                              onClick={() => navigate(`/ai-notes?topic=${encodeURIComponent(topic)}`)}
                              className="text-xs bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200/80 hover:border-blue-300 px-2.5 py-1 rounded-lg transition-colors cursor-pointer text-left"
                              title="Click to generate 8-mark notes for this topic"
                            >
                              • {topic}
                            </button>
                          ))
                        ) : (
                          <button
                            type="button"
                            onClick={() => navigate(`/ai-notes?topic=${encodeURIComponent(u.title)}`)}
                            className="text-xs bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200/80 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                          >
                            • {u.title} (Core Concepts)
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                      <span>{u.examType}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        navigate(
                          `/ai-chat?q=Explain%20Unit%20${u.unitNumber}%20(${encodeURIComponent(
                            u.title
                          )})%20in%20${encodeURIComponent(selectedSubject.name)}`
                        )
                      }
                      className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Ask AI Tutor</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Curated Unit Revision Outlines */}
        <div className="mt-10">
          <div className="mb-4">
            <h3 className="text-xl font-bold text-slate-900 mb-1 flex items-center gap-2">
              <FileText className="w-5 h-5 text-indigo-600" />
              <span>Curated Unit Revision Outlines</span>
            </h3>
            <p className="text-xs text-slate-500">
              Quick breakdown of syllabus subtopics with instant AI note generator links.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {notes.length === 0 ? (
              <div className="col-span-3 text-center text-xs text-slate-400 py-6 bg-white rounded-2xl border border-slate-200">
                Detailed notes catalog updating for {selectedSubject.name}...
              </div>
            ) : (
              notes.map((n, idx) => (
                <div key={idx} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                  <h4 className="font-bold text-slate-900 text-sm mb-3 text-blue-700">
                    {n.unit}
                  </h4>
                  <ul className="space-y-2 text-xs text-slate-600">
                    {(n.topics || []).map((t, ti) => (
                      <li key={ti} className="flex items-center justify-between group">
                        <span className="flex items-center gap-2 truncate pr-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0"></span>
                          <span className="truncate">{t}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => navigate(`/ai-notes?topic=${encodeURIComponent(t)}`)}
                          className="opacity-0 group-hover:opacity-100 text-[11px] text-blue-600 font-bold hover:underline transition-opacity shrink-0 cursor-pointer"
                        >
                          Notes →
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
}

export default Subjects;
