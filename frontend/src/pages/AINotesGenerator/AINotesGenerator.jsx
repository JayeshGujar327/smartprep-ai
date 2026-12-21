import { useState, useEffect, useRef, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import MainLayout from "../../components/layout/MainLayout";
import { DiagramRenderer } from "../../components/common/DiagramRenderer";
import { svgToPngDataUrl } from "../../utils/diagramExport";
import { MarkdownRenderer } from "../../components/common/MarkdownRenderer";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { SAMPLE_STUDY_TOPICS } from "../../constants/subjects";
import { streamAINotes, generateAINotes } from "../../services/smartprepService";
import jsPDF from "jspdf";
import {
  Sparkles,
  Download,
  Copy,
  Check,
  BookOpen,
  FileText,
  Zap,
  Clock,
} from "lucide-react";

/**
 * Strip complete or partial ```sppu-diagram JSON blocks while streaming notes text.
 */
function stripDiagramBlock(markdown = "") {
  return markdown
    .replace(/```sppu-diagram[\s\S]*?```/gi, "")
    .replace(/```sppu-diagram[\s\S]*$/gi, "")
    .trim();
}

function AINotesGenerator() {
  useDocumentTitle("AI Notes Generator");
  const [searchParams] = useSearchParams();
  const [topic, setTopic] = useState(() => searchParams.get("topic") || "");
  const [notes, setNotes] = useState(null);
  const [loading, setLoading] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [copied, setCopied] = useState(false);
  const diagramSvgRef = useRef(null);
  const abortRef = useRef(null);

  const startGeneration = useCallback(async (rawTopic) => {
    const queryTopic = (rawTopic || "").trim();
    if (!queryTopic) {
      toast.error("Please enter a topic from your SPPU syllabus");
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setStreaming(true);
    setNotes({
      topic: queryTopic,
      notes: "",
      source: "streaming",
      sources: [],
      diagram: null,
    });

    let streamDone = false;
    let receivedTokens = false;

    try {
      await streamAINotes(
        queryTopic,
        {
          onMeta: (meta) => {
            setLoading(false);
            setNotes((prev) => ({
              ...(prev || { topic: queryTopic, notes: "" }),
              sources: meta.sources || [],
              diagram: meta.diagram || prev?.diagram || null,
              cached: meta.cached,
            }));
          },
          onToken: (delta) => {
            receivedTokens = true;
            setLoading(false);
            setNotes((prev) => ({
              ...(prev || { topic: queryTopic, notes: "" }),
              notes: (prev?.notes || "") + delta,
            }));
          },
          onDone: (payload) => {
            streamDone = true;
            setStreaming(false);
            setLoading(false);
            setNotes(payload);
            toast.success("8-Mark Exam Notes & Diagram Generated!");
          },
        },
        controller.signal
      );

      if (!streamDone && !controller.signal.aborted) {
        if (!receivedTokens) {
          throw new Error("Empty SSE response");
        }
        setStreaming(false);
        setLoading(false);
      }
    } catch (streamErr) {
      if (controller.signal.aborted || streamErr?.name === "AbortError") {
        return;
      }
      // Fallback to standard REST endpoint if SSE fails
      try {
        const data = await generateAINotes(queryTopic);
        setNotes(data);
        toast.success("8-Mark Exam Notes & Diagram Generated!");
      } catch (error) {
        console.error("AI Notes Generation Failed:", error);
        toast.error("Failed to generate notes: " + error.message);
        setNotes(null);
      } finally {
        setLoading(false);
        setStreaming(false);
      }
    }
  }, []);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const handleGenerate = (customTopic) => startGeneration(customTopic ?? topic);

  // If topic is passed via query params (?topic=...), auto-fill and generate
  useEffect(() => {
    const urlTopic = searchParams.get("topic");
    if (!urlTopic) return undefined;
    const timerId = setTimeout(() => {
      setTopic(urlTopic);
      startGeneration(urlTopic);
    }, 0);
    return () => clearTimeout(timerId);
  }, [searchParams, startGeneration]);

  const displayedNotes = stripDiagramBlock(notes?.notes || "");

  const handleCopy = () => {
    if (!displayedNotes) return;
    navigator.clipboard.writeText(displayedNotes);
    setCopied(true);
    toast.success("Notes copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadPDF = async () => {
    if (!displayedNotes) return;
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const lineHeight = 5.8;
    let cursorY = 34;
    let pageNum = 1;

    const drawHeader = (pNum) => {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.setTextColor(30, 41, 59);
      doc.text(`SPPU Exam Revision Notes: ${notes.topic}`, 14, 16);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(100, 116, 139);
      doc.text(`Generated by SmartPrep AI • Page ${pNum}`, 14, 22);
      doc.setDrawColor(226, 232, 240);
      doc.line(14, 26, 196, 26);
    };

    drawHeader(pageNum);

    // Embed rendered vector diagram PNG onto page 1 if available
    if (diagramSvgRef.current) {
      try {
        const png = await svgToPngDataUrl(diagramSvgRef.current);
        if (png?.dataUrl) {
          const maxImgW = pageWidth - 28;
          const imgH = Math.min(82, (png.height / png.width) * maxImgW);
          doc.setFont("helvetica", "bold");
          doc.setFontSize(10);
          doc.setTextColor(79, 70, 229);
          doc.text(`Exam Diagram: ${notes.diagram?.title || notes.topic}`, 14, cursorY);
          cursorY += 4;
          doc.addImage(png.dataUrl, "PNG", 14, cursorY, maxImgW, imgH);
          cursorY += imgH + 10;
        }
      } catch {
        // Proceed cleanly with text-only PDF if SVG canvas capture fails
      }
    }

    const splitText = doc.splitTextToSize(displayedNotes, 180);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);

    for (let i = 0; i < splitText.length; i++) {
      if (cursorY + lineHeight > pageHeight - 15) {
        doc.addPage();
        pageNum++;
        drawHeader(pageNum);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9.5);
        doc.setTextColor(15, 23, 42);
        cursorY = 34;
      }
      doc.text(splitText[i], 14, cursorY);
      cursorY += lineHeight;
    }

    const filename = `${notes.topic.toLowerCase().replace(/[^a-z0-9]/g, "_")}_notes.pdf`;
    doc.save(filename);
    toast.success("Multi-page PDF with Diagram Downloaded!");
  };

  return (
    <MainLayout>
      <div className="max-w-5xl w-full mx-auto p-4 md:p-8">
        {/* Title */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-violet-600 bg-violet-50 px-2.5 py-1 rounded-md border border-violet-200">
              Gemini AI • Vector Exam Diagrams + RAG
            </span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2.5">
            <FileText className="w-8 h-8 text-violet-600" />
            SPPU 8-Mark AI Notes Generator
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Produce structured, topper-quality university exam answers with accurate labeled SVG block diagrams & PYQ citations.
          </p>
        </div>

        {/* Input Card */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 md:p-8 shadow-xs mb-8">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleGenerate();
            }}
          >
            <label className="block text-xs font-bold text-slate-700 uppercase mb-2">
              Enter Syllabus Topic or Exam Question
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Normalization (1NF, 2NF, 3NF, BCNF) or Servlet Life Cycle"
                className="flex-1 border border-slate-200 rounded-2xl px-4 py-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-violet-500 text-slate-900"
              />
              <button
                type="submit"
                disabled={loading || streaming || !topic.trim()}
                className="bg-violet-600 hover:bg-violet-700 disabled:opacity-50 text-white font-bold px-6 py-3 rounded-2xl text-sm shadow-md shadow-violet-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
              >
                {loading || streaming ? (
                  <>
                    <Sparkles className="w-4 h-4 animate-spin" />
                    <span>{streaming ? "Streaming Answer..." : "Structuring Answer..."}</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Generate Notes</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Sample Topic Chips */}
          <div className="mt-5 pt-5 border-t border-slate-100">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
              Frequent High-Yield SPPU Exam Topics:
            </span>
            <div className="flex flex-wrap gap-2">
              {SAMPLE_STUDY_TOPICS.slice(0, 7).map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setTopic(item);
                    handleGenerate(item);
                  }}
                  className="text-xs bg-slate-50 hover:bg-violet-50 hover:text-violet-700 text-slate-600 border border-slate-200 hover:border-violet-200 px-3 py-1.5 rounded-xl transition-all cursor-pointer"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Loading Card before first token arrives */}
        {loading && (
          <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-violet-50 text-violet-600 flex items-center justify-center mx-auto mb-4 animate-bounce">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">
              Retrieving PYQs & Generating Exam Diagram...
            </h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
              Matching past university papers, building labeled vector block architecture, and opening live stream.
            </p>
          </div>
        )}

        {notes && !loading && (
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 md:p-8 shadow-xs">
            {/* Action Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-6 border-b border-slate-100">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold text-violet-600 bg-violet-50 px-2.5 py-1 rounded-md border border-violet-200">
                    {streaming ? "Streaming Live..." : "Topic Generated"}
                  </span>
                  {notes.cached && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                      <Zap className="w-3 h-3" />
                      Redis Cached
                    </span>
                  )}
                  {notes.telemetry?.latencyMs !== undefined && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-500">
                      <Clock className="w-3 h-3" />
                      {notes.telemetry.latencyMs}ms
                      {notes.telemetry.totalTokens ? ` • ${notes.telemetry.totalTokens} tokens` : ""}
                    </span>
                  )}
                </div>
                <h2 className="text-xl md:text-2xl font-black text-slate-900 mt-2">
                  {notes.topic}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopy}
                  disabled={streaming || !displayedNotes}
                  className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 px-3.5 py-2 rounded-xl transition-all cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-slate-500" />
                      <span>Copy Text</span>
                    </>
                  )}
                </button>

                <button
                  onClick={handleDownloadPDF}
                  disabled={streaming || !displayedNotes}
                  className="flex items-center gap-1.5 text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 disabled:opacity-50 px-4 py-2 rounded-xl shadow-xs transition-all cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download PDF</span>
                </button>
              </div>
            </div>

            {/* Retrieved RAG PYQ Citations */}
            {notes.sources && notes.sources.length > 0 && (
              <div className="mb-5 p-4 rounded-2xl bg-blue-50/70 border border-blue-200/80">
                <div className="text-[11px] font-bold uppercase tracking-wider text-blue-800 flex items-center gap-1.5 mb-2">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Grounded in {notes.sources.length} SPPU Past Paper Excerpts</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {notes.sources.map((src) => (
                    <span
                      key={src.id}
                      title={src.snippet}
                      className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white text-blue-700 border border-blue-200 shadow-2xs"
                    >
                      {src.subject.toUpperCase()} • {src.examYear} {src.examType} ({Math.round(src.score * 100)}% match)
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Accurate Vector Block / Cycle / Layers Diagram */}
            {notes.diagram && (
              <DiagramRenderer diagram={notes.diagram} svgRefOut={diagramSvgRef} />
            )}

            {/* Note Content */}
            <div className="bg-slate-50/70 p-6 md:p-8 rounded-2xl border border-slate-200/80">
              <MarkdownRenderer content={displayedNotes} />
              {streaming && (
                <span className="inline-block w-2 h-4 ml-1 bg-violet-600 align-middle animate-pulse" />
              )}
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}

export default AINotesGenerator;
