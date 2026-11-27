# MAILTRACE — Comprehensive Forensic Test Matrix

## 1. Automated Test Suite Results (`test_forensics.py`)
Executed via `pytest -v` on Python 3.11.9 (Windows 11).

| Test ID | Module Tested | Test Function Name | Tested Input | Expected Forensic Outcome | Observed Outcome | Status | Duration |
|---|---|---|---|---|---|---|---|
| **AUT-01** | `app.main` | `test_health_check` | `GET /api/health` | HTTP 200, status="healthy", system="MAILTRACE" | HTTP 200, system identified, DB detected | **PASSED** | 0.04s |
| **AUT-02** | `hash_analyzer` | `test_hash_calculation` | `b"Digital Forensic Evidence Sample Data 2026"` | SHA-256 (64 hex chars), MD5 (32 hex chars) | Accurate SHA-256 & MD5 digests returned | **PASSED** | 0.01s |
| **AUT-03** | `attachment_analyzer` | `test_attachment_mismatch_detection` | ZIP payload (`PK`) named `"invoice.pdf"` | `is_extension_mismatch: True`, type contains "ZIP" | Correctly identified mismatch and ZIP signature | **PASSED** | 0.01s |
| **AUT-04** | `attachment_analyzer` | `test_executable_attachment_flag` | MZ header (`b"MZ..."`) named `"payload.exe"` | `is_executable_or_script: True`, type contains "Executable" | Correctly flagged executable extension & magic bytes | **PASSED** | 0.01s |
| **AUT-05** | `body_analyzer` | `test_body_extraction` | Phishing text with URL, email & urgency words | Extracted URL, extracted domain, email, keywords | All URLs, domains, and keywords extracted | **PASSED** | 0.01s |
| **AUT-06** | `routing_analyzer` | `test_routing_hops_parsing` | Raw Received header string with bracketed IP | Extracted IP `198.51.100.22`, from_host, by_host | IP extracted from brackets; hosts decomposed | **PASSED** | 0.01s |
| **AUT-07** | `evidence_routes` | `test_case_creation_and_evidence_upload` | Create case, upload `suspicious_email.eml` | Case created, evidence parsed, score > 20, PDF rendered | Complete end-to-end pipeline passed (Score: 100) | **PASSED** | 0.88s |

**Summary:** 7 Passed, 0 Failed, 0 Skipped in 0.97 seconds.

---

## 2. Comprehensive Forensic Test Matrix Across 19 Categories

| Test ID | Category | Module | Input Test Vector | Expected Result | Actual Observed Result | Verification Status |
|---|---|---|---|---|---|---|
| **MAT-01** | File Ingestion | `evidence_routes.py` | Multipart `.eml` upload (<25MB) | Accepts file, saves raw copy to `evidence_store/` | HTTP 201 Created; pristine byte copy saved | **VERIFIED** |
| **MAT-02** | Unsupported Format | `evidence_routes.py` | Image file `.png` uploaded to `/upload` | Rejects file with HTTP 400 Bad Request | HTTP 400: "Invalid evidence format..." | **VERIFIED** |
| **MAT-03** | File Size Enforcement | `evidence_routes.py` | Synthetic file > 25 MB | Rejects file with HTTP 400 upload limit | HTTP 400: "Evidence file exceeds maximum..." | **VERIFIED** |
| **MAT-04** | EML Parsing | `email_parser.py` | Valid RFC 5322 .eml byte stream | Decomposes envelope, plain text, and HTML | Envelope headers and bodies extracted | **VERIFIED** |
| **MAT-05** | Header Extraction | `header_analyzer.py` | Multi-category email headers | Categorizes into 5 classes with meanings | Assigned categories (Sender, Recipient, etc.) | **VERIFIED** |
| **MAT-06** | MIME Traversal | `email_parser.py` | Multipart/mixed with nested boundaries | Walks MIME tree and isolates all parts | All parts traversed without recursion error | **VERIFIED** |
| **MAT-07** | Routing Chronology | `routing_analyzer.py` | 5 Received headers in reverse stack | Reverses stack; Hop 1 = earliest sender MTA | Hop 1 = dialup-node; Hop 5 = final MX | **VERIFIED** |
| **MAT-08** | IP Address Extraction | `routing_analyzer.py` | Received header with `[203.0.113.88]` | Isolates bracketed IPv4 address | Extracted `203.0.113.88` correctly | **VERIFIED** |
| **MAT-09** | Attachment Extraction | `attachment_analyzer.py`| Base64 encoded payload | Decodes bytes, calculates size and filename | Payload decoded into memory buffer | **VERIFIED** |
| **MAT-10** | Magic-Byte Inspection | `attachment_analyzer.py`| Attachment starting with `b'%PDF'` | Identifies `"PDF Document"` | Detected type `"PDF Document"` | **VERIFIED** |
| **MAT-11** | Magic-Byte Mismatch | `attachment_analyzer.py`| `.pdf` extension containing `PK` | Sets `is_extension_mismatch: True` | Flagged mismatch and identified ZIP | **VERIFIED** |
| **MAT-12** | Cryptographic Hashing | `hash_analyzer.py` | File byte stream | Computes valid SHA-256 and MD5 hex digests | SHA-256 and MD5 hex digests computed | **VERIFIED** |
| **MAT-13** | Duplicate Detection | `hash_analyzer.py` | Re-upload of identical `.eml` | Sets `is_duplicate: True`, returns dup IDs | Cross-case duplicate linked | **VERIFIED** |
| **MAT-14** | Indicator Evaluation | `indicator_engine.py` | Phishing email with multiple anomalies | Evaluates RULE-01 through RULE-07 | 6 rules triggered with concrete evidence | **VERIFIED** |
| **MAT-15** | Additive Risk Scoring | `risk_engine.py` | Triggered rules totaling 100 points | Assigns 100 / 100 with Critical severity | Calculated 100/100 Critical severity | **VERIFIED** |
| **MAT-16** | Baseline Normal Email | `indicator_engine.py` | Clean corporate email (`normal_email.eml`) | 0 rules triggered, Risk score 0/100 Low | Score 0/100 Low; no indicator triggered | **VERIFIED** |
| **MAT-17** | Timeline Builder | `timeline_builder.py` | Normalized Date & Received timestamps | Constructs sequential 8-event timeline | Sequential timeline EVT-001 to EVT-008 | **VERIFIED** |
| **MAT-18** | MongoDB Storage | `database.py` | Active MongoDB connection on 27017 | Documents inserted across 6 collections | Persisted across cases, evidence, etc. | **VERIFIED** |
| **MAT-19** | ReportLab Generation | `report_service.py` | Complete investigation record | Generates multi-section court-ready PDF | Rendered 4-page publication PDF | **VERIFIED** |
