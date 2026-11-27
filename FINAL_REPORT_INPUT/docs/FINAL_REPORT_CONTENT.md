# MAILTRACE — Academic Final Report Content Pack

**PROJECT:** MAILTRACE — Digital Email Forensics & Investigation System  
**STUDENT:** Sanika Shailesh Mhatre  
**ROLL NO:** 2840  
**SUBJECT:** Computer Forensics  
**PROJECT SUPERVISOR:** Niraj Bharambe  
**COLLEGE:** Mahatma Education Society’s Pillai College of Arts, Commerce & Science (Empowered Autonomous), New Panvel  
**PROGRAMME:** M.Sc. Data Analytics  
**ACADEMIC YEAR:** 2026–27  

---

# FRONT MATTER

## PAGE 1: Institutional Cover Page

```
================================================================================
                    MAHATMA EDUCATION SOCIETY'S
         PILLAI COLLEGE OF ARTS, COMMERCE & SCIENCE
                   (EMPOWERED AUTONOMOUS)
             SECTOR 16, NEW PANVEL, NAVI MUMBAI 410206

               DEPARTMENT OF COMPUTER FORENSICS
            PROGRAMME: M.SC. IN DATA ANALYTICS
                 ACADEMIC YEAR: 2026–2027

================================================================================

                           A PROJECT REPORT ON

                               MAILTRACE
         DIGITAL EMAIL FORENSICS & INVESTIGATION SYSTEM

================================================================================

SUBMITTED IN PARTIAL FULFILLMENT OF THE REQUIREMENTS FOR THE DEGREE OF
MASTER OF SCIENCE IN DATA ANALYTICS

SUBMITTED BY:
SANIKA SHAILESH MHATRE
ROLL NO: 2840

UNDER THE GUIDANCE OF:
MR. NIRAJ BHARAMBE
ASSISTANT PROFESSOR / SUBJECT SUPERVISOR
DEPARTMENT OF COMPUTER FORENSICS

================================================================================
```

---

## PAGE 2: Project Completion Certificate

```
================================================================================
                    MAHATMA EDUCATION SOCIETY'S
         PILLAI COLLEGE OF Arts, Commerce & Science
                   (EMPOWERED AUTONOMOUS)
             SECTOR 16, NEW PANVEL, NAVI MUMBAI 410206

               DEPARTMENT OF COMPUTER FORENSICS
================================================================================

                               CERTIFICATE

This is to certify that the project entitled:

                               MAILTRACE
         DIGITAL EMAIL FORENSICS & INVESTIGATION SYSTEM

is a bonafide work carried out by:

                         SANIKA SHAILESH MHATRE
                            ROLL NO: 2840

in partial fulfillment of the requirements for the award of the degree of
MASTER OF SCIENCE IN DATA ANALYTICS (Computer Forensics) of Mahatma Education
Society’s Pillai College of Arts, Commerce & Science (Empowered Autonomous),
New Panvel, during the academic year 2026–2027.

The project work has been carried out under our supervision and guidance,
and meets the required academic and technical standards.



_________________________                  _________________________
Mr. Niraj Bharambe                         External Examiner
Project Supervisor / Subject Teacher


_________________________                  _________________________
Head of Department                         Principal / Director
Department of Computer Forensics           Pillai College (Autonomous)
```

---

## PAGE 3: Academic Abstract

Electronic mail represents one of the most foundational and ubiquitous communication backbones of modern enterprise infrastructure, yet it remains the primary attack vector for cyber espionage, social engineering, credential harvesting, business email compromise (BEC), and malware distribution. The inherent structural trust and backward compatibility of early Internet protocols—specifically RFC 822 and the Simple Mail Transfer Protocol (SMTP)—render critical message attributes such as the declared sender (`From`), `Subject`, and `Message-ID` trivially mutable and vulnerable to spoofing. Consequently, traditional endpoint anti-virus scanners often fail to identify sophisticated multi-stage phishing campaigns that employ domain masquerading, reply-to diversion, or format-masqueraded attachment payloads.

