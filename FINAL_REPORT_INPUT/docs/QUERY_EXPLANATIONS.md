# MAILTRACE — Database Query Inventory & Explanations

This inventory documents all primary PyMongo operations executed against the `mailtrace` MongoDB database across services.

| Query Pattern | Collection | Target Function | Parameters | Purpose & Forensic Context |
|---|---|---|---|---|
| `db.cases.insert_one(doc)` | `cases` | `case_service.create_case` | `case_id`, `case_name`, `investigator`, etc. | Registers a new formal case file with initial active status |
| `db.cases.find({}, {"_id": 0})` | `cases` | `case_service.get_cases` | Projection excluding internal `_id` | Populates the Cases register; sorts cases chronologically |
| `db.cases.find_one({"case_id": c_id})` | `cases` | `case_service.get_case_by_id` | `{"case_id": case_id}` | Validates case existence during evidence upload and case detail rendering |
| `db.cases.delete_one({"case_id": c_id})`| `cases` | `case_service.delete_case` | `{"case_id": case_id}` | Removes case document during investigator case deletion |
| `db.evidence.insert_one(doc)` | `evidence` | `evidence_service.process_evidence_upload` | `evidence_id`, `sha256`, `md5`, file path | Archives cryptographic fingerprint and disk path of pristine evidence |
| `db.evidence.find({"sha256": hash})` | `evidence` | `hash_analyzer.check_duplicate_evidence` | `{"sha256": sha256_hash}` | Queries for cross-case evidence re-ingestion based on SHA-256 |
| `db.evidence.find({"case_id": c_id})` | `evidence` | `evidence_service.get_case_evidence_list` | `{"case_id": case_id}` | Fetches all evidence items associated with an active case |
| `db.evidence.delete_many({"case_id": c_id})`| `evidence`| `case_service.delete_case` | `{"case_id": case_id}` | Cascading deletion of evidence records when parent case is removed |
| `db.emails.insert_one(email_doc)` | `emails` | `evidence_service.process_evidence_upload` | `evidence_id`, `from_address`, `body`, etc. | Persists parsed message bodies and envelope headers |
| `db.attachments.insert_one(att)` | `attachments` | `evidence_service.process_evidence_upload` | `attachment_id`, `detected_type`, `mismatch` | Saves payload metadata, hashes, and magic byte flags |
| `db.indicators.insert_one(ind)` | `indicators` | `evidence_service.process_evidence_upload` | `evidence_id`, `rule_id`, `score`, `support` | Persists triggered forensic indicators for auditability |
| `db.investigations.insert_one(inv)`| `investigations`| `evidence_service.process_evidence_upload`| `risk_score`, `severity`, `analysis_data` | Saves overall investigation record and embedded analysis JSON |
| `db.investigations.find_one({"evidence_id": id})`| `investigations`| `evidence_service.get_investigation_by_evidence_id`| `{"evidence_id": evidence_id}` | Retrieves full analysis JSON for UI rendering and ReportLab PDF compilation |
| `db.cases.count_documents({})` | `cases` | `dashboard_service.get_dashboard_statistics` | Empty filter `{}` | Computes total case count metric for dashboard KPI cards |
| `db.emails.count_documents({})` | `emails` | `dashboard_service.get_dashboard_statistics` | Empty filter `{}` | Computes total emails analyzed KPI |
| `db.attachments.count_documents({})`| `attachments`| `dashboard_service.get_dashboard_statistics` | Empty filter `{}` | Computes total payloads audited KPI |
