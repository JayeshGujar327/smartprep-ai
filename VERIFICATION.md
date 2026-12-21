# SmartPrep V2 verification — 21 December 2026

The following checks were executed in a clean Linux test environment using JDK 21.0.13.1, Maven 3.9.9, Node/Vite, Chromium 138, MongoDB 7.0.14 and Redis 8.0.2. No live payment or external AI credentials were used.

| Check | Observed result |
|---|---|
| Original frontend source/public asset audit | 88/88 identical (86 src + 2 public), zero added, missing or changed |
| Clean npm ci + npm run build | Passed |
| Maven clean package | Passed, Spring Boot executable JAR produced |
| JUnit | Six tests passed: 5 native academic tests and 1 MockMvc integration scenario |
| Local JSON HTTP regression | Original suite of 53 HTTP requests passed, including expected rejection cases |
| MongoDB and Redis regression | Same 53 requests passed with both services connected |
| MongoDB restart | Generated mock quiz remained after server restart |
| Browser | 17 named React routes rendered; login, raw paper upload, mock-test generation/submission, notes generation and tutor message passed |
| Migration | Synthetic BSON extended-JSON export conversion and malformed hash rejection passed |
| Backend JavaScript runtime | Removed GraalJS dependency and executable academic.js; only JSON reference content remains |

The test suite covers all the original API groups: auth, health, papers, predictions, unit analysis, notes, mock tests, AI chat and telemetry, profile, password/session management, billing, invoices and webhook acknowledgement. Additional analyzer aliases support the existing frontend's request paths. The old Express root greeting is intentionally replaced by the React page at /. Paper ownership checks reject deletion by another student.

## Limitations and decisions
- This is an improved, layered student-project migration, not a production security certification. Shared public uploads, single-process in-memory state, manually validated legacy JSON fields, demo data, heuristic predictions and coarse quotas remain. Not every original field combination or edge case has been tested.
- The React UI is byte-identical at source level, not independently pixel-diffed against every old screenshot. The fixed dashboard prediction accuracy is not a measured statistic.
- Java equivalents preserve curated patterns, diagrams and templates, but generic offline notes and AI prompt wording were deliberately changed to distinguish answer outlines from factual material. Live Gemini generation/embedding was not exercised; fallback, RAG sparse ranking, cached responses, streams and generated MCQs were exercised. Generic quiz templates are limited to five questions. OCR is not included.
- Provider billing is demo-only with the unchanged React client. Backend real-provider verification checks HMAC, order, amount, currency and captured status, but was not tested against live Razorpay. Webhooks acknowledge verified events, not full subscription reconciliation. Do not initiate any real payment from the preserved UI.
- Migration was tested with synthetic export data, not your live database. The program has no live database credentials. Existing JWTs are not migrated, old chunks are rebuilt, and Mongo imports are intended for a separate database. Imported papers require an admin for deletion.
- Spring Data uses MongoTemplate, not Spring Data JPA or generated MongoRepository interfaces. Some compatibility models intentionally retain flexible JSON document shapes. Mockito's dynamic-attachment warning and duplicate org.json test-classpath warning were observed; JUnit tests nonetheless passed in the tested Java 21 environment.
- Windows launcher, Java 27, Docker Compose and production deployment have not been exercised. The source ZIP excludes the compiled JAR, npm node_modules and Maven cache; Maven rebuilds it.

## Reproduce
From the project root:
```powershell
python verify_frontend.py "C:\path\to\sppu-smartprep-ai.zip"
mvn.cmd -f backend\pom.xml clean package
$env:DATA_DIR = Join-Path $env:TEMP ([guid]::NewGuid().ToString())
java -jar backend\target\smartprep-2.0.0.jar --server.port=5180
```
In a second terminal, use Python 3:
```powershell
python backend/tests/test_api.py 5180
```
The HTTP test creates disposable accounts/records and demo orders; only use a fresh test data folder/database with no live provider keys. The optional browser smoke requires Python Playwright and an installed Chromium-compatible browser. Use port 5173 and a fresh isolated demo instance; set CHROMIUM_PATH to the browser executable. Run backend/tests/browser_smoke.py 5173. Browser tests abort unrelated external asset requests.

To run the migration unittest, change directory to backend/migration and run python -m unittest -v.
