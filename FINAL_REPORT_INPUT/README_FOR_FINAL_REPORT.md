# MAILTRACE — Master Final-Report Input Pack Guide

## 1. Project Identity
- **Full Project Title:** MAILTRACE — Digital Email Forensics & Investigation System
- **Short Name:** MAILTRACE
- **Domain:** Computer Forensics / Cybersecurity Incident Response / Data Analytics
- **System Nature:** A software-only, air-gapped digital email forensic analysis platform for examining exported RFC 822 / RFC 5322 `.eml` evidence files.

## 2. Student Information
- **Student Name:** Sanika Shailesh Mhatre
- **Roll Number:** 2840
- **Programme:** M.Sc. in Data Analytics
- **Department:** Department of Computer Forensics
- **Institution:** Mahatma Education Society’s Pillai College of Arts, Commerce & Science (Empowered Autonomous), Sector 16, New Panvel, Navi Mumbai 410206
- **Academic Year:** 2026–2027

## 3. Project Supervisor / Subject Teacher
- **Supervisor:** Mr. Niraj Bharambe
- **Designation:** Assistant Professor / Subject Teacher (Computer Forensics)

## 4. Subject
- **Academic Subject:** Computer Forensics

## 5. Report Target
- **Document Type:** M.Sc. Computer Forensics Academic Final Project Report
- **Target Page Count:** 50–55 Pages
- **Target Document Format:** Microsoft Word (`.docx`) & PDF
- **Structural Standard:** Aligned with institutional autonomous college project standards (Pillai College Autonomous layout, Certificate, Abstract, Chapters 1–10, References, Viva Guide).

## 6. Actual Technology Stack
- **Frontend Layer:** React 18.2, TypeScript 5.2, Vite 5.1 (v5.4.21), Tailwind CSS 3.4, React Router DOM 6.22, Lucide React 0.359, Recharts 2.12.
- **Backend Layer:** Python 3.11.9, FastAPI 0.110+, Uvicorn 0.28+, Pydantic 2.6+, Pydantic-Settings 2.2+, Python standard library (`email`, `hashlib`, `mimetypes`, `re`, `uuid`, `datetime`).
- **Database Layer:** MongoDB Server Community on port 27017, PyMongo 4.6+, with high-fidelity in-memory `MockDatabase` fallback.
- **Reporting Engine:** ReportLab 4.1+.
- **Testing Framework:** Pytest 9.1.1, FastAPI TestClient, HTTPX 0.27+, Playwright 1.63.

## 7. Five Most Important System Features
1. **Air-Gapped RFC 822 / MIME Decomposition:** Safely dissects complex multipart emails, separating plain text, sanitized HTML, and binary payloads without triggering outbound web beacons or executing active scripts.
2. **Binary Magic-Byte Inspection & Mismatch Detection:** Audits file signatures at offset 0 against international format specifications (%PDF, PK ZIP, MZ Executable), unmasking malicious archives disguised as documents.
3. **Chronological Relay Hop Reassembly & IP Isolation:** Reverses the reverse-stacked `Received` transit headers into a forward timeline (Hop 1 = Sender MTA) and isolates observed IPv4 transit artifacts.
4. **Transparent Rule-Based Forensic Indicator Engine (RULE-01 to RULE-07):** Evaluates 7 deterministic heuristics addressing Reply-To divergence, cross-domain redirection, executable attachments, signature mismatches, missing authentication (SPF/DKIM), elevated hops, and social engineering urgency phraseology.
5. **Automated Publication-Grade Forensic PDF Reporting:** Compiles multi-section court-ready investigation reports featuring case attribution, cryptographic digests, hop tables, indicator breakdowns, and disclaimers via ReportLab.

## 8. Most Important Screenshots
- **`01_dashboard.png`:** Central forensic triage hub with KPIs, severity distribution chart, and recent case activity.
- **`06_header_analysis.png`:** Categorized header explorer (Sender, Recipient, Routing, Auth, Tech) with forensic annotations.
- **`07_routing_analysis.png`:** Visual hop-by-hop relay chain showing transfer hostnames and observed IP addresses.
- **`11_attachment_analysis.png`:** Attachment table identifying executable extension and SHA-256/MD5 hashes.
- **`12_magic_byte_analysis.png`:** Critical alert showing `Signed_Agreement.pdf` unmasked as a PK ZIP archive containing VBScript.
- **`14_indicator_results.png`:** Itemized forensic indicator table detailing triggered rules and technical evidence support.
- **`15_risk_score.png`:** Additive risk score gauge (100/100 Critical severity) with factor contribution breakdown.
- **`19_generated_pdf.png`:** Multi-page rendered ReportLab PDF investigation report document.
- **`26_terminal_test_results.png`:** Authentic terminal execution of Pytest test suite (7 passed in 0.97s, 100% pass rate).

