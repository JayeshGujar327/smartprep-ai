import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import MainLayout from "../../components/layout/MainLayout";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { getMockTests, generateAIMockTest } from "../../services/smartprepService";
import { SPPU_SUBJECTS } from "../../constants/subjects";
import { CheckCircle2, Award, Timer, RotateCcw, Sparkles } from "lucide-react";

function MockTests() {
  useDocumentTitle("Mock Exam Practice");
  const [tests, setTests] = useState([]);
  const [currentTest, setCurrentTest] = useState(null);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [genSubject, setGenSubject] = useState("Web Technology");
  const [genTopic, setGenTopic] = useState("");
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    const loadTests = async () => {
      try {
        const data = await getMockTests();
        setTests(data);
        if (data.length > 0) {
          setCurrentTest(data[0]);
        }
      } catch (err) {
        console.error("Failed to load mock tests:", err);
      } finally {
        setLoading(false);
      }
    };
    loadTests();
  }, []);

  const handleSelectOption = (questionIndex, optionIndex) => {
    if (isSubmitted) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionIndex]: optionIndex,
    }));
  };

  const handleSubmit = () => {
    if (!currentTest) return;
    let total = 0;
    currentTest.questions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correctAnswer) {
        total++;
      }
    });
    setScore(total);
    setIsSubmitted(true);
    toast.success(`Test Completed! Score: ${total} / ${currentTest.questions.length}`);
  };

  const handleReset = () => {
    setSelectedAnswers({});
    setIsSubmitted(false);
    setScore(0);
  };

  const handleGenerateAITest = async (e) => {
    e.preventDefault();
    if (generating) return;
    try {
      setGenerating(true);
      const created = await generateAIMockTest({
        subject: genSubject,
        topic: genTopic,
        count: 5,
      });
      setTests((prev) => [created, ...prev]);
      setCurrentTest(created);
      handleReset();
      setGenTopic("");
      toast.success("Generated Custom AI Mock Test!");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to generate AI mock test (login required)");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <MainLayout>
      <div className="max-w-5xl w-full mx-auto p-4 md:p-8">
        {/* Header */}
        <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <CheckCircle2 className="w-8 h-8 text-amber-500" />
              SPPU AI Mock Tests
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Practice high-frequency university objective and conceptual questions
            </p>
          </div>

          {/* Test Selector */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500 uppercase">Test:</span>
            <select
              value={currentTest?.id || ""}
              onChange={(e) => {
                const found = tests.find((t) => t.id === e.target.value);
                if (found) {
                  setCurrentTest(found);
                  handleReset();
                }
              }}
              className="text-xs font-semibold bg-white border border-slate-200 rounded-xl px-3 py-2 shadow-2xs focus:outline-hidden focus:ring-2 focus:ring-amber-500"
            >
              {tests.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Structured AI Mock Test Generator Card */}
        <form
          onSubmit={handleGenerateAITest}
          className="mb-6 bg-gradient-to-r from-amber-50 via-white to-blue-50 border border-amber-200/80 rounded-2xl p-4 shadow-xs flex flex-col md:flex-row items-stretch md:items-center gap-3"
        >
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="text-xs">
              <div className="font-black text-slate-900">AI Quiz Generator</div>
              <div className="text-[11px] text-slate-500">Gemini JSON + Zod</div>
            </div>
          </div>

          <select
            value={genSubject}
            onChange={(e) => setGenSubject(e.target.value)}
            className="text-xs font-semibold bg-white border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-hidden focus:ring-2 focus:ring-amber-500 md:w-56"
          >
            {SPPU_SUBJECTS.map((s) => (
              <option key={s.id} value={s.name}>
                {s.name} ({s.branchId.toUpperCase()})
              </option>
            ))}
          </select>

          <input
            type="text"
            value={genTopic}
            onChange={(e) => setGenTopic(e.target.value)}
            placeholder="Optional unit/topic (e.g. Normalization, Servlet, Rankine Cycle)"
            className="flex-1 text-xs bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 focus:outline-hidden focus:ring-2 focus:ring-amber-500 text-slate-800"
          />

          <button
            type="submit"
            disabled={generating}
            className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shrink-0 transition-all"
          >
            <Sparkles className={`w-3.5 h-3.5 text-amber-400 ${generating ? "animate-spin" : ""}`} />
            <span>{generating ? "Generating MCQs..." : "Generate 5 MCQs"}</span>
          </button>
        </form>

        {loading ? (
          <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 text-slate-500">
            Loading Mock Tests...
          </div>
        ) : !currentTest ? (
          <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 text-slate-500">
            No mock tests available.
          </div>
        ) : (
          <div className="space-y-6">
            {/* Test Metadata Banner */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200">
                  {currentTest.subject.toUpperCase()}
                </span>
                <h2 className="text-xl font-bold text-slate-900 mt-2">{currentTest.title}</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Pattern: SPPU In-Sem / End-Sem Diagnostic • {currentTest.questions.length} Questions
                </p>
              </div>

              {/* Score / Timer Indicator */}
              {isSubmitted ? (
                <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 px-5 py-3 rounded-2xl">
                  <Award className="w-8 h-8 text-amber-600" />
                  <div>
                    <div className="text-xs font-bold text-amber-800 uppercase">Your Result</div>
                    <div className="text-2xl font-black text-slate-900">
                      {score} / {currentTest.questions.length}
                      <span className="text-xs font-bold text-amber-700 ml-2">
                        ({Math.round((score / currentTest.questions.length) * 100)}%)
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-xs font-bold text-slate-500 bg-slate-100 px-4 py-2 rounded-xl">
                  <Timer className="w-4 h-4 text-slate-600" />
                  <span>Self-Paced Practice</span>
                </div>
              )}
            </div>

            {/* Questions List */}
            <div className="space-y-4">
              {currentTest.questions.map((q, qIndex) => {
                const selected = selectedAnswers[qIndex];
                const isCorrect = selected === q.correctAnswer;

                return (
                  <div
                    key={qIndex}
                    className={`bg-white p-6 rounded-2xl border transition-all ${
                      isSubmitted
                        ? isCorrect
                          ? "border-emerald-300 bg-emerald-50/20"
                          : "border-rose-300 bg-rose-50/20"
                        : "border-slate-200/80 shadow-xs"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <h3 className="font-bold text-slate-900 text-sm md:text-base leading-snug">
                        <span className="text-blue-600 mr-2">Q{qIndex + 1}.</span>
                        {q.question}
                      </h3>

                      {isSubmitted && (
                        <span
                          className={`shrink-0 text-xs font-bold px-2.5 py-1 rounded-full ${
                            isCorrect
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-rose-100 text-rose-800"
                          }`}
                        >
                          {isCorrect ? "Correct (+1)" : "Incorrect (0)"}
                        </span>
                      )}
                    </div>

                    {/* Options Grid */}
                    <div className="grid md:grid-cols-2 gap-3">
                      {q.options.map((opt, optIndex) => {
                        const isChosen = selected === optIndex;
                        let optionStyle =
                          "border-slate-200 bg-slate-50/50 hover:bg-slate-100 text-slate-700";

                        if (!isSubmitted && isChosen) {
                          optionStyle = "border-blue-500 bg-blue-50 text-blue-900 font-medium";
                        } else if (isSubmitted) {
                          if (optIndex === q.correctAnswer) {
                            optionStyle = "border-emerald-500 bg-emerald-100 text-emerald-950 font-bold";
                          } else if (isChosen && !isCorrect) {
                            optionStyle = "border-rose-400 bg-rose-100 text-rose-950 line-through";
                          }
                        }

                        return (
                          <button
                            key={optIndex}
                            type="button"
                            disabled={isSubmitted}
                            onClick={() => handleSelectOption(qIndex, optIndex)}
                            className={`p-3.5 rounded-xl border text-left text-xs transition-all flex items-center gap-3 cursor-pointer ${optionStyle}`}
                          >
                            <span className="w-6 h-6 rounded-lg bg-white border border-slate-300 flex items-center justify-center text-xs font-bold shrink-0">
                              {String.fromCharCode(65 + optIndex)}
                            </span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>

                    {isSubmitted && q.explanation && (
                      <div className="mt-3 p-3 bg-slate-100 rounded-xl text-xs text-slate-700 border border-slate-200">
                        <strong className="text-slate-900">💡 Explanation: </strong>
                        {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-4">
              {isSubmitted ? (
                <button
                  onClick={handleReset}
                  className="flex items-center gap-2 bg-slate-800 hover:bg-slate-900 text-white font-semibold px-6 py-3 rounded-xl transition-all shadow-md cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Retake Test
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-3.5 rounded-xl shadow-md shadow-blue-500/20 transition-all hover:scale-[1.02] cursor-pointer"
                >
                  Submit & Check Score
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}

export default MockTests;
