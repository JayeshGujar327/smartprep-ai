# API and service migration

The packaged server listens on localhost. The frontend uses relative /api requests. A signed session requires the login JWT in the Authorization header with the Bearer scheme. The login response is plain text. SSE replies use meta, token and done events.

|Method|Path|Access|Original handler|Spring class|
|---|---|---|---|---|
|GET|/api/health|Public|server.ts|PapersController / PapersService|
|POST|/api/auth/register|Public|register|AccountsController / AccountsService|
|POST|/api/auth/login|Public|login|AccountsController / AccountsService|
|GET|/api/papers|Public|getAllPapers|PapersController / PapersService|
|POST|/api/papers/upload|Public|uploadPaper|PapersController / PapersService|
|POST|/api/papers/upload-pdf|Public|uploadPdfPaper|PapersController / PapersService|
|GET|/api/papers/analysis/:subject|Public|getTopicAnalysis|PapersController / PapersService|
|GET|/api/papers/:subject|Public|getPapersBySubject|PapersController / PapersService|
|DELETE|/api/papers/:id|JWT|deletePaper|PapersController / PapersService|
|GET|/api/predictions/:subject|Public|getPrediction|PapersController / PapersService|
|GET|/api/unit-analysis/:subject|Public|getUnitAnalysis|PapersController / PapersService|
|GET|/api/notes/:subject|Public|getNotes|PapersController / PapersService|
|GET|/api/ai-notes/stream/:topic|JWT|streamAINotes|TutorController / TutorService|
|GET|/api/ai-notes/:topic|JWT|generateAINotes|TutorController / TutorService|
|GET|/api/ai-chat/telemetry|Public|getAITelemetry|TutorController / TutorService|
|POST|/api/ai-chat/stream|JWT|streamAIChat|TutorController / TutorService|
|POST|/api/ai-chat|JWT|handleAIChat|TutorController / TutorService|
|GET|/api/mock-tests|Public|getMockTests|PapersController / PapersService|
|POST|/api/mock-tests/generate|JWT|generateAIMockTest|TutorController / TutorService|
|GET|/api/user/profile|JWT|getProfile|AccountsController / AccountsService|
|PUT|/api/user/profile|JWT|updateProfile|AccountsController / AccountsService|
|GET|/api/user/storage|JWT|getStorageStats|AccountsController / AccountsService|
|DELETE|/api/user/storage/cache|JWT|clearStorageCache|AccountsController / AccountsService|
|POST|/api/user/change-password|JWT|changePassword|AccountsController / AccountsService|
|GET|/api/user/sessions|JWT|getSessions|AccountsController / AccountsService|
|DELETE|/api/user/sessions/:sessionId|JWT|revokeSession|AccountsController / AccountsService|
|POST|/api/user/sessions/revoke-others|JWT|revokeAllOtherSessions|AccountsController / AccountsService|
|POST|/api/user/disable|JWT|disableAccount|AccountsController / AccountsService|
|DELETE|/api/user/account|JWT|deleteAccount|AccountsController / AccountsService|
|GET|/api/billing/plans|Public|getPlans|BillingController / BillingService|
|GET|/api/billing/subscription|JWT|getSubscriptionStatus|BillingController / BillingService|
|GET|/api/billing/invoices|JWT|getInvoices|BillingController / BillingService|
|POST|/api/billing/create-order|JWT|createRazorpayOrder|BillingController / BillingService|
|POST|/api/billing/verify-payment|JWT|verifyPayment|BillingController / BillingService|
|POST|/api/billing/change-plan|JWT|changePlan|BillingController / BillingService|
|POST|/api/billing/webhook|Signature in provider mode|handleWebhook|BillingController / BillingService|

The compatibility paths GET /api/papers/analyze, GET /api/papers/analyze/:subject and GET /api/papers/analysis support the existing React client. The browser now receives the site at GET /, replacing the Express status string. Use GET /api/health for server status.

## Requests to try

1. POST /api/auth/login with email and password. Copy the response string into a Bearer token.
2. POST /api/papers/upload with subject, examYear, examType and content. For a PDF, POST /api/papers/upload-pdf with pdfBase64 and an optional fileName. The returned parsed object contains groups, questions and marks.
3. GET /api/papers/analyze/web%20technology and /api/predictions/web%20technology. The original rule counts topic occurrences, with cutoffs of 15 and 8. Empty prediction buckets use supplied baselines. Unlisted subjects can inherit Web Technology defaults.
4. GET /api/ai-notes/Servlet or POST /api/ai-chat with message, subject, history and answerMode. Supported modes include concise, comparison and 8-mark.
5. POST /api/mock-tests/generate with subject, topic and count. The original offline question bank provides up to five template questions. The UI requests five.
6. GET /api/billing/subscription to see current usage. For the payment simulation and account lifecycle, see the executable request examples in backend/tests/test_api.py.

## Services and boundaries

Spring MVC handles routing and input checks. Accounts uses BCrypt, signed seven-day JWTs, server-side session IDs and per-plan usage. The Store service delegates to LocalDocumentRepository or MongoDocumentRepository (Spring Data MongoTemplate). Redis is optional for cache entries, rate limits and quota counters. Tutor caches responses and reports usage and latency. Embeddings supports Gemini vectors and sparse local ranking. Papers indexes question-aware text chunks on startup and upload. PDFBox reads text layers. The native Java AcademicService implements academic rules, loading curated reference content from academic-data.json. Billing creates orders, verifies payment signatures, checks webhook signatures in provider mode and acknowledges events. As in the original, webhook acknowledgement does not provision subscriptions.

## V2 compatibility changes
Paper deletion requires ownership or administrator role; upload remains public as in the original. The unchanged checkout is demo-only; provider mode verifies captured payment before activation but real checkout needs frontend integration. Controllers use Spring Security and validated DTOs where applicable.
