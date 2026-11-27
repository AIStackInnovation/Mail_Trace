# MAILTRACE — REST API Inventory

All API endpoints are hosted by FastAPI under the `/api` prefix on port 8000.

| HTTP Method | Endpoint Path | Controller Function | Purpose | Input / Validation | Response Model | Status Code |
|---|---|---|---|---|---|---|
| `GET` | `/api/health` | `health_check()` | System health & DB detection | None | JSON status object | 200 OK |
| `GET` | `/api/dashboard/stats` | `get_stats()` | Aggregated metrics | None | `DashboardStats` | 200 OK |
| `GET` | `/api/cases` | `list_all_cases()` | List all active cases | None | `List[CaseResponse]` | 200 OK |
| `POST` | `/api/cases` | `create_new_case()` | Create investigation case | `CaseCreate` (JSON) | `CaseResponse` | 201 Created |
| `GET` | `/api/cases/{case_id}` | `get_single_case()` | Retrieve case by ID | `case_id` (Path str) | `CaseResponse` | 200 OK / 404 |
| `DELETE` | `/api/cases/{case_id}` | `remove_case()` | Cascade delete case data | `case_id` (Path str) | Status message | 200 OK / 404 |
| `POST` | `/api/evidence/upload` | `upload_eml_evidence()` | Ingest & analyze .eml | `case_id` (Form), `file` (UploadFile) | `FullInvestigationAnalysis`| 201 Created / 400 |
| `GET` | `/api/evidence/case/{case_id}`| `list_case_evidence()`| List evidence in a case | `case_id` (Path str) | `List[EvidenceMetadata]` | 200 OK |
| `GET` | `/api/evidence/{evidence_id}` | `get_evidence_metadata()` | Get evidence metadata | `evidence_id` (Path str) | `EvidenceMetadata` | 200 OK / 404 |
| `GET` | `/api/evidence/{evidence_id}/analysis`| `get_full_analysis()` | Get complete forensic JSON | `evidence_id` (Path str) | `FullInvestigationAnalysis`| 200 OK / 404 |
| `GET` | `/api/evidence/{evidence_id}/email` | `get_email_details()` | Get parsed email body/envelope| `evidence_id` (Path str) | `EmailForensicDetail` | 200 OK / 404 |
| `GET` | `/api/evidence/{evidence_id}/headers` | `get_header_analysis()`| Get categorized headers | `evidence_id` (Path str) | `List[HeaderDetail]` | 200 OK / 404 |
| `GET` | `/api/evidence/{evidence_id}/attachments`| `get_attachment_analysis()`| Get attachment audit | `evidence_id` (Path str) | `List[AttachmentDetail]` | 200 OK / 404 |
| `GET` | `/api/evidence/{evidence_id}/timeline`| `get_timeline_analysis()`| Get chronological timeline | `evidence_id` (Path str) | `List[TimelineEvent]` | 200 OK / 404 |
| `GET` | `/api/evidence/{evidence_id}/indicators`| `get_indicator_analysis()`| Get triggered heuristic rules| `evidence_id` (Path str) | `List[IndicatorDetail]` | 200 OK / 404 |
| `GET` | `/api/evidence/{evidence_id}/report` | `download_pdf_report()`| Download generated PDF report | `evidence_id` (Path str) | Streaming `application/pdf`| 200 OK / 404 |
