import json
from pathlib import Path

DOCS_DIR = Path("FINAL_REPORT_INPUT/docs")
DOCS_DIR.mkdir(parents=True, exist_ok=True)
TESTS_DIR = Path("FINAL_REPORT_INPUT/tests")
TESTS_DIR.mkdir(parents=True, exist_ok=True)

# 1. TECHNOLOGY_INVENTORY.md
tech_inv = """# MAILTRACE — Technology Inventory

This inventory documents all verified software packages, frameworks, libraries, and runtime dependencies utilized in the MAILTRACE digital email forensics system. Every entry is verified against `backend/requirements.txt`, `frontend/package.json`, environment configurations, and source imports.

---

## 1. Frontend Technologies

| Technology | Actual Version | Purpose in MAILTRACE | Where Used | Evidence Source |
|---|---|---|---|---|
| **React** | `^18.2.0` | Core declarative UI library for component-based rendering | Single-page application UI | `frontend/package.json:12` |
| **React DOM** | `^18.2.0` | DOM rendering and reconciliation engine | Mounts application at root | `frontend/package.json:13`, `src/main.tsx` |
| **TypeScript** | `^5.2.2` | Static typing, interface enforcement, and forensic schemas | Entire frontend codebase | `frontend/package.json:27`, `tsconfig.json` |
| **Vite** | `^5.1.6` (running `v5.4.21`) | Next-generation frontend build tool and dev server with proxy | Local dev server on 5173, `/api` proxy | `frontend/package.json:28`, `vite.config.ts` |
| **Tailwind CSS** | `^3.4.1` | Utility-first styling for dark forensic theme | Responsive layout, badges, color tokens | `frontend/package.json:26`, `tailwind.config.js` |
| **React Router DOM** | `^6.22.3` | Client-side routing, query parameters, and tab switching | Route declarations and navigation | `frontend/package.json:14`, `src/App.tsx` |
| **Lucide React** | `^0.359.0` | High-fidelity icon library for forensic triage badges | Icons for headers, hops, severity, hashes | `frontend/package.json:15`, `src/pages/*.tsx` |
| **Recharts** | `^2.12.3` | Composable charting library for forensic dashboards | Risk distribution and domain statistics | `frontend/package.json:16`, `src/pages/DashboardPage.tsx` |
| **clsx & tailwind-merge**| `^2.1.0` / `^2.2.2` | Conditional class name joining and conflict resolution | UI component styling utilities | `frontend/package.json:17-18`, `src/utils/` |
| **PostCSS & Autoprefixer**| `^8.4.38` / `^10.4.19` | CSS transformation and vendor prefixing | Styling build pipeline | `frontend/package.json:24-25`, `postcss.config.js` |

---

## 2. Backend Technologies

| Technology | Actual Version | Purpose in MAILTRACE | Where Used | Evidence Source |
|---|---|---|---|---|
| **Python** | `3.11.9` | Core runtime programming language | Entire backend execution | System runtime, `python --version` |
| **FastAPI** | `>=0.110.0` | Modern, high-performance ASGI web framework | REST API routes, lifespan hooks | `backend/requirements.txt:1`, `app/main.py` |
| **Uvicorn (standard)** | `>=0.28.0` | ASGI web server for production and dev hosting | Hosts backend on `127.0.0.1:8000` | `backend/requirements.txt:2`, `run.py` |
| **Pydantic** | `>=2.6.0` | Data validation and settings management using type hints | Schema definitions and API models | `backend/requirements.txt:3`, `app/schemas/forensic_schemas.py` |
| **Pydantic Settings** | `>=2.2.0` | Environment variable parsing and configuration | Application settings and paths | `backend/requirements.txt:4`, `app/config.py` |
| **Python email package** | Built-in (Standard Library) | RFC 822 / RFC 5322 MIME message parsing | Extracting envelope, headers, and body | `app/forensic/email_parser.py:1-3` |
| **hashlib** | Built-in (Standard Library) | Cryptographic digest calculation (SHA-256 and MD5) | Evidence integrity and payload hashing | `app/forensic/hash_analyzer.py:1` |
| **mimetypes** | Built-in (Standard Library) | Mapping MIME types to known file extensions | Attachment extension verification | `app/forensic/attachment_analyzer.py:2` |
| **re (Regular Expressions)**| Built-in (Standard Library) | Parsing Received headers, URLs, emails, and IPs | Routing hops and body content analysis | `app/forensic/routing_analyzer.py:1`, `body_analyzer.py:1` |
| **uuid & datetime** | Built-in (Standard Library) | Generating Case/Evidence/Event IDs & timestamps | Identifiers (EV-XXXXXXXX, CASE-XXXXXX) | `app/services/case_service.py`, `evidence_service.py` |
| **python-multipart** | `>=0.0.9` | Parsing multipart form data for file uploads | `/api/evidence/upload` endpoint | `backend/requirements.txt:6`, `app/routes/evidence_routes.py` |

---

## 3. Database Technologies

| Technology | Actual Version | Purpose in MAILTRACE | Where Used | Evidence Source |
|---|---|---|---|---|
| **MongoDB** | `MongoDB Server (Community)` | NoSQL document database for forensic artifact storage | `mailtrace` database on port 27017 | Windows Service, `app/database.py:3` |
| **PyMongo** | `>=4.6.0` | Official Python driver for MongoDB interaction | Connection pooling, queries, indexing | `backend/requirements.txt:5`, `app/database.py:3` |
| **MockDatabase (Fallback)**| Custom Built-in Class | High-fidelity in-memory collection and query fallback | Zero-config offline/field execution | `app/database.py:9-97` |

---

## 4. Reporting Technologies

| Technology | Actual Version | Purpose in MAILTRACE | Where Used | Evidence Source |
|---|---|---|---|---|
| **ReportLab** | `>=4.1.0` | Programmatic PDF generation engine | Generates court-ready forensic reports | `backend/requirements.txt:7`, `app/services/report_service.py` |

---

## 5. Automated Testing Technologies

| Technology | Actual Version | Purpose in MAILTRACE | Where Used | Evidence Source |
|---|---|---|---|---|
| **Pytest** | `pytest-9.1.1` (`>=8.0.0`) | Unit and integration test runner | Running forensic test suite | `backend/requirements.txt:8`, `pytest.ini` |
| **FastAPI TestClient** | Provided via Starlette/FastAPI | Simulates HTTP requests against API endpoints | Automated route and pipeline tests | `app/tests/test_forensics.py:3` |
| **HTTPX** | `0.27.0+` (`>=0.27.0`) | Next-generation async/sync HTTP client | API integration tests and batch script | `backend/requirements.txt:9`, `app/tests/test_forensics.py` |
| **pytest-asyncio** | `>=0.23.0` | Async testing extension for pytest | Async endpoint evaluation | `backend/requirements.txt:10`, `pytest.ini` |
| **Playwright** | `1.63.0` | Browser automation engine | Authentic system UI screenshots | `capture_screenshots.py`, `package execution` |

---

## Technology Verification Sign-Off
All technologies listed above have been inspected directly from code, dependencies, and active processes. No unlisted or speculative technologies are used.
"""

