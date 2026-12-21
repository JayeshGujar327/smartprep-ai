import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import MainLayout from "../../components/layout/MainLayout";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { SPPU_BRANCHES, SPPU_SUBJECTS, getSubjectsByBranch } from "../../constants/subjects";
import {
  getPapers,
  getTopicAnalysis,
  getPredictions,
  getUnitAnalysis,
  uploadPaper,
} from "../../services/smartprepService";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import {
  BarChart3,
  Sparkles,
  Upload,
  BookOpen,
  TrendingUp,
  FileText,
  CheckCircle,
  AlertTriangle,
  PlusCircle,
  X,
  Layers,
  GraduationCap,
} from "lucide-react";
import SPPUQuestionPaperModal from "../../components/papers/SPPUQuestionPaperModal";

function PYQAnalyzer() {
  useDocumentTitle("PYQ Analyzer & Exam Predictor • All Branches • SPPU");
  const [papers, setPapers] = useState([]);
  const [analysis, setAnalysis] = useState([]);
  const [prediction, setPrediction] = useState({
    veryHigh: [],
    high: [],
    medium: [],
  });
  const [unitAnalysis, setUnitAnalysis] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState("all");
  const [selectedSubject, setSelectedSubject] = useState("web technology");
  const [loading, setLoading] = useState(true);

  // Upload modal state
  const [showUploadModal, setShowUploadModal] = useState(false);

  const navigate = useNavigate();

  const displayedSubjects = getSubjectsByBranch(selectedBranch);
  const allSubjectKeys = SPPU_SUBJECTS.map((s) => s.queryKey);

  const loadDataForSubject = async (subject = selectedSubject) => {
    setLoading(true);
    try {
      const [papersData, analysisData, predictionData, unitData] =
        await Promise.all([
          getPapers(),
          getTopicAnalysis(subject),
          getPredictions(subject),
          getUnitAnalysis(subject),
        ]);

      setPapers(papersData || []);
      setAnalysis(analysisData || []);
      setPrediction(predictionData || { veryHigh: [], high: [], medium: [] });
      setUnitAnalysis(unitData || []);
    } catch (error) {
      console.error("Error loading PYQ data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDataForSubject(selectedSubject);
  }, [selectedSubject]);

  const handleUploadSubmit = async (paperData) => {
    try {
      await uploadPaper(paperData);
      toast.success("Question Paper uploaded and indexed successfully into PYQ Matrix!");
      setShowUploadModal(false);
      loadDataForSubject(paperData.subject || selectedSubject);
    } catch (err) {
      toast.error("Failed to upload paper: " + err.message);
      throw err;
    }
  };

  const veryHigh = prediction?.veryHigh || [];
  const high = prediction?.high || [];
  const medium = prediction?.medium || [];

  // Top 10 topics for the chart
  const chartData = (analysis || []).slice(0, 10).map((item) => ({
    name: item.topic.length > 14 ? item.topic.substring(0, 14) + "..." : item.topic,
    fullName: item.topic,
    count: item.count,
  }));

  const COLORS = ["#2563eb", "#3b82f6", "#60a5fa", "#818cf8", "#a78bfa", "#c084fc", "#e879f9", "#f472b6", "#fb7185", "#f87171"];

  return (
    <MainLayout>
      <div className="max-w-7xl w-full mx-auto p-4 md:p-8">
        {/* Title Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-200">
                SPPU PYQ Prediction Engine
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight mt-1">
              PYQ Analyzer & Prediction Engine
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Historical frequency analysis from 2022-2025 Pune University question papers
            </p>
          </div>

          <button
            onClick={() => setShowUploadModal(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-5 py-3 rounded-xl shadow-md shadow-blue-500/20 transition-all cursor-pointer self-start md:self-auto"
          >
            <Upload className="w-4 h-4" />
            Upload New Paper
          </button>
        </div>

        {/* Dashboard Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Total Papers
            </span>
            <p className="text-3xl font-black text-slate-900 mt-1">{papers.length}</p>
            <span className="text-[11px] text-slate-500">In repository</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Topics Identified
            </span>
            <p className="text-3xl font-black text-blue-600 mt-1">{analysis.length}</p>
            <span className="text-[11px] text-slate-500">Extracted from papers</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
            <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">
              ⭐ Very High Chance
            </span>
            <p className="text-3xl font-black text-emerald-600 mt-1">{veryHigh.length}</p>
            <span className="text-[11px] text-slate-500">High mark yield</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
            <span className="text-xs font-bold text-amber-500 uppercase tracking-wider">
              🔥 High Chance
            </span>
            <p className="text-3xl font-black text-amber-500 mt-1">{high.length}</p>
            <span className="text-[11px] text-slate-500">Recurring questions</span>
          </div>
        </div>

        {/* Branch & Subject Navigation Controls */}
        <div className="mb-8 space-y-3">
          {/* Branch Filter Pills */}
          <div>
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-blue-600" />
              Engineering Branch:
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {SPPU_BRANCHES.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    setSelectedBranch(b.id);
                    const branchSubs = getSubjectsByBranch(b.id);
                    if (branchSubs.length > 0) setSelectedSubject(branchSubs[0].queryKey);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                    selectedBranch === b.id
                      ? "bg-slate-900 text-white shadow-xs"
                      : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <span>{b.icon}</span>
                  <span>{b.short}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Subjects in Selected Branch */}
          <div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Select Subject ({displayedSubjects.length}):
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
              {displayedSubjects.map((subj) => (
                <button
                  key={subj.id}
                  type="button"
                  onClick={() => setSelectedSubject(subj.queryKey)}
                  className={`px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider shrink-0 transition-all cursor-pointer flex items-center gap-1.5 ${
                    selectedSubject === subj.queryKey
                      ? "bg-blue-600 text-white shadow-md shadow-blue-500/20 scale-[1.02]"
                      : "bg-white text-slate-600 border border-slate-200/80 hover:bg-slate-100"
                  }`}
                >
                  <span>{subj.icon}</span>
                  <span>{subj.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Recharts Analytics Section */}
        {chartData.length > 0 && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs mb-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-blue-600" />
                  Top Repeating Examination Topics Frequency
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Number of times each concept appeared across SPPU in-sem and end-sem papers
                </p>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 bg-slate-100 text-slate-600 rounded-md">
                Frequency Graph
              </span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: "#64748b" }}
                    angle={-20}
                    textAnchor="end"
                  />
                  <YAxis tick={{ fontSize: 11, fill: "#64748b" }} />
                  <Tooltip
                    formatter={(value, name, props) => [`${value} Occurrences`, props.payload.fullName]}
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      color: "#fff",
                      borderRadius: "12px",
                      border: "none",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Prediction Cards */}
        <div className="mb-10">
          <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            Predicted Questions for Upcoming SPPU Exam ({selectedSubject.toUpperCase()})
          </h2>

          <div className="grid md:grid-cols-3 gap-6">
            {/* Very High Chance */}
            <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-bold text-emerald-800 flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"></span>
                    ⭐ Very High Chance
                  </h3>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-md">
                    8 Marks Focus
                  </span>
                </div>
                <div className="space-y-2.5">
                  {veryHigh.slice(0, 7).map((topic, index) => (
                    <div
                      key={index}
                      onClick={() => navigate(`/ai-notes?topic=${encodeURIComponent(topic)}`)}
                      className="group cursor-pointer bg-white p-3 rounded-xl border border-emerald-100 shadow-2xs hover:border-emerald-300 hover:shadow-xs transition-all flex items-center justify-between"
                    >
                      <span className="text-xs font-medium text-slate-800 group-hover:text-emerald-700">
                        • {topic}
                      </span>
                      <span className="text-[10px] text-emerald-600 font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                        Notes →
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <p className="text-[11px] text-emerald-700/80 mt-4 font-medium">
                Tip: Click any topic to instantly generate full 8-mark SPPU answer notes.
              </p>
            </div>

            {/* High Chance */}
            <div className="bg-amber-50/60 border border-amber-200/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-bold text-amber-900 flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-amber-500"></span>
                    🔥 High Chance
                  </h3>
                  <span className="text-xs font-bold text-amber-700 bg-amber-100/80 px-2 py-0.5 rounded-md">
                    6-8 Marks
                  </span>
                </div>
                <div className="space-y-2.5">
                  {high.slice(0, 7).map((topic, index) => (
                    <div
                      key={index}
                      onClick={() => navigate(`/ai-notes?topic=${encodeURIComponent(topic)}`)}
                      className="group cursor-pointer bg-white p-3 rounded-xl border border-amber-100 shadow-2xs hover:border-amber-300 hover:shadow-xs transition-all flex items-center justify-between"
                    >
                      <span className="text-xs font-medium text-slate-800 group-hover:text-amber-800">
                        • {topic}
                      </span>
                      <span className="text-[10px] text-amber-600 font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                        Notes →
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <p className="text-[11px] text-amber-700/80 mt-4 font-medium">
                Recurring alternate-year questions in university theory papers.
              </p>
            </div>

            {/* Medium Chance */}
            <div className="bg-blue-50/60 border border-blue-200/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-bold text-blue-900 flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-blue-500"></span>
                    📘 Medium Chance
                  </h3>
                  <span className="text-xs font-bold text-blue-700 bg-blue-100/80 px-2 py-0.5 rounded-md">
                    4-6 Marks
                  </span>
                </div>
                <div className="space-y-2.5">
                  {medium.slice(0, 7).map((topic, index) => (
                    <div
                      key={index}
                      onClick={() => navigate(`/ai-notes?topic=${encodeURIComponent(topic)}`)}
                      className="group cursor-pointer bg-white p-3 rounded-xl border border-blue-100 shadow-2xs hover:border-blue-300 hover:shadow-xs transition-all flex items-center justify-between"
                    >
                      <span className="text-xs font-medium text-slate-800 group-hover:text-blue-800">
                        • {topic}
                      </span>
                      <span className="text-[10px] text-blue-600 font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                        Notes →
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <p className="text-[11px] text-blue-700/80 mt-4 font-medium">
                Sub-questions and short note writing topics.
              </p>
            </div>
          </div>
        </div>

        {/* Unit Breakdown */}
        {unitAnalysis.length > 0 && (
          <div className="mb-10">
            <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-600" />
              Syllabus Unit-Wise Breakdown
            </h2>

            <div className="space-y-4">
              {unitAnalysis.map((unit, index) => (
                <div
                  key={index}
                  className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs"
                >
                  <h3 className="text-base font-bold text-slate-900 mb-4 text-blue-700">
                    {unit.unitName}
                  </h3>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="bg-emerald-50/70 p-4 rounded-xl border border-emerald-100">
                      <h4 className="font-bold text-emerald-800 text-xs mb-2">
                        ⭐ Very High Chance
                      </h4>
                      <div className="space-y-1.5">
                        {unit.veryHighChance.map((topic, i) => (
                          <div
                            key={i}
                            onClick={() => navigate(`/ai-notes?topic=${encodeURIComponent(topic)}`)}
                            className="text-xs text-slate-700 cursor-pointer hover:text-emerald-700 font-medium"
                          >
                            • {topic}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-amber-50/70 p-4 rounded-xl border border-amber-100">
                      <h4 className="font-bold text-amber-800 text-xs mb-2">🔥 High Chance</h4>
                      <div className="space-y-1.5">
                        {unit.highChance.map((topic, i) => (
                          <div
                            key={i}
                            onClick={() => navigate(`/ai-notes?topic=${encodeURIComponent(topic)}`)}
                            className="text-xs text-slate-700 cursor-pointer hover:text-amber-700 font-medium"
                          >
                            • {topic}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-rose-50/70 p-4 rounded-xl border border-rose-100">
                      <h4 className="font-bold text-rose-800 text-xs mb-2">⚡ Rare Questions</h4>
                      <div className="space-y-1.5">
                        {unit.rareQuestions.map((topic, i) => (
                          <div
                            key={i}
                            onClick={() => navigate(`/ai-notes?topic=${encodeURIComponent(topic)}`)}
                            className="text-xs text-slate-700 cursor-pointer hover:text-rose-700 font-medium"
                          >
                            • {topic}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Uploaded Papers List */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" />
              Indexed University Question Papers ({papers.length})
            </h2>
            <button
              onClick={() => setShowUploadModal(true)}
              className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" /> Add Paper
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {papers.map((paper) => (
              <div
                key={paper.id || paper._id}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-md">
                      {paper.subject}
                    </span>
                    <span className="text-xs font-semibold text-slate-400">
                      {paper.examYear} • {paper.examType}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-3 font-mono bg-slate-50 p-2.5 rounded-xl border border-slate-100 leading-relaxed">
                    {paper.content}
                  </p>
                </div>

                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                  <span>Savitribai Phule Pune University</span>
                  <span className="text-emerald-600 font-semibold flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" /> Indexed
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SPPU Authentic Question Paper Upload Modal */}
      <SPPUQuestionPaperModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onSubmit={handleUploadSubmit}
        subjects={allSubjectKeys}
        initialSubject={selectedSubject}
      />
    </MainLayout>
  );
}

export default PYQAnalyzer;
