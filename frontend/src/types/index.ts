// ============================================================
// frontend/src/types/index.ts — Frontend TypeScript definitions
// ============================================================

export type PlanId = "free" | "starter" | "professional" | "enterprise";
export type UserRole = "student" | "faculty" | "admin";
export type AccountStatus = "active" | "disabled" | "deleted";
export type BillingCycle = "monthly" | "annual";

export interface QuotaItem {
  used: number;
  limit: number;
  percentage?: number;
  label?: string;
}

export interface LiveQuotas {
  aiNotes: QuotaItem;
  pyqVolume: QuotaItem;
  aiChat: QuotaItem;
  reconciliationJobs: QuotaItem;
  fuzzyMatchingChecks: QuotaItem;
  cloudStorage: {
    usedBytes: number;
    limitBytes: number;
    percentage: number;
    label: string;
  };
}

export interface UserSubscription {
  planId: PlanId;
  planName: string;
  badge: string;
  status: string;
  billingCycle: BillingCycle;
  currentPeriodStart?: string;
  currentPeriodEnd?: string;
  daysUntilReset: number;
  priceMonthly: number;
}

export interface Invoice {
  id: string;
  date: string;
  amount: number;
  tax: number;
  baseAmount: number;
  currency: string;
  planId: PlanId;
  planName: string;
  status: "Paid" | "Pending" | "Failed";
  paymentMethod: string;
  razorpayPaymentId?: string;
  pdfFilename?: string;
}

export interface SubscriptionStatusResponse {
  success: boolean;
  subscription: UserSubscription;
  quotas: LiveQuotas;
  invoices: Invoice[];
}

export interface PlanConfig {
  id: PlanId;
  name: string;
  badge: string;
  priceMonthly: number;
  priceAnnualMonthly: number;
  description: string;
  quotas: {
    aiNotes: number;
    pyqVolume: number;
    aiChat: number;
    storageLimitBytes: number;
  };
  features: string[];
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  college?: string;
  branch?: string;
  semester?: string;
  prn?: string;
  role: UserRole;
  status?: AccountStatus;
  createdAt?: string;
}

export interface QuestionPaper {
  id: string;
  _id?: string;
  subject: string;
  examYear: string;
  examType: string;
  content: string;
  fileName?: string;
  pdfBase64?: string;
  parsed?: any;
  createdAt?: string;
}

export interface TopicFrequency {
  topic: string;
  count: number;
}

export interface PredictionResponse {
  veryHigh: string[];
  high: string[];
  medium: string[];
}

export interface UnitAnalysisItem {
  unit: number;
  unitName: string;
  chancePercentage: number;
  expectedMarks: number;
  topTopics: string[];
}

export interface MockQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation?: string;
}

export interface RagSource {
  id: string;
  subject: string;
  examYear: string;
  examType: string;
  snippet: string;
  score: number;
}

export interface LLMTelemetryInfo {
  latencyMs?: number;
  promptTokens?: number;
  completionTokens?: number;
  totalTokens?: number;
}

export interface LLMTelemetrySummary {
  totalRequests: number;
  cacheHits: number;
  semanticCacheHits: number;
  cacheHitRate: number;
  ragGroundedRequests: number;
  avgLatencyMs: number;
  totalTokensUsed: number;
}

export interface MockTest {
  _id?: string;
  id?: string;
  subject: string;
  title: string;
  durationMinutes: number;
  questions: MockQuestion[];
  aiGenerated?: boolean;
  source?: string;
  sources?: RagSource[];
  telemetry?: LLMTelemetryInfo;
}

export interface DiagramNode {
  id: string;
  label: string;
  sublabel?: string;
  tier?: "input" | "process" | "storage" | "output" | "control";
}

export interface DiagramEdge {
  from: string;
  to: string;
  label?: string;
  dashed?: boolean;
}

export interface StructuredDiagram {
  title: string;
  layout: "flowchart" | "layers" | "cycle" | "architecture";
  caption?: string;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
}

export interface AINoteResponse {
  topic: string;
  notes: string;
  source: string;
  cached?: boolean;
  sources?: RagSource[];
  diagram?: StructuredDiagram;
  telemetry?: LLMTelemetryInfo;
}

export interface AIChatMessage {
  id?: string;
  sender: "user" | "ai" | "bot";
  text: string;
  timestamp?: string;
  sources?: RagSource[];
  diagram?: StructuredDiagram;
  cached?: boolean;
  semanticHit?: boolean;
  similarityScore?: number;
  telemetry?: LLMTelemetryInfo;
}

export interface StorageStats {
  usedBytes: number;
  limitBytes: number;
  usedMB: number;
  limitMB: number;
  percentUsed: number;
  breakdown: {
    aiNotesBytes: number;
    pyqPdfsBytes: number;
    cachedQueriesBytes: number;
  };
}

export interface DeviceSession {
  sessionId: string;
  deviceName: string;
  browser: string;
  os: string;
  ipAddress: string;
  location: string;
  lastActive: string | Date;
  isCurrent: boolean;
}

