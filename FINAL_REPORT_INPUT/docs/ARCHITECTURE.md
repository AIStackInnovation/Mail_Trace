# MAILTRACE — System Architecture & Design

## 7.1 High-Level Architecture Overview
MAILTRACE is architected as a modular, 4-tier digital email forensics and investigation platform. Designed specifically for academic research in Computer Forensics and cybersecurity triage, the system guarantees complete air-gapped forensic examination of exported `.eml` (RFC 822 / RFC 5322) messages.

The system partitions responsibilities across four distinct layers:
1. **Presentation Layer (Tier 1):** Built with React 18, TypeScript, Vite, Tailwind CSS, Lucide icons, and Recharts. Delivers an interactive investigative workspace featuring 9 specialized forensic examination tabs, severity badges, and dynamic hop visualization.
2. **Application / REST API Layer (Tier 2):** Built with FastAPI (Python 3.11) and Uvicorn. Exposes strictly validated RESTful endpoints for case creation, multipart evidence uploading, metadata querying, and ReportLab PDF downloads.
3. **Forensic Analysis Engine (Tier 3):** An autonomous, deterministic analytical pipeline comprising 9 specialized Python modules. Performs MIME stream decoding, header categorization, hop-by-hop Received header reassembly, IPv4 isolation, body regex extraction, attachment magic-byte inspection, cryptographic hashing, heuristic rule evaluation, additive risk scoring, and chronological timeline construction.
4. **Persistence & Reporting Layer (Tier 4):** Powered by MongoDB (PyMongo driver) with an automated in-memory MockDatabase fallback. Persists pristine raw evidence to `evidence_store/`, indexes relational documents across 6 specialized collections (`cases`, `evidence`, `emails`, `attachments`, `indicators`, `investigations`), and archives generated court-ready PDF reports in `reports/`.

---

## 7.2 Detailed Component Architecture
The architecture is structured to maintain strict separation of concerns:

```
+-------------------------------------------------------------------------------+
|                        TIER 1: PRESENTATION LAYER (SPA)                       |
|   React 18 | TypeScript | Vite 5 | Tailwind CSS v3 | Recharts | Lucide Icons   |
|   Routes: Dashboard | CasesList | CreateCase | CaseDetail (9 Tabs) | Timeline  |
+---------------------------------------+---------------------------------------+
                                        | HTTP / JSON (Proxy /api on 5173 -> 8000)
+---------------------------------------v---------------------------------------+
|                    TIER 2: REST API & APPLICATION SERVICES                    |
|   FastAPI 0.110+ | Uvicorn ASGI Server | Pydantic v2 Models | Starlette       |
|   - case_routes.py       --> case_service.py       (Case CRUD & Cascade)      |
|   - evidence_routes.py   --> evidence_service.py   (Ingest, Hash, Pipeline)   |
|   - dashboard_routes.py  --> dashboard_service.py  (Cross-collection metrics) |
+---------------------------------------+---------------------------------------+
                                        | Raw Bytes & Parsed Objects
+---------------------------------------v---------------------------------------+
|                       TIER 3: FORENSIC ANALYSIS ENGINE                        |
|   email_parser.py (BytesParser Coordinator with policy.default)               |
|   +-- header_analyzer.py      : Categorization & Meaning Annotation           |
|   +-- routing_analyzer.py     : Hop Reversal & Regex IP Extraction            |
|   +-- body_analyzer.py        : URLs, Domains, Emails & Urgency Keywords      |
|   +-- attachment_analyzer.py  : Payload Decode, Magic Bytes & Mismatch        |
|   +-- hash_analyzer.py        : SHA-256 / MD5 Digest & Duplicate Query        |
|   +-- indicator_engine.py     : Heuristic Rules Evaluation (RULE-01 to 07)    |
|   +-- risk_engine.py          : Additive Bounded Scoring (0-100) & Severity   |
|   +-- timeline_builder.py     : Chronological Event Sequence Construction     |
+---------------------------------------+---------------------------------------+
                                        | Document Inserts & Report Requests
+---------------------------------------v---------------------------------------+
|                   TIER 4: PERSISTENCE, REPORTING & STORAGE                    |
|   - MongoDB (Port 27017, Database: mailtrace)                                 |
|       Collections: cases, evidence, emails, attachments, indicators,          |
|                    investigations                                             |
|   - MockDatabase Fallback (High-fidelity in-memory Python class)              |
|   - ReportLab 4.1+ (Automated Publication-Grade Forensic PDF Generation)      |
|   - File System Stores: evidence_store/ (Raw EML), reports/ (Archived PDFs)   |
+-------------------------------------------------------------------------------+
```

---

