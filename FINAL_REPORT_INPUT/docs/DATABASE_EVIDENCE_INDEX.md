# MAILTRACE — Database Evidence Index

| Database File | Collection | Description of Contained Data | Important Visible Fields | Recommended Chapter in Final Report |
|---|---|---|---|---|
| `database_overview.json` | Database-wide | Overview of collections, database name, and document counts | `database_name`, `collections`, `counts` | Chapter 2 (Architecture & Design) |
| `indexes.json` | All Collections | Complete dump of database indexes created via PyMongo | `case_id_1`, `evidence_id_1`, `sha256_1` | Chapter 2 (Architecture & Design) |
| `cases.json` | `cases` | Dump of all active investigation cases | `case_id`, `case_name`, `investigator`, `created_at` | Chapter 5 (Output & Verification) |
| `evidence.json` | `evidence` | Dump of ingested evidence files with hashes and paths | `evidence_id`, `sha256`, `md5`, `storage_path` | Chapter 5 (Output & Verification) |
| `emails.json` | `emails` | Dump of parsed message envelope headers and bodies | `from_address`, `to_addresses`, `reply_to`, `subject` | Chapter 5 (Output & Verification) |
| `attachments.json` | `attachments` | Dump of extracted payloads, magic bytes, and mismatch flags | `attachment_id`, `detected_type`, `is_extension_mismatch` | Chapter 5 (Output & Verification) |
| `indicators.json` | `indicators` | Dump of all triggered rule-based indicators | `rule_id`, `severity`, `score`, `evidence_support` | Chapter 5 (Output & Verification) |
| `investigations.json` | `investigations`| Dump of complete investigation records and risk scores | `risk_score`, `severity`, `findings`, `analysis_data` | Chapter 5 (Output & Verification) |
| `representative_case_CASE_F58B64.json` | Multi-Collection | Complete cohesive investigation bundle for demonstration case | Full linked hierarchy from Case to PDF report | Chapter 5 & 6 (Case Demonstration) |
