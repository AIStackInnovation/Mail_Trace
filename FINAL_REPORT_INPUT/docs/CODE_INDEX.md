# MAILTRACE — Source Code Listing Index

| Listing # | File Name | Primary Symbol / Function | Line Range | Purpose & Description | Recommended Chapter |
|---|---|---|---|---|---|
| **Listing 4.1** | `backend/app/main.py` | `lifespan(app: FastAPI)` | Lines 16–31 | Application startup, DB connection & shutdown | Chapter 4 (Implementation) |
| **Listing 4.2** | `backend/app/database.py` | `Database.connect()`, `setup_indexes()` | Lines 99–138 | PyMongo connection, index creation & fallback | Chapter 4 (Implementation) |
| **Listing 4.3** | `backend/app/forensic/email_parser.py` | `parse_eml_bytes()` | Lines 15–88 | MIME parsing, body & attachment separation | Chapter 4 (Implementation) |
| **Listing 4.4** | `backend/app/forensic/header_analyzer.py`| `categorize_header()`, `analyze_headers()` | Lines 28–69 | Header categorization & meaning mapping | Chapter 4 (Implementation) |
| **Listing 4.5** | `backend/app/forensic/routing_analyzer.py`| `parse_single_received_header()`, `analyze_routing_path()` | Lines 11–64 | Hop reversal & regex IPv4 extraction | Chapter 4 (Implementation) |
| **Listing 4.6** | `backend/app/forensic/attachment_analyzer.py`| `analyze_attachment_data()` | Lines 47–91 | Attachment hashing, extension audit & mismatch | Chapter 4 (Implementation) |
| **Listing 4.7** | `backend/app/forensic/attachment_analyzer.py`| `MAGIC_SIGNATURES`, `detect_magic_signature()` | Lines 6–46 | Binary magic byte signature detection | Chapter 4 (Implementation) |
| **Listing 4.8** | `backend/app/forensic/hash_analyzer.py` | `calculate_hashes_from_bytes()`, `check_duplicate_evidence()` | Lines 5–35 | SHA-256 / MD5 hashing & duplicate check | Chapter 4 (Implementation) |
| **Listing 4.9** | `backend/app/forensic/indicator_engine.py`| `evaluate_forensic_indicators()` | Lines 3–106 | Heuristic indicator rules (RULE-01 to 07) | Chapter 4 (Implementation) |
| **Listing 4.10**| `backend/app/forensic/risk_engine.py` | `calculate_risk_score()` | Lines 3–37 | Additive bounded risk scoring (0 to 100) | Chapter 4 (Implementation) |
| **Listing 4.11**| `backend/app/forensic/body_analyzer.py` | `extract_domain_from_email_or_url()`, `analyze_body_content()` | Lines 20–82 | Regex URL/domain extraction & urgency words | Chapter 4 (Implementation) |
| **Listing 4.12**| `backend/app/forensic/timeline_builder.py`| `build_investigation_timeline()` | Lines 14–86 | Sequential chronological timeline builder | Chapter 4 (Implementation) |
| **Listing 4.13**| `backend/app/routes/evidence_routes.py` | `upload_eml_evidence()` | Lines 22–61 | Multipart upload API & pipeline execution | Chapter 4 (Implementation) |
| **Listing 4.14**| `backend/app/services/case_service.py` | `create_case()`, `delete_case()` | Lines 6–65 | Case CRUD operations & cascading deletion | Chapter 4 (Implementation) |
| **Listing 4.15**| `backend/app/services/evidence_service.py`| `process_evidence_upload()` | Lines 11–95 | Evidence archival & multi-collection insert | Chapter 4 (Implementation) |
| **Listing 4.16**| `backend/app/services/report_service.py` | `generate_pdf_report()` | Lines 14–108 | ReportLab PDF compilation & styling | Chapter 4 (Implementation) |
| **Listing 4.17**| `backend/app/main.py` | `global_exception_handler()` | Lines 42–55 | Global exception trapping & sanitization | Chapter 4 (Implementation) |