## 7.3 Request / Response Flow
1. **Client Request:** The investigator initiates an action via the React interface (e.g. creating a case or requesting analysis).
2. **Reverse Proxy:** Vite's development server intercepts `/api` calls and forwards them to `http://127.0.0.1:8000`.
3. **Pydantic Validation:** FastAPI validates incoming payloads or form-data against Pydantic schemas (`CaseCreate`, `UploadFile`). Invalid schemas trigger immediate HTTP 422 Unprocessable Entity responses.
4. **Service Dispatch:** Route handlers invoke business logic methods (`create_case`, `process_evidence_upload`, `get_dashboard_statistics`).
5. **JSON Serialization:** Service outputs are serialized into compliant Pydantic response models (`CaseResponse`, `FullInvestigationAnalysis`, `DashboardStats`) and returned with standard HTTP status codes (200 OK, 201 Created).

---

## 7.4 Evidence Ingestion Flow
1. **Upload Initiation:** Investigator submits an `.eml` file along with the target `case_id` via `POST /api/evidence/upload`.
2. **Pre-flight Validation:**
   - Case existence is confirmed via `get_case_by_id()`.
   - File extension is verified (`.eml`, `.msg`, `.txt`).
   - File size is checked against `MAX_UPLOAD_SIZE_MB` (default 25 MB).
3. **Hash Calculation:** Raw file bytes are hashed using SHA-256 and MD5 before saving.
4. **Duplicate Detection:** The SHA-256 digest is queried against the `evidence` collection to detect cross-case evidence duplication.
5. **Disk Archival:** The raw file is safely written to `evidence_store/{evidence_id}_{filename}` in its original pristine binary format.
6. **Metadata Persistence:** The evidence document is saved to `db.evidence`.

---

## 7.5 Forensic Analysis Flow
1. **MIME Parsing:** `email_parser.parse_eml_bytes()` instantiates `BytesParser(policy=policy.default)` to extract the message structure.
2. **Header Parsing:** Headers are extracted, categorized (Sender, Recipient, Routing, Authentication, Technical), and annotated with descriptive forensic definitions.
3. **Routing Chain Reversal:** Received headers are extracted, reversed into chronological sequence (Hop 1 = initial sender MTA), and parsed for IP addresses and hostnames.
4. **Body Processing:** Text and sanitized HTML are scanned for URLs, domains, email addresses, and social-engineering urgency keywords.
5. **Attachment Extraction:** Attachments are decoded, hashed, checked against executable extensions, and evaluated for magic byte mismatches.
6. **Indicator Evaluation:** `indicator_engine.evaluate_forensic_indicators()` tests rules RULE-01 through RULE-07.
7. **Risk Computation:** `risk_engine.calculate_risk_score()` calculates the cumulative score (clipped to 0–100) and assigns a severity rating (Low, Moderate, High, Critical).
8. **Timeline Generation:** `timeline_builder.build_investigation_timeline()` structures a sequential event history.

---

## 7.6 Database Flow
1. **Multi-Collection Distribution:** Ingested evidence results are normalized across 5 collections:
   - `emails`: Storing envelope data and body payloads.
   - `attachments`: Storing attachment metadata, hashes, detected types, and mismatch flags.
   - `indicators`: Storing all triggered heuristic rules.
   - `investigations`: Storing summary findings, final risk score, and embedded analysis JSON.
2. **Querying:** When an investigator navigates to a case, `get_investigation_by_evidence_id()` queries the `investigations` and `evidence` collections to assemble the `FullInvestigationAnalysis` view.

---

## 7.7 Report Generation Flow
1. **Trigger:** User clicks "Export PDF Report" in the UI or invokes `GET /api/evidence/{evidence_id}/report`.
2. **Data Assembly:** Backend fetches the complete investigation document and parent case metadata.
3. **ReportLab Canvas:** `report_service.generate_pdf_report()` renders a publication-grade PDF containing 8 formal sections: Case Info, Evidence Integrity, Email Overview, Risk Assessment, Heuristic Indicators, Attachments, Routing Sequence, and Forensic Disclaimers.
4. **File Delivery:** The PDF is written to `reports/MailTrace_Report_{evidence_id}.pdf` and served as a streaming `FileResponse` with MIME type `application/pdf`.

---

## 7.8 Error Handling Flow
- **Input Validation:** Enforced by Pydantic models. Malformed payloads receive HTTP 422 with validation errors.
- **Business Exceptions:** Missing resources throw HTTP 404 with descriptive details (e.g., `Case with ID '...' not found`).
- **Global Exception Handler:** In `app/main.py`, unhandled exceptions are caught, logged to the server console with complete tracebacks, and returned as sanitized HTTP 500 JSON objects (`{"detail": "An internal forensic processing error occurred.", "error": str(exc)}`), safeguarding internal system paths.
