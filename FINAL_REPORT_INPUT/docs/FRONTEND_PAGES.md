# MAILTRACE — Frontend Page Inventory & Navigation

The MAILTRACE user interface is implemented as a high-performance single page application (SPA) using React 18, Vite 5, TypeScript, and Tailwind CSS. The interface adopts a dark cybersecurity theme with cyber-cyan and slate color tokens.

---

## Page Inventory Summary

| Page Component | Client Route | Purpose | Key UI Components | API Calls |
|---|---|---|---|---|
| **DashboardPage** | `/` | System-wide triage metrics & summary | KPI counters, Recharts risk distribution bar/pie, recent investigation table | `GET /api/dashboard/stats` |
| **CasesListPage** | `/cases` | Case registry & management | Search bar, Case cards with risk score badges, Delete buttons | `GET /api/cases`, `DELETE /api/cases/{id}` |
| **CreateCasePage** | `/cases/create` | Formal case creation form | Form inputs (Case Name, Description, Investigator, Ref Number), Submit button | `POST /api/cases` |
| **EvidenceUploadPage**| `/upload` | Drag-and-drop .eml file ingestion | File dropzone, Case selector dropdown, File size warning, Analyze button | `GET /api/cases`, `POST /api/evidence/upload` |
| **CaseDetailPage** | `/cases/:caseId` | In-depth 9-tab forensic workspace | Evidence selector, 9 tab switches, Severity gauge, PDF export button | `GET /api/cases/{id}`, `GET /api/evidence/case/{id}`, `GET /api/evidence/{id}/analysis` |
| **TimelinePage** | `/timeline` | Global multi-event timeline view | Chronological vertical event stepper with icons and source badges | `GET /api/dashboard/stats`, `GET /api/cases` |
| **ReportsPage** | `/reports` | Forensic PDF archive center | Case report listing, quick download buttons, report metadata | `GET /api/cases`, `GET /api/evidence/case/{id}` |
| **AboutPage** | `/about` | Technical documentation & standards | Technology stack cards, RFC citations, forensic methodology overview | Static / `GET /api/health` |

---

## CaseDetailPage 9-Tab Workspace Structure
The central investigative experience resides within `CaseDetailPage.tsx`:
1. **Overview Tab:** Executive investigation summary, risk score gauge (0-100), severity badge, and quick stats.
2. **Evidence Integrity Tab:** Cryptographic SHA-256 and MD5 hashes, file size, upload timestamp, and duplicate check status.
3. **Email Content Tab:** Decomposed envelope metadata, formatted plaintext body, sanitized HTML body, extracted URLs with snippets, and identified urgency keywords.
4. **Headers Tab:** Interactive table of all extracted RFC headers with category filters (Sender, Recipient, Routing, Authentication, Technical).
5. **Attachments Tab:** Table of embedded payloads with size, declared MIME, magic byte detected type, extension mismatch alerts, and SHA-256 hashes.
6. **Routing & Hops Tab:** Visual hop chain depicting the reconstructed mail relay path from Hop 1 to destination, displaying hostnames, protocols, and observed IPs.
7. **Timeline Tab:** Chronological event sequence linking composition date, transit hops, ingestion, and analysis completion.
8. **Indicators Tab:** List of all triggered rule heuristics (RULE-01 to RULE-07) with point contributions and technical supporting evidence.
9. **Forensic PDF Tab:** In-browser PDF generation trigger and direct download link.
