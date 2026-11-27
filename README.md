# MAILTRACE: Digital Email Forensics & Investigation System

**MailTrace** is a production-grade, software-only digital email forensics and investigation platform built specifically for academic research, MSc Computer Forensics dissertations, and cybersecurity demonstrations.

---

## 1. Project Overview & Problem Statement

Modern cyber incidents (e.g., Business Email Compromise, spear phishing, unauthorized payroll re-routing, and credential harvesting) frequently originate from manipulated or spoofed email communications. Investigators require rigorous, forensically sound, and deterministic tools to parse exported `.eml` files, extract technical headers, calculate cryptographic hashes, inspect attachment magic byte signatures, reconstruct mail transfer routing timelines, and generate audit-ready investigation reports.

MailTrace fulfills these requirements without relying on third-party cloud APIs, paid services, or opaque AI models.

---

## 2. Key Features

- **Evidence Ingestion & Cryptographic Integrity:** Ingests RFC 822 `.eml` files, preserving original evidence immutability by computing SHA-256 and MD5 hashes upon ingestion with automated duplicate evidence detection.
- **RFC 822 Technical Header Analysis:** Automatically categorizes headers (Sender, Recipient, Routing, Authentication, and Technical) and provides educational explanations for each header.
- **Hop-by-Hop Email Routing Reconstruction:** Parses stacked `Received` headers to identify originating MTAs, relay servers, observed client IPs, and transit protocols.
- **Attachment Magic Byte Signature Inspection:** Reads initial byte signatures (`%PDF`, `\x89PNG`, `PK\x03\x04`, `MZ`, etc.) to detect file extension vs content mismatches (e.g. executable or ZIP archives disguised as `.pdf` or `.docx`).
- **Rule-Based Forensic Indicator Engine:** Evaluates transparent heuristics:
  - `RULE-01`: Reply-To address differs from From address.
  - `RULE-02`: Sender domain differs from Reply-To domain.
  - `RULE-03`: Executable or script attachment extension (`.exe`, `.scr`, `.bat`, `.ps1`, `.vbs`, `.js`).
  - `RULE-04`: Attachment extension vs magic byte content mismatch.
  - `RULE-05`: Missing or incomplete authentication headers (`SPF`, `DKIM`, `DMARC`).
  - `RULE-06`: Elevated relay transit hop count (> 4 MTAs).
  - `RULE-07`: Urgency and social-engineering keywords in subject/body.
- **Transparent Additive Risk Scoring:** Calculates risk scores (0–100) across Low, Moderate, High, and Critical tiers with itemized point breakdowns.
- **Chronological Timeline Generation:** Sequenced timeline mapping email origination, intermediary relay hops, evidence upload, and analysis timestamps.
- **Academic PDF Report Generation:** Produces publication-grade PDF investigation reports via ReportLab.
- **Local MongoDB Persistence with Zero-Config Fallback:** Uses PyMongo with indexing, featuring an automated in-memory store fallback for offline presentations without pre-installed databases.

---

## 3. Technology Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, React Router v6, Lucide Icons, Recharts.
- **Backend:** Python 3.11+, FastAPI, Pydantic v2, Python `email.policy.default`, `hashlib`, `mimetypes`, `re`.
- **Database:** MongoDB / PyMongo (with in-memory fallback).
- **Report Generation:** ReportLab.
- **Testing:** Pytest, FastAPI TestClient (`httpx`).

---

## 4. System Architecture

```
MAILTRACE/
├── backend/
│   ├── app/
│   │   ├── main.py               # FastAPI entrypoint, lifespan, CORS, routers
│   │   ├── config.py             # Settings, storage paths, upload limits
│   │   ├── database.py           # MongoDB & MockDatabase fallback engine
│   │   ├── forensic/             # Forensic engine modules:
│   │   │   ├── email_parser.py
│   │   │   ├── header_analyzer.py
│   │   │   ├── routing_analyzer.py
│   │   │   ├── attachment_analyzer.py
│   │   │   ├── hash_analyzer.py
│   │   │   ├── indicator_engine.py
│   │   │   ├── risk_engine.py
│   │   │   ├── body_analyzer.py
│   │   │   └── timeline_builder.py
│   │   ├── routes/               # Clean API routes (cases, evidence, dashboard)
│   │   ├── services/             # CaseService, EvidenceService, ReportService
│   │   ├── schemas/              # Pydantic schemas
│   │   └── tests/                # Automated pytest suite
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/           # HashBadge, SeverityBadge, StatCard, Sidebar, TopNav
│   │   ├── pages/                # Dashboard, CasesList, CreateCase, CaseDetail, Upload, Timeline, Reports, About
│   │   ├── layouts/              # MainLayout
│   │   ├── services/             # API client
│   │   └── types/                # TypeScript forensic contracts
│   ├── package.json
│   ├── vite.config.ts
│   └── tailwind.config.js
│
├── sample_evidence/              # Synthetic test evidence (.eml files)
│   ├── normal_email.eml
│   ├── suspicious_email.eml
│   ├── attachment_mismatch.eml
│   └── replyto_mismatch.eml
├── reports/                      # Generated PDF storage directory
└── README.md
```

---

## 5. Installation & Setup

### Prerequisites
- Python 3.10+
- Node.js 18+ and npm
- (Optional) MongoDB instance running on `localhost:27017` (MailTrace includes an automatic in-memory fallback if MongoDB is not active).

### Step 1: Clone and Configure Backend
```bash
cd backend
python -m pip install -r requirements.txt
```

Create `.env` (optional, defaults provided):
```bash
cp .env.example .env
```

### Step 2: Configure Frontend
```bash
cd ../frontend
npm install
```

---

## 6. Running the Application

### Option A: Run Both Backend & Frontend with a Single Command (Recommended)

In your root directory (`d:\MAILTRACE`):
```bash
python run.py
```
*(Or double-click `run.bat` on Windows)*

This concurrently starts:
- **Frontend UI:** `http://localhost:5173`
- **Backend API & Swagger Docs:** `http://127.0.0.1:8000/docs`

---

### Option B: Run Services Separately

**1. Start Backend API Server:**
```bash
python -m uvicorn app.main:app --app-dir backend --host 127.0.0.1 --port 8000 --reload
```

**2. Start Frontend Server:**
```bash
cd frontend
npm run dev
```

---

## 7. Forensic Methodology & Testing

### Running Automated Test Suite
From the root directory:
```bash
python -m pytest
```

### Sample Evidence Included
Located in `sample_evidence/`:
1. `normal_email.eml`: Standard benign email with valid SPF/DKIM and clean attachment.
2. `suspicious_email.eml`: Spoofed urgency email with Reply-To mismatch, multi-hop proxy routing, and executable attachment (`.exe`).
3. `attachment_mismatch.eml`: File named `Signed_Agreement.pdf` whose magic bytes reveal it is actually a ZIP archive containing a VBS script.
4. `replyto_mismatch.eml`: Helpdesk notification redirecting customer replies to an external domain.

---

## 8. Forensic Limitations & Academic Disclaimer

1. **Evidence Scope:** MailTrace analyzes digital artifacts present within the supplied email evidence file. It does not prove the physical identity of the sender.
2. **Header Mutability:** Email headers can be incomplete, forged, altered by open relays, or modified by upstream forwarding agents.
3. **Observed IPs:** IP addresses recorded in `Received` headers represent technical transit hops and do not identify a person's exact physical location.
4. **Heuristic Risk Scores:** Risk scores are diagnostic investigative aids and do not constitute definitive legal verdicts.