(DOCS_DIR / "TECHNOLOGY_INVENTORY.md").write_text(tech_inv, encoding="utf-8")
print("Wrote TECHNOLOGY_INVENTORY.md")

# 2. PROJECT_STRUCTURE.md
proj_struct = """# MAILTRACE — Actual Project Structure

This document records the exact, verified file structure of the MAILTRACE repository, describing the role, dependencies, database interactions, and forensic significance of all important files.

```
d:/MAILTRACE/
├── .gitignore                          # Git ignore rules for virtualenvs, caches, artifacts
├── .pytest_cache/                       # Pytest execution cache
├── README.md                           # System overview and operational manual
├── pytest.ini                          # Pytest configuration specifying test paths
├── run.bat                             # Windows batch script launcher
├── run.py                              # Unified Python subprocess runner for backend & frontend
├── evidence_store/                     # Pristine raw evidence disk archive
│   └── (ingested .eml files prefixed by evidence_id)
├── reports/                            # Generated forensic PDF report store
│   └── (MailTrace_Report_EV-XXXXXXXX.pdf files)
├── sample_evidence/                    # Controlled synthetic forensic test corpus
│   ├── normal_email.eml                # Routine corporate email baseline (SPF/DKIM pass, clean PDF)
│   ├── suspicious_email.eml            # Urgent wire fraud email with binary payload (.exe)
│   ├── attachment_mismatch.eml         # Spoofed contract PDF with embedded ZIP/VBS payload
│   └── replyto_mismatch.eml            # Helpdesk impersonation with cross-domain reply redirection
├── backend/                            # FastAPI backend application
│   ├── .env.example                    # Environment template (MONGODB_URI, DATABASE_NAME, etc.)
│   ├── requirements.txt                # Python package dependency manifest
│   └── app/                            # Backend source code package
│       ├── __init__.py                 # Package marker
│       ├── config.py                   # Pydantic BaseSettings configuration
│       ├── database.py                 # PyMongo connection manager & MockDatabase fallback
│       ├── main.py                     # FastAPI application factory, lifespan, CORS, error handling
│       ├── forensic/                   # Core forensic analytical engine
│       │   ├── __init__.py
│       │   ├── email_parser.py         # RFC 822 / MIME parser & pipeline coordinator
│       │   ├── header_analyzer.py      # Header categorization, meaning, anomaly check
│       │   ├── routing_analyzer.py     # Received header parser & hop reassembly
│       │   ├── attachment_analyzer.py  # Extension check, magic bytes, mismatch detection
│       │   ├── hash_analyzer.py        # SHA-256 / MD5 hashing & duplicate detection
│       │   ├── body_analyzer.py        # Regex URL/domain/email extraction & urgency keywords
│       │   ├── indicator_engine.py     # Rule-based heuristic indicators (RULE-01 to RULE-07)
│       │   ├── risk_engine.py          # Additive bounded risk scoring (0 to 100)
│       │   └── timeline_builder.py     # Sequential event chain construction
│       ├── routes/                     # REST API route controllers
│       │   ├── __init__.py
│       │   ├── case_routes.py          # CRUD endpoints for forensic cases
│       │   ├── evidence_routes.py      # Upload, metadata, analysis, and report endpoints
│       │   └── dashboard_routes.py     # Aggregated forensic statistics endpoint
│       ├── services/                   # Business logic and persistence coordination
│       │   ├── __init__.py
│       │   ├── case_service.py         # Case creation, listing, retrieval, cascade deletion
│       │   ├── evidence_service.py     # Evidence hashing, file storage, DB indexing
│       │   ├── dashboard_service.py    # Metric aggregation across collections
│       │   └── report_service.py       # ReportLab PDF report generation engine
│       ├── schemas/                    # Pydantic validation schemas
│       │   ├── __init__.py
│       │   └── forensic_schemas.py     # Schemas for cases, evidence, hops, indicators, risk
│       ├── models/                     # Reserved for future ORM/ODM models
│       ├── utils/                      # Common helper utilities
│       └── tests/                      # Automated test suite
│           ├── __init__.py
│           └── test_forensics.py       # 7 automated forensic integration tests
└── frontend/                           # React + TypeScript + Vite SPA
    ├── index.html                      # HTML5 root document
    ├── package.json                    # Node.js dependencies and script definitions
    ├── package-lock.json               # Locked dependency tree
    ├── tsconfig.json                   # TypeScript compiler configuration
    ├── vite.config.ts                  # Vite build settings & backend API reverse proxy
    ├── tailwind.config.js              # Tailwind CSS utility configuration
    ├── postcss.config.js               # PostCSS plugin settings
    └── src/                            # Frontend application source
        ├── main.tsx                    # React application entry point
        ├── App.tsx                     # BrowserRouter layout & route switch
        ├── index.css                   # Global styles & Tailwind directives
        ├── layouts/                    # Application shell layouts
        │   └── MainLayout.tsx          # Forensic sidebar, topbar, and outlet wrapper
        ├── pages/                      # Page components
        │   ├── DashboardPage.tsx       # System KPIs, severity charts, recent triage
        │   ├── CasesListPage.tsx       # Searchable cases register with risk badges
        │   ├── CreateCasePage.tsx      # Formal case creation form
        │   ├── CaseDetailPage.tsx      # 9 forensic tabs for in-depth artifact examination
        │   ├── EvidenceUploadPage.tsx  # .EML drag-and-drop file ingestion interface
        │   ├── TimelinePage.tsx        # Global chronological forensic events view
        │   ├── ReportsPage.tsx         # Generated PDF reports management center
        │   └── AboutPage.tsx           # Forensic methodology, standards, and stack
        ├── services/                   # API integration services
        │   └── api.ts                  # Fetch API wrapper for backend REST endpoints
        ├── types/                      # TypeScript definitions
        │   └── forensic.ts             # Strong types matching Pydantic schemas
        └── utils/                      # Styling and formatting helper functions
```

---

## Important File Analysis

### 1. `backend/app/main.py`
- **Purpose:** Central application factory and ASGI entrypoint.
- **Main Functions / Classes:** `lifespan(app: FastAPI)`, `global_exception_handler()`, `health_check()`.
- **Dependencies:** FastAPI, CORSMiddleware, Settings, Database.
- **Database Interaction:** Calls `db_instance.connect()` on startup and `db_instance.close()` on shutdown.
- **Forensic Significance:** Guarantees database readiness before ingestion; prevents internal stack leaks via sanitized error responses.

### 2. `backend/app/database.py`
- **Purpose:** Manages MongoDB connection, automated index setup, and in-memory MockDatabase fallback.
- **Main Functions / Classes:** `Database`, `MockDatabase`, `MockCollection`, `get_db()`.
- **Dependencies:** PyMongo (`MongoClient`, `ConnectionFailure`, `ServerSelectionTimeoutError`).
- **Database Interaction:** Directly connects to MongoDB server on port 27017, selects `mailtrace` database, and creates indexes.
- **Forensic Significance:** Provides field-triage resiliency when MongoDB is unavailable, and ensures indexes on `evidence_id`, `case_id`, and `sha256`.

### 3. `backend/app/forensic/email_parser.py`
- **Purpose:** Core forensic ingestion and parsing coordinator.
- **Main Functions / Classes:** `parse_eml_bytes()`.
- **Dependencies:** Standard library `email.parser.BytesParser`, policy.default, all analytical forensic sub-modules.
- **Database Interaction:** Output dictionary is consumed by `evidence_service.py` to populate `emails`, `attachments`, `indicators`, and `investigations`.
- **Forensic Significance:** Safely dissects MIME structures, ensuring air-gapped forensic extraction without executing active content.

### 4. `backend/app/forensic/attachment_analyzer.py`
- **Purpose:** Attachment extraction, hash calculation, and true file format detection.
- **Main Functions / Classes:** `detect_magic_signature()`, `analyze_attachment_data()`.
- **Dependencies:** `mimetypes`, `os`, `hash_analyzer`.
- **Database Interaction:** Populates `attachments` collection in MongoDB.
- **Forensic Significance:** Identifies executable payloads masquerading as innocuous document extensions via magic byte verification.

### 5. `backend/app/forensic/indicator_engine.py`
- **Purpose:** Rule-based forensic anomaly engine.
- **Main Functions / Classes:** `evaluate_forensic_indicators()`.
- **Dependencies:** Pure Python logical evaluation.
- **Database Interaction:** Populates `indicators` collection in MongoDB.
- **Forensic Significance:** Implements explainable heuristics (RULE-01 to RULE-07) providing concrete technical evidence support.

### 6. `backend/app/services/report_service.py`
- **Purpose:** Generates court-ready, publication-grade forensic PDF reports.
- **Main Functions / Classes:** `generate_pdf_report()`.
- **Dependencies:** ReportLab (`SimpleDocTemplate`, `Paragraph`, `Table`, `TableStyle`, `colors`).
- **Database Interaction:** Reads data from `investigations` and `cases` collections.
- **Forensic Significance:** Produces immutable documentation containing evidence hashes, hop sequences, and investigator attributions.
"""

(DOCS_DIR / "PROJECT_STRUCTURE.md").write_text(proj_struct, encoding="utf-8")
print("Wrote PROJECT_STRUCTURE.md")