This research presents **MAILTRACE**, a robust, software-only digital email forensics and investigation platform engineered to provide end-to-end analytical examination of exported RFC 822 / RFC 5322 `.eml` evidence files. Developed using Python 3.11, FastAPI, MongoDB, and React 18, MAILTRACE implements an air-gapped, multi-stage analytical pipeline designed to deconstruct, evaluate, and preserve email technical artifacts without relying on external network queries or compromising operational security. 

Upon evidence acquisition, the system automatically computes dual cryptographic fingerprints (SHA-256 and MD5) to establish cryptographic integrity and execute cross-case duplicate evidence checking. A recursive Multipurpose Internet Mail Extensions (MIME) parser safely separates envelope headers, plaintext bodies, and sanitized HTML payloads. An analytical routing module parses intermediary `Received` headers, inverting the standard reverse-chronological MIME stack into a chronological transfer sequence, extracting intermediary Mail Transfer Agent (MTA) hostnames, transport protocols, and observed IPv4 addresses. Embedded attachments are subjected to binary magic-byte inspection (%PDF, PK ZIP, MZ Executable, etc.) to unmask dangerous payloads masquerading as innocuous documents.

Furthermore, MAILTRACE incorporates a transparent, rule-based forensic indicator engine comprising seven explainable heuristics (RULE-01 through RULE-07) addressing reply-to discrepancies, cross-domain redirection, executable extensions, file signature mismatches, missing SPF/DKIM/Authentication-Results metadata, elevated relay hop counts, and social engineering urgency phraseology. These indicators feed into an additive, bounded risk scoring engine that normalizes cumulative risk to a 0–100 integer scale across four severity tiers (Low, Moderate, High, Critical). Chronological timelines correlate message composition, relay transfers, and evidence acquisition. Ingested artifacts are persisted across six specialized MongoDB collections (`cases`, `evidence`, `emails`, `attachments`, `indicators`, `investigations`), supported by a high-fidelity in-memory `MockDatabase` fallback for portable triage. Finally, an integrated ReportLab engine automatically compiles court-ready, publication-grade forensic PDF reports containing evidence hashes, hop chains, and disclaimers.

Empirical validation across synthetic phishing, contract spoofing, reply redirection, and benign corporate email baselines demonstrated 100% pass rates across automated pytest test cases and confirmed the system's ability to unmask deceptive payloads (e.g. ZIP archives disguised as PDF agreements) and calculate auditable risk scores, providing digital forensic practitioners with an explainable investigative aid.

---

# CHAPTER 1 — INTRODUCTION

## 1.1 Project Overview
MAILTRACE is an advanced, software-only digital email forensics and investigative analysis system designed to ingest, deconstruct, inspect, and evaluate electronic mail evidence in standard RFC 822 / RFC 5322 `.eml` format. The system is architected as an air-gapped investigative laboratory tool that parses email headers, reconstructs mail routing sequences across Mail Transfer Agents (MTAs), audits attachment file signatures using magic bytes, extracts forensic indicators of social engineering and technical spoofing, calculates an auditable risk score, persists records in a structured NoSQL database (MongoDB), and produces court-ready forensic PDF reports.

## 1.2 Background
Since the formulation of the original Internet message specifications in RFC 822 (1982) and its subsequent modernization in RFC 5322 (2008), the fundamental architectural design of email communication has prioritized open interoperability over cryptographic authentication. While extensions such as Multipurpose Internet Mail Extensions (MIME, RFC 2045–2049), Sender Policy Framework (SPF, RFC 7208), DomainKeys Identified Mail (DKIM, RFC 6376), and Domain-based Message Authentication, Reporting, and Conformance (DMARC, RFC 7489) have been retrofitted onto the ecosystem, their adoption remains heterogeneous across global domains. Consequently, adversaries routinely manipulate envelope headers, exploit legacy mail relays, spoof corporate brands, and disguise executable binaries within email attachments.