## 9. Most Important Database Evidence
- **Database:** `mailtrace` on `localhost:27017`
- **`cases.json`:** Formal investigation files with unique `case_id` indexes.
- **`evidence.json`:** Ingested evidence files with SHA-256 and MD5 fingerprints and storage paths.
- **`emails.json`:** Decomposed message envelopes, plaintext bodies, and sanitized HTML.
- **`attachments.json`:** Payload audits with magic byte confirmed signatures and mismatch alerts.
- **`indicators.json`:** Itemized records of triggered heuristic rules.
- **`investigations.json`:** Investigation records with calculated risk scores and embedded analysis JSON.
- **`representative_case_CASE_F58B64.json`:** Complete cohesive investigation bundle for the primary demonstration case.

## 10. Most Important Source Code Sections
1. `backend/app/main.py` (Lines 16–31): Asynchronous lifespan hooks for MongoDB initialization and shutdown.
2. `backend/app/database.py` (Lines 99–138): Connection management, index setup, and in-memory fallback.
3. `backend/app/forensic/email_parser.py` (Lines 15–88): MIME stream parsing and part separation.
4. `backend/app/forensic/routing_analyzer.py` (Lines 11–64): Hop reversal and regex IP extraction.
5. `backend/app/forensic/attachment_analyzer.py` (Lines 6–46 & 47–91): Magic-byte signatures and mismatch checks.
6. `backend/app/forensic/hash_analyzer.py` (Lines 5–35): SHA-256/MD5 calculation and duplicate evidence query.
7. `backend/app/forensic/indicator_engine.py` (Lines 3–106): Implementation logic for RULE-01 through RULE-07.
8. `backend/app/forensic/risk_engine.py` (Lines 3–37): Additive bounded risk scoring algorithm (0 to 100).
9. `backend/app/services/report_service.py` (Lines 14–108): ReportLab PDF document compilation.

## 11. Strongest Forensic Demonstration
- **Case:** `CASE-F58B64` (Evidence `EV-A17706BD`, Source: `suspicious_email.eml`)
- **Investigation Subject:** Urgent wire transfer phishing with binary payload.
- **Findings:**
  - `From`: `Corporate Accounts Billing <billing-security@bank-notices.test>`
  - `Reply-To`: `recovery-funds@external-dropzone.test` (Triggers RULE-01 and RULE-02)
  - Attachment: `Overdue_Invoice_Payment.exe` (MZ executable detected, triggers RULE-03)
  - Routing: 5 hops through `dialup-node.isp.test` [203.0.113.12] to `mx.receiver-corp.test` (Triggers RULE-06)
  - Authentication: Absent SPF/DKIM (Triggers RULE-05)
  - Body Urgency: 8 financial urgency terms found (Triggers RULE-07)
  - Risk Score: **100 / 100 (Critical Severity)**
  - Report: Generated `MailTrace_Report_EV-A17706BD_suspicious_email.pdf`.

## 12. Important Forensic Limitations
- Headers (`From`, `Reply-To`, `Subject`) are mutable and can be forged at transmission source.
- `Received` transit headers added prior to the first trusted receiving MTA may be fabricated by adversaries.
- Observed IP addresses reflect relay infrastructure; they do not identify human physical identity.
- Risk scores are heuristic investigative prioritization aids, not definitive legal verdicts.
- Air-gapped design deliberately omits live DNS/WHOIS queries to preserve OPSEC.

## 13. Future Scope
- External threat intelligence API integration (VirusTotal, AbuseIPDB).
- Automated WHOIS and passive DNS domain age enrichment.
- Python-YARA pattern matching for attachment payloads.
- Dynamic sandbox detonation integration (Cuckoo / CAPE).
- Local BERT NLP models for semantic cognitive phishing detection.
- Cryptographic chain-of-custody audit ledgers.

## 14. Unresolved Items
- **None.** All 7 automated tests pass (100%), live MongoDB is connected with active collections, all 4 sample evidence files are analyzed and persisted, 26 authentic screenshots are captured, 5 system diagrams are rendered in SVG and PNG, 4 court-ready PDF reports are generated, and all required documentation files are written.
