# MAILTRACE — Screenshot & Figure Index

| Figure # | Screenshot Filename | Screen / View Description | Associated Module / Component | Recommended Chapter in Final Report |
|---|---|---|---|---|
| **Figure 5.1** | `01_dashboard.png` | Main Forensic Dashboard with KPIs, Severity Distribution & Recent Triage | `DashboardPage.tsx`, `dashboard_service.py` | Chapter 5 (Output & Verification) |
| **Figure 5.2** | `02_cases_list.png` | Forensic Cases Registry showing Case IDs, Investigators, Risk Badges | `CasesListPage.tsx`, `case_service.py` | Chapter 5 (Output & Verification) |
| **Figure 5.3** | `03_create_case.png` | Case Creation Interface with Reference Numbers & Investigator Attribution | `CreateCasePage.tsx`, `case_routes.py` | Chapter 5 (Output & Verification) |
| **Figure 5.4** | `04_upload_interface.png` | Evidence Ingestion Dropzone for .EML Files with Validation Bounds | `EvidenceUploadPage.tsx`, `evidence_routes.py` | Chapter 5 (Output & Verification) |
| **Figure 5.5** | `05_email_parsing.png` | Email Message View displaying Extracted Envelope & Decomposed Body | `CaseDetailPage.tsx` (Email Tab), `email_parser.py` | Chapter 5 (Output & Verification) |
| **Figure 5.6** | `06_header_analysis.png` | Categorized Header Analysis Table with Meanings & Forensic Annotations | `CaseDetailPage.tsx` (Headers Tab), `header_analyzer.py`| Chapter 5 (Output & Verification) |
| **Figure 5.7** | `07_routing_analysis.png` | Reconstructed Hop-by-Hop Transmission Chain with Hostnames & Protocols | `CaseDetailPage.tsx` (Routing Tab), `routing_analyzer.py`| Chapter 5 (Output & Verification) |
| **Figure 5.8** | `08_received_headers.png` | Header Table Filtered specifically to Received Transit Headers | `CaseDetailPage.tsx` (Headers Tab Filter) | Chapter 5 (Output & Verification) |
| **Figure 5.9** | `09_ip_analysis.png` | Observed IPv4 Addresses Isolated from Received Transit Brackets | `CaseDetailPage.tsx` (Routing Tab), `routing_analyzer.py`| Chapter 5 (Output & Verification) |
| **Figure 5.10** | `10_body_analysis.png` | Extracted Hyperlinks, Contextual Snippets & Urgency Keywords | `CaseDetailPage.tsx` (Email Tab), `body_analyzer.py` | Chapter 5 (Output & Verification) |
| **Figure 5.11** | `11_attachment_analysis.png`| Attachment Audit Table displaying Filename, Size, Hashes & Flag | `CaseDetailPage.tsx` (Attachments Tab), `attachment_analyzer.py` | Chapter 5 (Output & Verification) |
| **Figure 5.12** | `12_magic_byte_analysis.png`| Magic-Byte Mismatch Alert (Signed_Agreement.pdf detected as ZIP/VBS) | `CaseDetailPage.tsx` (Attachments Tab), `attachment_analyzer.py` | Chapter 5 (Output & Verification) |
| **Figure 5.13** | `13_sha256_md5.png` | Cryptographic Hashes (SHA-256 / MD5) & Duplicate Evidence Verification | `CaseDetailPage.tsx` (Evidence Tab), `hash_analyzer.py` | Chapter 5 (Output & Verification) |
| **Figure 5.14** | `14_indicator_results.png` | Rule-Based Heuristic Indicator Results with Severity & Evidence Support | `CaseDetailPage.tsx` (Indicators Tab), `indicator_engine.py` | Chapter 5 (Output & Verification) |
| **Figure 5.15** | `15_risk_score.png` | Risk Score Gauge (100/100 Critical) and Factor Score Contributions | `CaseDetailPage.tsx` (Overview Tab), `risk_engine.py` | Chapter 5 (Output & Verification) |
| **Figure 5.16** | `16_timeline.png` | Chronological Timeline Stepper from Origination to Analysis | `CaseDetailPage.tsx` (Timeline Tab), `timeline_builder.py` | Chapter 5 (Output & Verification) |
| **Figure 5.17** | `17_case_detail.png` | Complete Case Investigation Workspace Overview | `CaseDetailPage.tsx` (Overview Tab) | Chapter 5 (Output & Verification) |
| **Figure 5.18** | `18_report_generation.png`| Forensic PDF Report Generation and Download Controls | `CaseDetailPage.tsx` (Report Tab), `report_service.py` | Chapter 5 (Output & Verification) |
| **Figure 5.19** | `19_generated_pdf.png` | Rendered Court-Ready Forensic PDF Report Document | `report_service.py`, ReportLab Output | Chapter 5 (Output & Verification) |
| **Figure 5.20** | `20_error_handling.png` | Client-Side and Server-Side Validation and Error Trapping | `EvidenceUploadPage.tsx`, `main.py` | Chapter 5 (Output & Verification) |
| **Figure 5.21** | `21_global_timeline.png` | Global System Timeline aggregating Cross-Case Events | `TimelinePage.tsx` | Chapter 5 (Output & Verification) |
| **Figure 5.22** | `22_reports_center.png` | Dedicated Reports Archive Center | `ReportsPage.tsx` | Chapter 5 (Output & Verification) |
| **Figure 5.23** | `23_about_page.png` | System Specifications, Standards, and Academic Information | `AboutPage.tsx` | Chapter 1 & 5 |
| **Figure 5.24** | `24_sample_replyto_mismatch.png` | Analysis View for Reply-To Mismatch Sample (CASE-0F798C) | `CaseDetailPage.tsx` (Overview Tab) | Chapter 5 & 6 |
| **Figure 5.25** | `25_sample_normal_baseline.png` | Analysis View for Clean Normal Control Email (CASE-4623A4) | `CaseDetailPage.tsx` (Overview Tab) | Chapter 5 & 6 |
| **Figure 6.1** | `26_terminal_test_results.png` | Authentic Terminal Execution of Pytest Suite (7 Passed 100%) | `test_forensics.py`, Pytest Output | Chapter 6 (Testing & Results) |