## 1.3 Problem Statement
Digital forensic investigators and cybersecurity incident responders face severe challenges when examining suspicious email artifacts:
1. **Header Obfuscation:** The human-visible `From` header can be forged with trivial effort using standard command-line mail clients or dark-mail automation scripts.
2. **Reply Diversion:** Phishing campaigns frequently decouple the `From` address from the `Reply-To` address, silently routing victim replies containing sensitive credentials or wire instructions to an external drop account.
3. **Payload Masquerading:** Attackers circumvent basic email gateway filters by renaming malicious scripts (`.vbs`, `.ps1`) or compressed ZIP archives to innocuous extensions such as `.pdf` or `.docx`.
4. **Complex Transit Routing:** Determining the actual originating infrastructure requires deconstructing multi-hop `Received` transit headers that are stacked in reverse-chronological order and formatted non-uniformly across different MTA vendors (Postfix, Sendmail, Exchange, Exim).
5. **Lack of Explainable Forensic Triage:** Existing commercial security solutions often utilize opaque machine learning models that generate non-deterministic risk scores without providing concrete, explainable evidentiary citations suitable for presentation in court.

## 1.4 Need for the System
There is an acute need in academic, enterprise, and law enforcement forensics for a lightweight, transparent, air-gapped analysis system that:
- Does not execute active content or trigger outbound network beacons that alert adversaries.
- Performs deterministic, rule-based heuristic indicator evaluations that provide clear evidence citations.
- Bridges the gap between raw ASCII/MIME streams and structured relational investigative databases.
- Automates the compilation of durable forensic investigation reports.

## 1.5 Objectives
The core research and engineering objectives of MAILTRACE are:
1. To develop a robust RFC 822/5322 and MIME parser capable of safely decoding plain text, HTML, and binary payloads from `.eml` evidence.
2. To compute baseline cryptographic fingerprints (SHA-256 and MD5) for raw evidence files and extracted attachments to guarantee evidence immutability and detect duplicate submissions.
3. To chronologically reconstruct email relay paths from `Received` headers and isolate observed IPv4 transit artifacts.
4. To implement binary magic-byte inspection for verifying attachment file formats and detecting extension mismatches.
5. To design an explainable, rule-based forensic indicator engine (RULE-01 to RULE-07) and an additive, bounded risk scoring algorithm (0–100 scale).
6. To persist forensic artifacts in a structured NoSQL schema across 6 MongoDB collections with an automated in-memory fallback for portable triage.
7. To generate publication-grade forensic PDF reports using ReportLab.

## 1.6 Scope
- **Included Scope:** Analysis of exported `.eml` and `.msg` email files; header categorization; hop-by-hop routing reversal; regex body extraction; binary magic-byte signature matching; SHA-256/MD5 hashing; deterministic heuristic indicator scoring; MongoDB persistence; ReportLab PDF generation.
- **Excluded Scope (Forensic Boundaries):** MAILTRACE is a software-only investigative aid. It does **not** perform live dynamic malware sandbox detonation, active DNS/WHOIS resolution, physical human identity attribution, or judicial determination of guilt.

## 1.7 Major Features
- **Interactive Forensic Dashboard:** KPI metric cards, severity breakdown charts (Recharts), and recent case activity logs.
- **Full Case Management:** Investigator attribution, reference tracking, and cascading deletion.
- **Drag-and-Drop Ingestion:** Size-bounded (<25MB) evidence upload with instant integrity verification.
- **Categorized Header Explorer:** Sender, Recipient, Routing, Authentication, and Technical header grouping.
- **Hop-by-Hop Visualizer:** Chronological transmission sequence with from-host, by-relay, protocol, and observed IP.
- **File Signature Verifier:** Magic-byte inspection alerting on file extension vs true content mismatches.
- **Automated PDF Export:** Single-click generation of court-ready forensic reports.

