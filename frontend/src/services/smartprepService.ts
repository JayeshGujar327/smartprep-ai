import api, { API_BASE_URL } from "./api";
import {
  QuestionPaper,
  TopicFrequency,
  PredictionResponse,
  UnitAnalysisItem,
  MockTest,
  AINoteResponse,
  AIChatMessage,
  RagSource,
  StructuredDiagram,
  LLMTelemetryInfo,
  LLMTelemetrySummary,
} from "../types";

// Question Papers API
export const getPapers = async (): Promise<QuestionPaper[]> => {
  const response = await api.get<QuestionPaper[]>("/papers");
  return response.data;
};

export const uploadPaper = async (paperData: {
  subject: string;
  examYear?: string;
  examType?: string;
  content: string;
  pdfBase64?: string;
  fileName?: string;
}): Promise<QuestionPaper> => {
  const response = await api.post<QuestionPaper>("/papers/upload", paperData);
  return response.data;
};

export const uploadPdfPaper = async (data: {
  pdfBase64: string;
  fileName?: string;
  subject?: string;
  examYear?: string;
  examType?: string;
}): Promise<{
  message: string;
  paper: QuestionPaper;
  parsed: any;
}> => {
  const response = await api.post("/papers/upload-pdf", data);
  return response.data;
};

export const getTopicAnalysis = async (subject = ""): Promise<TopicFrequency[]> => {
  if (subject) {
    const formatted = encodeURIComponent(subject.trim().toLowerCase());
    const response = await api.get<TopicFrequency[]>(`/papers/analyze/${formatted}`);
    return response.data;
  }
  const response = await api.get<TopicFrequency[]>("/papers/analyze");
  return response.data;
};

// Prediction API
export const getPredictions = async (subject: string): Promise<PredictionResponse> => {
  const formatted = encodeURIComponent(subject.trim().toLowerCase());
  const response = await api.get<PredictionResponse>(`/predictions/${formatted}`);
  return response.data;
};

// Unit Analysis API
export const getUnitAnalysis = async (subject: string): Promise<UnitAnalysisItem[]> => {
  const formatted = subject.trim().toLowerCase().replaceAll(" ", "-");
  const response = await api.get<UnitAnalysisItem[]>(`/unit-analysis/${encodeURIComponent(formatted)}`);
  return response.data;
};

// Notes API
export const getSubjectNotes = async (subject: string): Promise<unknown[]> => {
  const formatted = subject.trim().toLowerCase().replaceAll(" ", "-");
  const response = await api.get<unknown[]>(`/notes/${encodeURIComponent(formatted)}`);
  return response.data;
};

// AI Notes Generator API (standard)
export const generateAINotes = async (topic: string): Promise<AINoteResponse> => {
  const response = await api.get<AINoteResponse>(`/ai-notes/${encodeURIComponent(topic)}`);
  return response.data;
};

// AI Chat Tutor API (standard)
export const sendChatMessage = async (
  message: string,
  subject: string,
  history: AIChatMessage[] = [],
  answerMode: "concise" | "8-mark" | "comparison" = "8-mark"
): Promise<{
  reply: string;
  cached?: boolean;
  semanticHit?: boolean;
  similarityScore?: number;
  sources?: RagSource[];
  diagram?: StructuredDiagram;
  telemetry?: LLMTelemetryInfo;
}> => {
  const response = await api.post("/ai-chat", {
    message,
    subject,
    history,
    answerMode,
  });
  return response.data;
};

// Reusable SSE Stream Consumer (fetch + ReadableStream with JWT Bearer token)
const consumeSseStream = async (
  url: string,
  init: RequestInit,
  handlers: {
    onMeta?: (meta: any) => void;
    onToken?: (delta: string) => void;
    onDone?: (payload: any) => void;
  }
): Promise<void> => {
  const token = localStorage.getItem("token");
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init.headers as Record<string, string>),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${url}`, {
    ...init,
    headers,
  });

  if (!response.ok) {
    const errBody = await response.json().catch(() => ({}));
    throw new Error(errBody.message || `Stream request failed (${response.status})`);
  }

  if (!response.body) {
    throw new Error("Streaming not supported by browser response body");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";
  let currentEvent = "message";

  const processLines = (lines: string[]) => {
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) {
        currentEvent = "message";
        continue;
      }
      if (line.startsWith("event:")) {
        currentEvent = line.slice(6).trim();
        continue;
      }
      if (line.startsWith("data:")) {
        const dataStr = line.slice(5).trim();
        if (!dataStr) continue;
        try {
          const parsed = JSON.parse(dataStr);
          if (currentEvent === "meta") handlers.onMeta?.(parsed);
          else if (currentEvent === "token") handlers.onToken?.(parsed.delta ?? "");
          else if (currentEvent === "done") handlers.onDone?.(parsed);
          else if (currentEvent === "error") throw new Error(parsed.message || "AI stream error");
        } catch (err) {
          if (currentEvent === "error") throw err;
        }
      }
    }
  };

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() ?? "";
      processLines(lines);
    }

    buffer += decoder.decode();
    if (buffer.trim()) {
      processLines(buffer.split(/\r?\n/));
    }
  } finally {
    reader.releaseLock();
  }
};

// Stream AI Chat Tutor via SSE
export const streamChatMessage = async (
  message: string,
  subject: string,
  history: AIChatMessage[],
  handlers: {
    onMeta?: (meta: {
      cached?: boolean;
      semanticHit?: boolean;
      similarityScore?: number;
      sources?: RagSource[];
      diagram?: StructuredDiagram;
    }) => void;
    onToken?: (delta: string) => void;
    onDone?: (payload: {
      reply: string;
      cached?: boolean;
      semanticHit?: boolean;
      similarityScore?: number;
      sources?: RagSource[];
      diagram?: StructuredDiagram;
      telemetry?: LLMTelemetryInfo;
    }) => void;
  },
  answerMode: "concise" | "8-mark" | "comparison" = "8-mark",
  signal?: AbortSignal
): Promise<void> => {
  await consumeSseStream(
    "/ai-chat/stream",
    {
      method: "POST",
      body: JSON.stringify({ message, subject, history, answerMode }),
      signal,
    },
    handlers
  );
};

// Stream AI 8-Mark Notes via SSE
export const streamAINotes = async (
  topic: string,
  handlers: {
    onMeta?: (meta: {
      topic: string;
      cached?: boolean;
      sources?: RagSource[];
    }) => void;
    onToken?: (delta: string) => void;
    onDone?: (payload: AINoteResponse) => void;
  },
  signal?: AbortSignal
): Promise<void> => {
  await consumeSseStream(
    `/ai-notes/stream/${encodeURIComponent(topic)}`,
    { method: "GET", signal },
    handlers
  );
};

// LLMOps Telemetry Summary
export const getLLMTelemetry = async (): Promise<LLMTelemetrySummary> => {
  const response = await api.get<LLMTelemetrySummary>("/ai-chat/telemetry");
  return response.data;
};

// Mock Tests API
export const getMockTests = async (subject = ""): Promise<MockTest[]> => {
  const url = subject ? `/mock-tests?subject=${encodeURIComponent(subject)}` : "/mock-tests";
  const response = await api.get<MockTest[]>(url);
  return response.data;
};

// Generate Custom AI Mock Test (Gemini Structured JSON + Zod)
export const generateAIMockTest = async (payload: {
  subject: string;
  topic?: string;
  count?: number;
}): Promise<MockTest> => {
  const response = await api.post<MockTest>("/mock-tests/generate", payload);
  return response.data;
};
