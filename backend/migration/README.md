# Safe migration from MERN to V2

Stop writes to the old application or snapshot it first. Keep an untouched backup. Export MongoDB collections users, questionpapers and mocktests to files named users.json, questionpapers.json and mocktests.json in a private directory. Use mongoexport with JSON array or JSONL output; use environment/interactive credentials, not shared command history. The exports contain personal records and password hashes: keep them private. Inspect names in your database before export.

From backend/migration:
```powershell
python import_legacy.py C:\private\legacy-export C:\private\v2-data
python import_legacy.py C:\private\legacy-export C:\private\v2-data --apply
```
The first command is a dry run; the second writes only to a NEW, nonexistent destination. Set DATA_DIR=C:/private/v2-data in the application .env. Do not configure MONGO_URI for local mode. Existing BCrypt hashes, account IDs, fields, quotas, invoices, paper content and mock questions are preserved as available. Sessions/orders are deliberately discarded. Missing periods/quotas receive defaults; expired plans are reset on next login. Review imported records and billing before deploying them.

For a new isolated Mongo database instead:
```powershell
python import_legacy.py C:\private\legacy-export C:\private\v2-mongo --apply --mongo-export
```
Use mongoimport --jsonArray to import each output file into the correspondingly named collection (spring_users, spring_papers, spring_tests, spring_meta) in a NEW database, e.g. smartprep_v2. Do not use --drop or overwrite existing data. Configure MONGO_URI for that database only after all imports succeed. Validate counts, account access, saved papers and test content. If any import fails, leave original database unchanged and correct the new staging database. Keep exports until validation passes.

PaperChunk documents are rebuilt from imported question paper text; embeddings regenerate lazily. Existing Redis/AI cache, pending orders and JWT sessions are intentionally not migrated. A user with a legacy hash not matching supported BCrypt format is rejected rather than copied insecurely. The migration is tested with synthetic exports, not actual production records.