## 1.8 Tools and Technologies
- **Backend:** Python 3.11.9, FastAPI 0.110+, Uvicorn 0.28+, Pydantic 2.6+, Python standard library (`email`, `hashlib`, `re`, `mimetypes`).
- **Frontend:** React 18.2, TypeScript 5.2, Vite 5.1 (v5.4.21), Tailwind CSS 3.4, Lucide React, Recharts.
- **Database:** MongoDB Community Server (port 27017), PyMongo 4.6+, MockDatabase in-memory fallback.
- **Reporting:** ReportLab 4.1+.
- **Testing:** Pytest 9.1.1, FastAPI TestClient, HTTPX 0.27+.

## 1.9 Computer Forensics Techniques Implemented
- **Cryptographic Hashing (FIPS 180-4 SHA-256 & RFC 1321 MD5):** Ensures mathematical integrity of digital evidence.
- **MIME Tree Deconstruction:** Extracts nested parts without executing active scripts.
- **Transit Header Reassembly:** Inverts reverse-stacked `Received` headers to trace relay hops chronologically.
- **Binary Magic-Byte Inspection:** Verifies file signatures at offset 0 against international file format specifications.
- **Regular Expression Artifact Extraction:** Isolates IP addresses, URLs, and urgency keywords without network requests.
- **Explainable Heuristic Modeling:** Rules-based evidence evaluation mapping technical artifacts to forensic indicators.

---

# CHAPTER 2 — SYSTEM ARCHITECTURE & DESIGN

## 2.1 System Architecture
MAILTRACE is built on a 4-tier modular architecture ensuring strict separation between the Presentation Layer, Application/API Layer, Forensic Analysis Engine, and Persistence/Reporting Layer. This modularity ensures that the analytical engine remains independent of the database and UI, allowing seamless unit testing and air-gapped deployment.

## 2.2 Application Flow
The application flow progresses linearly:
1. Investigator logs into the React frontend and selects or creates a Case.
2. The investigator uploads an `.eml` file via the drag-and-drop interface.
3. The FastAPI backend validates file format and size constraints.
4. Raw bytes are hashed (SHA-256/MD5) and checked for cross-case duplicates.
5. The pristine byte buffer is archived to disk in `evidence_store/`.
6. The analytical engine parses headers, bodies, routing hops, and attachments.
7. Heuristic rules are evaluated, computing the final risk score and severity.
8. Artifacts are indexed in MongoDB across 6 collections.
9. Full investigation analysis JSON is returned to the UI for interactive inspection.
10. Investigator exports a formal PDF report via ReportLab.

## 2.3 Email Evidence Workflow
Detailed in `docs/FORENSIC_WORKFLOW.md`, the workflow encompasses 12 discrete stages: Ingestion -> Hashing -> MIME Parsing -> Header Classification -> Routing Reversal -> Body Regex -> Attachment Forensics -> Magic Bytes -> Indicator Rules -> Risk Scoring -> Timeline Construction -> Report Compilation.

## 2.4 Forensic Processing Pipeline
The core analytical pipeline coordinates sub-modules deterministically:
```
.EML Bytes -> BytesParser -> Headers / Body / Attachments
                               |        |         |
                  header_analyzer       |  attachment_analyzer (Magic Bytes)
                  routing_analyzer      |         |
                         \        body_analyzer   |
                          \             |        /
                           indicator_engine (01-07)
                                        |
                                   risk_engine (0-100)
                                        |
                                 timeline_builder
```

## 2.5 Module Architecture
The backend is structured into specialized functional packages:
- `app.config`: Centralized Pydantic settings.
- `app.database`: Dual-mode PyMongo and MockDatabase management.
- `app.forensic`: 9 analytical forensic processors.
- `app.routes`: REST API route controllers (`cases`, `evidence`, `dashboard`).
- `app.services`: Business logic (`case_service`, `evidence_service`, `dashboard_service`, `report_service`).
- `app.schemas`: Pydantic validation models ensuring strict data typing.

## 2.6 Database Design
MAILTRACE connects to MongoDB database `mailtrace` on `localhost:27017`. It utilizes a document-oriented structure that accommodates nested email metadata, variable header lists, and dynamic indicator outputs.

