# MAILTRACE — Database Design & MongoDB Architecture

## Database Identity & Connection
- **Database Engine:** MongoDB Server (Community) on `localhost:27017`
- **Database Name:** `mailtrace`
- **Python Driver:** PyMongo `>=4.6.0`
- **Connection Management:** `backend/app/database.py` via `MongoClient(serverSelectionTimeoutMS=1500)`.

---

## Dual-Mode Operation: Real MongoDB vs In-Memory Fallback
MAILTRACE features a robust dual-mode persistence architecture:
1. **Real MongoDB Mode:** Detected automatically when the MongoDB daemon is active. Provides full ACID document persistence, disk indexes, query optimization, and integration with tools like MongoDB Compass.
2. **In-Memory Fallback Mode (`MockDatabase`):** If MongoDB is offline, unreachable, or in an unconfigured test container, the application seamlessly instantiates `MockDatabase()` and `MockCollection()`. This fallback implements identical MongoDB method signatures (`insert_one`, `find`, `find_one`, `count_documents`, `delete_one`, `delete_many`, `create_index`) using in-memory Python dictionaries.
3. **Forensic Distinction:** The in-memory fallback guarantees 100% application functionality for local triage, but data is ephemeral and does not persist across process restarts. In academic documentation, the fallback is clearly designated as an in-memory store and never falsely represented as a live MongoDB database.

---

## Collection Schema Specifications

### 1. `cases` Collection
- **Purpose:** Stores formal forensic investigation case files.
- **Indexes:** `case_id` (Unique Index).
- **Document Structure:**
  - `case_id` (String): Unique identifier, e.g. `"CASE-F58B64"`
  - `case_name` (String): Descriptive case title
  - `description` (String): Case scope notes
  - `investigator` (String): Examiner name, e.g. `"Sanika Shailesh Mhatre (Roll 2840)"`
  - `reference_number` (String): Formal institutional reference
  - `created_at` (String): UTC ISO timestamp
  - `status` (String): Case lifecycle status (`"Active"`)

### 2. `evidence` Collection
- **Purpose:** Records ingested email evidence files and cryptographic integrity digests.
- **Indexes:** `evidence_id` (Unique Index), `case_id` (Index), `sha256` (Index).
- **Document Structure:**
  - `evidence_id` (String): Unique ID, e.g. `"EV-A17706BD"`
  - `case_id` (String): Foreign key linking to `cases`
  - `filename` (String): Original file basename
  - `file_size` (Int32): Exact size in bytes
  - `sha256` (String): 64-char SHA-256 digest
  - `md5` (String): 32-char MD5 digest
  - `storage_path` (String): Absolute disk path in `evidence_store/`
  - `uploaded_at` (String): Acquisition timestamp
  - `is_duplicate` (Boolean): Flag indicating cross-case hash collision
  - `duplicate_of` (Array of Strings): List of previously ingested evidence IDs

### 3. `emails` Collection
- **Purpose:** Stores decomposed envelope headers and body payloads.
- **Indexes:** `evidence_id` (Unique Index).
- **Document Structure:**
  - `evidence_id` (String): Foreign key
  - `case_id` (String): Associated case
  - `from_address` (String), `from_domain` (String)
  - `to_addresses` (Array), `cc_addresses` (Array), `bcc_addresses` (Array)
  - `reply_to` (String), `reply_to_domain` (String)
  - `subject` (String), `date_str` (String), `message_id` (String)
  - `body_plain` (String), `body_html_sanitized` (String)
  - `is_multipart` (Boolean), `parts_count` (Int32)

### 4. `attachments` Collection
- **Purpose:** Stores forensic audit data for every embedded payload.
- **Indexes:** `evidence_id` (Index), `sha256` (Index).
- **Document Structure:**
  - `attachment_id` (String): Unique ID, e.g. `"ATT-497FE3C2"`
  - `evidence_id` (String): Associated evidence foreign key
  - `filename` (String): Clean attachment name
  - `file_extension` (String): Declared extension
  - `mime_type` (String): Content-Type header or guessed MIME
  - `size` (Int32): Byte size of attachment
  - `sha256` (String), `md5` (String): Attachment cryptographic hashes
  - `detected_type` (String): Format confirmed by magic bytes
  - `is_extension_mismatch` (Boolean): Alert flag
  - `is_executable_or_script` (Boolean): Dangerous extension flag

### 5. `indicators` Collection
- **Purpose:** Records discrete heuristic rule triggers.
- **Indexes:** `evidence_id` (Index).
- **Document Structure:**
  - `evidence_id` (String): Foreign key
  - `rule_id` (String): `RULE-01` through `RULE-07`
  - `name` (String): Human-readable rule title
  - `severity` (String): `Low`, `Medium`, `High`
  - `score` (Int32): Points added to risk score
  - `explanation` (String): Forensic rationale
  - `evidence_support` (String): Concrete extracted supporting data

### 6. `investigations` Collection
- **Purpose:** Central investigation summaries and complete embedded analysis documents.
- **Indexes:** `case_id` (Index), `evidence_id` (Index).
- **Document Structure:**
  - `case_id` (String), `evidence_id` (String)
  - `risk_score` (Int32): Final bounded score [0..100]
  - `severity` (String): `Low`, `Moderate`, `High`, `Critical`
  - `findings` (String): Executive summary text
  - `analysis_data` (Object): Complete nested JSON containing headers, routing, body, and timeline
  - `created_at` (String): Timestamp
