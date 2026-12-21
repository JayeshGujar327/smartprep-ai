import {
  LayoutDashboard,
  BarChart3,
  FileText,
  MessageSquare,
  CheckCircle2,
  BookOpen,
  Sparkles,
  Calculator,
} from "lucide-react";

export const AI_TOOLS_NAV = [
  {
    name: "AI Notes Generator",
    path: "/ai-notes",
    icon: FileText,
    color: "text-violet-600",
    bg: "bg-violet-50",
    desc: "Structured 8-mark answers, diagrams & viva prep",
  },
  {
    name: "SPPU AI Exam Tutor",
    path: "/ai-chat",
    icon: MessageSquare,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
    desc: "24/7 syllabus chatbot for doubt clearing & tips",
  },
];

export const PRACTICE_NAV = [
  {
    name: "Mock Tests",
    path: "/mock-tests",
    icon: CheckCircle2,
    color: "text-amber-600",
    bg: "bg-amber-50",
    desc: "Timed In-Sem and End-Sem question practice",
  },
  {
    name: "Syllabus Explorer",
    path: "/syllabus",
    icon: BookOpen,
    color: "text-cyan-600",
    bg: "bg-cyan-50",
    desc: "Pune University course units & weightage",
  },
  {
    name: "Passing & SGPA Calculator",
    path: "/calculator",
    icon: Calculator,
    color: "text-blue-600",
    bg: "bg-blue-50",
    desc: "SPPU 28-mark rule & semester SGPA predictor",
  },
];

export const NAV_LINKS = [
  {
    name: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
    color: "text-indigo-600",
    isProtected: true,
  },
  {
    name: "PYQ Analyzer",
    path: "/pyq-analyzer",
    icon: BarChart3,
    color: "text-blue-600",
    isProtected: true,
  },
  {
    name: "AI Notes",
    path: "/ai-notes",
    icon: FileText,
    color: "text-violet-600",
    isProtected: true,
  },
  {
    name: "AI Tutor",
    path: "/ai-chat",
    icon: MessageSquare,
    color: "text-emerald-600",
    isProtected: true,
  },
  {
    name: "Mock Tests",
    path: "/mock-tests",
    icon: CheckCircle2,
    color: "text-amber-600",
    isProtected: true,
  },
  {
    name: "Syllabus",
    path: "/syllabus",
    icon: BookOpen,
    color: "text-cyan-600",
    isProtected: true,
  },
];

export const PUBLIC_NAV_LINKS = [
  {
    name: "Home",
    path: "/",
    icon: Sparkles,
    color: "text-indigo-600",
  },
  {
    name: "PYQ Analyzer",
    path: "/pyq-analyzer",
    icon: BarChart3,
    color: "text-blue-600",
    badge: "Hot",
  },
  {
    name: "AI Notes",
    path: "/ai-notes",
    icon: FileText,
    color: "text-violet-600",
  },
  {
    name: "AI Tutor",
    path: "/ai-chat",
    icon: MessageSquare,
    color: "text-emerald-600",
  },
  {
    name: "Syllabus",
    path: "/syllabus",
    icon: BookOpen,
    color: "text-cyan-600",
  },
];

export const DASHBOARD_FEATURES = [
  {
    title: "PYQ Analyzer",
    description: "Analyze previous year question papers and predict recurring 8-mark questions.",
    icon: BarChart3,
    color: "from-blue-600 to-indigo-600",
    textColor: "text-blue-600",
    bgColor: "bg-blue-50",
    route: "/pyq-analyzer",
    badge: "AI Powered",
  },
  {
    title: "AI Notes Generator",
    description: "Generate structured, topper-level 8-mark answers with diagrams and viva Qs.",
    icon: FileText,
    color: "from-violet-600 to-purple-600",
    textColor: "text-violet-600",
    bgColor: "bg-violet-50",
    route: "/ai-notes",
    badge: "Gemini 2.5",
  },
  {
    title: "SPPU AI Exam Tutor",
    description: "Chat with the AI tutor for syllabus doubt clearance and exam presentation strategy.",
    icon: MessageSquare,
    color: "from-emerald-600 to-teal-600",
    textColor: "text-emerald-600",
    bgColor: "bg-emerald-50",
    route: "/ai-chat",
    badge: "Interactive",
  },
  {
    title: "Mock Exam Practice",
    description: "Attempt timed practice questions modeled on recent SPPU university patterns.",
    icon: CheckCircle2,
    color: "from-amber-600 to-orange-600",
    textColor: "text-amber-600",
    bgColor: "bg-amber-50",
    route: "/mock-tests",
    badge: "Real-time Score",
  },
  {
    title: "Syllabus Explorer",
    description: "Browse SPPU course units, high probability topics, and curated study notes.",
    icon: BookOpen,
    color: "from-cyan-600 to-blue-600",
    textColor: "text-cyan-600",
    bgColor: "bg-cyan-50",
    route: "/syllabus",
    badge: "All Units",
  },
];
