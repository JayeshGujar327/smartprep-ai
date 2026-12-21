import { useState, useRef, useEffect } from "react";
import toast from "react-hot-toast";
import MainLayout from "../../components/layout/MainLayout";
import { MarkdownRenderer } from "../../components/common/MarkdownRenderer";
import { DiagramRenderer } from "../../components/common/DiagramRenderer";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import { QUICK_TUTOR_PROMPTS, SPPU_SUBJECTS } from "../../constants/subjects";
import { streamChatMessage, sendChatMessage } from "../../services/smartprepService";
import { Send, Bot, User, Sparkles, Copy, Check, BookOpen, Zap, Clock } from "lucide-react";

const ANSWER_MODES = [
  { id: "8-mark", label: "6–8M Topper Answer" },
  { id: "concise", label: "2–4M Concise" },
  { id: "comparison", label: "Comparison / Code" },
];

function AIChat() {
  useDocumentTitle("AI Exam Tutor");
  const [messages, setMessages] = useState([
    {
      id: "intro",
      sender: "bot",
      text: "👋 Hello! I am your **SPPU SmartPrep AI Tutor**.\n\n### How I Help You Score Higher\n- **6–8 Mark Blueprints:** Structured definitions, labeled diagrams, formulas/code, and comparison tables.\n- **PYQ Grounded:** Automatically cites relevant SPPU past paper appearances.\n- **Multi-Branch:** Switch your subject above and choose an exam marks format!",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [input, setInput] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("Web Technology");
  const [answerMode, setAnswerMode] = useState("8-mark");
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (messageToSend = input) => {
    const text = messageToSend.trim();
    if (!text || loading) return;

    const userMsg = {
      id: "user-" + Date.now(),
      sender: "user",
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    const botMsgId = "bot-" + (Date.now() + 1);
    const initialBotMsg = {
      id: botMsgId,
      sender: "bot",
      text: "",
      streaming: true,
      sources: [],
      diagram: null,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    const historySnapshot = messages;
    setMessages((prev) => [...prev, userMsg, initialBotMsg]);
    setInput("");
    setLoading(true);

    try {
      await streamChatMessage(
        text,
        selectedSubject,
        historySnapshot,
        {
          onMeta: (meta) => {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === botMsgId
                  ? {
                      ...m,
                      sources: meta.sources || [],
                      diagram: meta.diagram || null,
                      cached: meta.cached,
                      semanticHit: meta.semanticHit,
                      similarityScore: meta.similarityScore,
                    }
                  : m
              )
            );
          },
          onToken: (delta) => {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === botMsgId ? { ...m, text: (m.text || "") + delta } : m
              )
            );
          },
          onDone: (payload) => {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === botMsgId
                  ? {
                      ...m,
                      text: payload.reply || m.text || "Sorry, I could not generate a reply.",
                      streaming: false,
                      sources: payload.sources ?? m.sources,
                      diagram: payload.diagram ?? m.diagram,
                      cached: payload.cached ?? m.cached,
                      semanticHit: payload.semanticHit ?? m.semanticHit,
                      similarityScore: payload.similarityScore ?? m.similarityScore,
                      telemetry: payload.telemetry,
                    }
                  : m
              )
            );
          },
        },
        answerMode
      );
    } catch (streamErr) {
      // Fallback to standard POST /ai-chat if SSE fails
      try {
        const response = await sendChatMessage(text, selectedSubject, historySnapshot, answerMode);
        setMessages((prev) =>
          prev.map((m) =>
            m.id === botMsgId
              ? {
                  ...m,
                  text: response.reply || "Sorry, I could not generate a reply.",
                  streaming: false,
                  sources: response.sources || [],
                  diagram: response.diagram || null,
                  cached: response.cached,
                  semanticHit: response.semanticHit,
                  similarityScore: response.similarityScore,
                  telemetry: response.telemetry,
                }
              : m
          )
        );
      } catch (err) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === botMsgId
              ? {
                  ...m,
                  streaming: false,
                  text:
                    err?.response?.data?.message ||
                    streamErr?.message ||
                    "⚠️ Network request failed. Make sure your Express backend is running on port 5000.",
                }
              : m
          )
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success("Answer copied to clipboard!");
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <MainLayout>
      <div className="max-w-5xl w-full mx-auto p-4 md:p-6 flex flex-col">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-4 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
          <div>
            <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-blue-600" />
              SPPU AI Exam Tutor
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Structured exam answers with RAG PYQ citations, vector diagrams & SSE streaming
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Answer Marks Mode */}
            <div className="inline-flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/80">
              {ANSWER_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setAnswerMode(m.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                    answerMode === m.id
                      ? "bg-white text-blue-700 shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* Subject Selector */}
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="text-xs font-semibold bg-slate-100 border border-slate-200 rounded-xl px-3 py-1.5 focus:outline-hidden focus:ring-2 focus:ring-blue-500 max-w-[220px]"
            >
              {SPPU_SUBJECTS.map((subj) => (
                <option key={subj.id} value={subj.name}>
                  {subj.name} ({subj.branchId.toUpperCase()})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Quick Prompts */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-3 scrollbar-none">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0">
            Suggested:
          </span>
          {QUICK_TUTOR_PROMPTS.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(prompt)}
              className="text-xs shrink-0 bg-white hover:bg-blue-50 hover:text-blue-700 text-slate-600 border border-slate-200/80 px-3 py-1.5 rounded-full transition-colors font-medium shadow-2xs cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Chat History Box */}
        <div className="flex-1 bg-white border border-slate-200/80 rounded-2xl p-4 md:p-6 overflow-y-auto space-y-4 shadow-xs min-h-[440px] max-h-[62vh]">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${
                msg.sender === "user" ? "flex-row-reverse" : "flex-row"
              }`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-white text-xs ${
                  msg.sender === "user"
                    ? "bg-slate-800"
                    : "bg-gradient-to-tr from-blue-600 to-indigo-600 shadow-sm shadow-blue-500/20"
                }`}
              >
                {msg.sender === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div
                className={`group relative max-w-[88%] rounded-2xl p-4 text-sm leading-relaxed ${
                  msg.sender === "user"
                    ? "bg-blue-600 text-white rounded-tr-none shadow-sm shadow-blue-500/20"
                    : "bg-slate-50 border border-slate-200/80 text-slate-800 rounded-tl-none font-sans"
                }`}
              >
                {msg.text ? (
                  <MarkdownRenderer
                    content={msg.text}
                    compact
                    isUserBubble={msg.sender === "user"}
                  />
                ) : (
                  <span className="text-slate-500 italic text-xs">
                    Retrieving SPPU syllabus & PYQs...
                  </span>
                )}
                {msg.streaming && (
                  <span className="inline-block w-1.5 h-4 ml-1 bg-blue-600 align-middle animate-pulse" />
                )}

                {/* Inline Vector Diagram for Exam-Ready Visuals */}
                {msg.sender === "bot" && msg.diagram && !msg.streaming && (
                  <div className="mt-4">
                    <DiagramRenderer diagram={msg.diagram} />
                  </div>
                )}

                {/* RAG Sources Citations */}
                {msg.sender === "bot" && msg.sources && msg.sources.length > 0 && (
                  <div className="mt-3 pt-2.5 border-t border-slate-200/70">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1 mb-1.5">
                      <BookOpen className="w-3 h-3 text-blue-600" />
                      <span>RAG Sources Cited ({msg.sources.length})</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {msg.sources.map((src) => (
                        <span
                          key={src.id}
                          title={src.snippet}
                          className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200/80"
                        >
                          {src.subject.toUpperCase()} • {src.examYear} {src.examType} ({Math.round(src.score * 100)}%)
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div
                  className={`mt-2 flex flex-wrap items-center justify-between gap-2 text-[10px] ${
                    msg.sender === "user" ? "text-blue-200" : "text-slate-400"
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span>{msg.timestamp}</span>

                    {msg.sender === "bot" && msg.semanticHit && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                        <Zap className="w-2.5 h-2.5" />
                        Semantic Cache ({Math.round((msg.similarityScore || 0.9) * 100)}%)
                      </span>
                    )}

                    {msg.sender === "bot" && msg.cached && !msg.semanticHit && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                        <Zap className="w-2.5 h-2.5" />
                        Cached
                      </span>
                    )}

                    {msg.sender === "bot" && msg.telemetry?.latencyMs !== undefined && (
                      <span className="inline-flex items-center gap-1 text-slate-400 font-mono">
                        <Clock className="w-2.5 h-2.5" />
                        {msg.telemetry.latencyMs}ms
                        {msg.telemetry.totalTokens ? ` • ${msg.telemetry.totalTokens} tok` : ""}
                      </span>
                    )}
                  </div>

                  {msg.sender === "bot" && !msg.streaming && msg.text && (
                    <button
                      onClick={() => copyToClipboard(msg.text, msg.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity hover:text-slate-700 flex items-center gap-1 cursor-pointer"
                      title="Copy response"
                    >
                      {copiedId === msg.id ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span className="text-emerald-600">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="mt-3 flex items-center gap-2 bg-white border border-slate-200/90 rounded-2xl p-2 shadow-xs"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question or topic from SPPU syllabus..."
            className="flex-1 px-4 py-2 text-sm bg-transparent focus:outline-hidden text-slate-800"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-5 py-2.5 rounded-xl font-medium text-sm flex items-center gap-1.5 shadow-sm shadow-blue-500/20 transition-all cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </MainLayout>
  );
}

export default AIChat;
