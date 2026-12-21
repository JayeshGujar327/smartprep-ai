# SPPU SmartPrep AI — V2 Native Java Spring Boot

This source distribution preserves the original React source tree and public assets. The backend is Spring Boot 3.5.7, Java 21, Maven, Spring MVC, Spring Security JWT, Spring Data MongoDB (MongoTemplate adapter), Jackson, Redis/Jedis and PDFBox. Academic parsing, ranking, frequency calculation and formatting now run in Java. There is no GraalJS, Node or Express backend runtime. JSON files contain reference data and text templates, not executable JavaScript.

## Windows VS Code — run the complete website

1. Extract the ZIP, open the inner **sppu-smartprep-ai** folder in VS Code. It must contain **frontend**, **backend**, and **Start-SmartPrep.cmd**.
2. Check that both tools use a JDK (not a JRE). JDK 21 is the tested version; Java 27 is not tested.
   ```powershell
   java -version
   javac -version
   mvn -version
   Test-Path .\backend\pom.xml
   ```
3. From that same root, run:
   ```powershell
   .\Start-SmartPrep.cmd
   ```
   This builds/tests the backend and launches the generated JAR. The first build downloads Maven dependencies. The bundled frontend/dist already contains the React production build. No npm install is required for this launch.
4. Open http://localhost:5173. Demo credentials: **student@sppu.edu / password123**. Alternatively register a fresh account.
5. Stop with Ctrl+C. Local JSON files and a generated signing key live in data/ under the launch directory. Do not commit them or expose the demo server publicly.

Equivalent manual commands (stay in the project root):
```powershell
mvn.cmd -f backend\pom.xml clean package
if ($LASTEXITCODE -eq 0) { java -jar backend\target\smartprep-2.0.0.jar --server.port=5173 }
```

If Maven reports no POM, find it using `Get-ChildItem -Recurse -Filter pom.xml` and open its parent project directory. If the port is busy stop the other server. For React development use the two-terminal instructions below. The source ZIP intentionally contains **no generated JAR, Maven cache or node_modules**.

If you have Java 27 active, install an independent JDK 21 and set JAVA_HOME and PATH for this PowerShell session (replace the path with your installed JDK 21 directory):
```powershell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21"
$env:Path = "$env:JAVA_HOME\bin;$env:Path"
mvn -version
```

## Development workflow
Terminal 1 (root): `mvn.cmd -f backend\pom.xml clean package`, then `java -jar backend\target\smartprep-2.0.0.jar` (port 5001).
Terminal 2: `cd frontend`, `npm.cmd ci`, `npm.cmd run dev` (port 5173).
To package a new frontend build: run npm ci and npm run build inside frontend before Maven package. Do not start Vite and the bundled application on port 5173 together.

## Configuration
Copy backend/.env.example into **.env in the directory where you launch Java**, uncomment only settings you need, and restart. Do not put secrets in React or commit .env.
- Local JSON mode is default, no external dependencies required.
- MONGO_URI enables Spring Data MongoDB (explicit MongoTemplate, isolated spring_users/spring_papers/spring_tests/spring_meta collections). One process per database/data folder; services cache records in memory. Configure a fresh database.
- REDIS_URL enables shared rate counters, quota counters and exact-response caching; local cache remains fallback.
- GEMINI_API_KEY enables Gemini generation and embedding requests, which send relevant paper excerpts and chat context externally. Without it the curated/offline response engine works, with limited topic coverage. Configure GEMINI_MODEL and GEMINI_EMBEDDING_MODEL for your account.
- RAZORPAY credentials enable provider API calls, HMAC verification and captured payment confirmation server-side. **The unchanged React checkout is a simulation; leave payment keys unset. Do not transfer money, scan payment codes, or enter real card information.** Demo invoices are not actual receipts. Real checkout needs an independently tested frontend change.
- Default binding is localhost. Never expose this local-demo configuration publicly. Docker Compose is an optional development setup; rebuild with docker compose build then docker compose up. Docker itself has not been verified here.

## Architecture and contracts
Controllers in controller/ delegate to service/ classes. SecurityConfig adds a stateless Spring Security filter chain, signed JWT verification, session revocation and role/ownership checks. DTO records validate authentication, password, chat and quiz requests; remaining endpoints use compatibility JSON with manual checks. ApiExceptionHandler centralizes common error responses. Model/QuestionPaper is a typed record; legacy nested user and invoice fields remain JSON documents to preserve the API. Repository adapters separate local files from MongoTemplate storage. AcademicService implements the rules in native Java, Embeddings handles retrieval and TutorService handles Gemini, caching, SSE and quizzes.

See API.md for endpoint mapping and VERIFICATION.md for actual tests/limits. Original client assets are unchanged. Authorization is intentionally stronger for paper deletion (uploader or admin). Imported papers have no uploader, so only an admin may delete them. Paper uploads remain public for original API compatibility; tighten access before public deployment. Default study predictions remain heuristic; fixed dashboard accuracy is not a measured statistic.

## Database migration
See backend/migration/README.md. It accepts exported legacy MongoDB JSON, performs validation, and produces local JSON or isolated Mongo import arrays. It does not read, write or delete your old production database. No existing real database was provided for testing. Re-login after migration. Paper chunks rebuild from paper text on startup. Old Redis data and original session tokens are not migrated.
