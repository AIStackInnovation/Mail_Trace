# MAILTRACE — Complete Email Forensic Workflow

This document details the step-by-step technical forensic pipeline executed by MAILTRACE from raw evidence acquisition to report generation.

```
RAW .EML EVIDENCE FILE
       |
       v
[Stage 1: Evidence Ingestion & Validation]
  - Check file extension (.eml, .msg, .txt)
  - Verify size constraint (<= 25 MB)
       |
       v
[Stage 2: Cryptographic Hashing & Baseline Integrity]
  - Calculate SHA-256 (64 hex characters)
  - Calculate MD5 (32 hex characters)
  - Query cross-case duplicate hash occurrences
  - Write pristine copy to evidence_store/
       |
       v
[Stage 3: RFC 822 / MIME Decomposition]
  - BytesParser(policy=policy.default)
  - Extract envelope: From, To, Cc, Bcc, Reply-To, Subject, Date, Message-ID
  - Separate multipart tree into text/plain, text/html, and attachments
       |
       v
[Stage 4: Header Extraction & Forensic Annotation]
  - Categorize into Sender, Recipient, Routing, Authentication, Technical
  - Map forensic explanations to RFC headers
  - Check for suspicious X-Mailer flags
       |
       v
[Stage 5: Routing Hop Chronological Reassembly]
  - Reverse MIME Received header stack (Hop 1 = Originating MTA)
  - Regex parse from_host, by_host, protocol, and timestamps
  - Isolate IPv4 address from transit brackets
       |
       v
[Stage 6: Body & Social Engineering Analysis]
  - Regex extraction of embedded URLs, base domains, and emails
  - Contextual extraction (+/- 30 chars around URLs)
  - Keyword matching against 17 financial urgency terms
       |
       v
[Stage 7: Attachment Forensics & Magic-Byte Audit]
  - Extract filename, extension, and declared MIME type
  - Compute attachment SHA-256 and MD5
  - Inspect leading binary magic bytes (%PDF, PK, MZ, etc.)
  - Detect Extension vs Magic Byte mismatches
  - Flag executable extensions (.exe, .scr, .vbs, .bat, etc.)
       |
       v
[Stage 8: Heuristic Forensic Indicator Evaluation]
  - Test RULE-01: Reply-To Address Mismatch (20 pts)
  - Test RULE-02: Cross-Domain Reply Routing (20 pts)
  - Test RULE-03: Potentially Dangerous Attachment (25 pts)
  - Test RULE-04: Extension vs Content Mismatch (25 pts)
  - Test RULE-05: Authentication Metadata Absent (10 pts)
  - Test RULE-06: Elevated Relay Hop Count >= 5 (10 pts)
  - Test RULE-07: Urgency / Social-Engineering Trigger (15 pts)
       |
       v
[Stage 9: Additive Bounded Risk Scoring]
  - Sum triggered points: Score = min(100, sum(points))
  - Categorize severity: Low (0-20), Moderate (21-50), High (51-75), Critical (76-100)
  - Assemble transparent score factor breakdown
       |
       v
[Stage 10: Chronological Timeline Construction]
  - Normalize dates into ISO format
  - Order: Email Origination -> Hop 1..N -> Ingestion -> Analysis
       |
       v
[Stage 11: MongoDB Multi-Collection Persistence]
  - Insert into: cases, evidence, emails, attachments, indicators, investigations
       |
       v
[Stage 12: Publication-Grade PDF Report Generation]
  - ReportLab document template compilation
  - Output to reports/MailTrace_Report_{evidence_id}.pdf
```

---

## Detailed Stage Analysis

| Stage | Input | Processing | Output | Source File & Function | Forensic Significance | Limitations |
|---|---|---|---|---|---|---|
| **1. Ingestion** | Multipart form file | Size & extension validation | Raw byte buffer | `evidence_routes.py:upload_eml_evidence` | Prevents denial-of-service and malformed file injection | 25 MB max limit; does not inspect archive containers |
| **2. Hashing** | File bytes | SHA-256 and MD5 hashing | Dual hex hashes, duplicate list | `hash_analyzer.py:calculate_hashes_from_bytes` | Baseline evidence integrity; proves evidence has not been altered | Hashing detects tampering but does not prove who authored the email |
| **3. MIME Parsing** | Raw bytes | RFC 822/5322 byte decoding | Envelope dictionary, bodies, attachments | `email_parser.py:parse_eml_bytes` | Deterministic parsing; isolates dangerous payloads | Corrupted MIME boundaries may truncate deeply nested parts |
| **4. Headers** | Header tuples | Categorization & dictionary lookup | Categorized header list | `header_analyzer.py:analyze_headers` | Explains technical headers in human-readable terms | Headers can be forged by the originating client |
| **5. Routing** | Received headers | Reversal & regex decomposition | Chronological hop chain with IPs | `routing_analyzer.py:analyze_routing_path` | Exposes mail relay path and true entry MTA | Internal hops before the first trusted MTA can be spoofed |
| **6. Body** | Plain / HTML text | Regex scanning for URLs & urgency words | Extracted URLs, domains, emails, keywords | `body_analyzer.py:analyze_body_content` | Uncovers phishing links without connecting to external networks | Air-gapped; does not resolve shortened or redirected URLs |
| **7. Attachments** | Binary payload | Magic byte prefix comparison | True file type, mismatch flag | `attachment_analyzer.py:analyze_attachment_data` | Exposes disguised executables and malicious scripts | Limited to defined signatures; cannot detect zero-day obfuscated malware |
| **8. Indicators** | Forensic objects | Rule evaluation against 7 heuristics | Triggered indicator list | `indicator_engine.py:evaluate_forensic_indicators` | Explainable, objective technical anomaly detection | Rule-based; does not adapt to novel evasion strategies |
| **9. Risk Scoring**| Triggered rules | Additive point sum clamped to 100 | Total score [0, 100], severity rating | `risk_engine.py:calculate_risk_score` | Prioritization and triage aid for examiners | Heuristic guide; cannot be used as a definitive legal verdict |
| **10. Timeline** | Timestamps | Date normalization and sorting | Sequential forensic event list | `timeline_builder.py:build_investigation_timeline` | Reconstructs transmission latency and event chronology | Relies on unsynchronized MTA clocks |
| **11. Persistence**| Analysis dict | PyMongo insert operations | MongoDB object IDs and records | `evidence_service.py:process_evidence_upload` | Structured relational indexing across 6 collections | In-memory fallback is non-persistent across restarts |
| **12. Report** | Investigation dict| ReportLab PDF compilation | Downloadable PDF document | `report_service.py:generate_pdf_report` | Immutable court-ready document export | Static PDF format |