## 2.7 Collection Structure
1. `cases`: Primary case container (`case_id` unique index).
2. `evidence`: Metadata, storage paths, and hashes (`evidence_id` unique index, `case_id` index, `sha256` index).
3. `emails`: Parsed envelope and body payloads (`evidence_id` unique index).
4. `attachments`: Payload audits, sizes, hashes, and flags (`evidence_id` index, `sha256` index).
5. `indicators`: Triggered heuristic rules (`evidence_id` index).
6. `investigations`: Investigation summaries, risk scores, and embedded analysis JSON (`case_id` index, `evidence_id` index).

## 2.8 API Design
FastAPI exposes 16 RESTful endpoints documented in `docs/API_INVENTORY.md`, utilizing standard HTTP verbs (`GET`, `POST`, `DELETE`) and returning structured JSON conforming to Pydantic models.

## 2.9 Evidence Integrity & Storage
Raw `.eml` files are stored in `evidence_store/` with immutable filenames prefixed by unique evidence IDs (e.g. `EV-A17706BD_suspicious_email.eml`). The file's SHA-256 hash is computed immediately upon arrival in memory before any disk or database operation, establishing the cryptographic baseline.

## 2.10 Error Handling Architecture
FastAPI's `@app.exception_handler(Exception)` traps unhandled server exceptions, logs full stack traces to the console, and returns sanitized HTTP 500 JSON objects, preventing internal server path disclosure.

---

# CHAPTER 3 — FORENSIC ANALYSIS MODULES

*(Detailed technical specifications for all 9 forensic modules, matching `EMAIL_PARSER.md`, `HEADER_ANALYSIS.md`, `ROUTING_ANALYSIS.md`, `ATTACHMENT_FORENSICS.md`, `MAGIC_BYTE_ANALYSIS.md`, `HASH_ANALYSIS.md`, `INDICATOR_ENGINE.md`, `RISK_ENGINE.md`, `BODY_ANALYSIS.md`, `TIMELINE.md`, and `report_service.py`)*

---

# CHAPTER 4 — PROGRAMMING IMPLEMENTATION

*(Comprehensive code explanations and exact source code line references for Listings 4.1 through 4.17 matching `FINAL_REPORT_INPUT/source_code/`)*

---

# CHAPTER 5 — OUTPUT AND SYSTEM VERIFICATION

*(Exhaustive empirical walkthrough of the running system, authentic screenshots Figures 5.1 through 5.25, primary demonstration case CASE-F58B64, attachment mismatch demonstration CASE-68AA41, reply-to mismatch demonstration CASE-0F798C, and baseline control CASE-4623A4)*

---

# CHAPTER 6 — TESTING AND RESULTS

*(Pytest automated test results, 7 passed in 0.97s, terminal screenshot Figure 6.1, comprehensive 19-category test matrix, and empirical results analysis matching `RESULTS.md` and `TEST_MATRIX.md`)*

---

# CHAPTER 7 — CONCLUSION
The development and empirical validation of MAILTRACE successfully demonstrate that a lightweight, software-only platform can provide rigorous, end-to-end digital email forensic analysis. By coupling deterministic MIME parsing, binary magic-byte inspection, chronological routing reversal, and dual cryptographic hashing with explainable heuristic indicator rules, MAILTRACE eliminates the ambiguity inherent in manual header inspection and black-box security filters. The system fulfills all research objectives and provides a verifiable foundation for academic study and practical cybersecurity triage.

---

# CHAPTER 8 — LIMITATIONS
*(Detailed discussion of header mutability, transit hop spoofing, IP address interpretations, and air-gapped boundaries matching `LIMITATIONS.md`)*

---

# CHAPTER 9 — FUTURE SCOPE
*(Comprehensive roadmap covering threat intelligence feeds, YARA rules, sandbox integration, BERT NLP models, and cryptographic chain-of-custody ledgers matching `FUTURE_SCOPE.md`)*

---

# CHAPTER 10 — REFERENCES
*(Full academic citations matching `REFERENCES.md`)*
