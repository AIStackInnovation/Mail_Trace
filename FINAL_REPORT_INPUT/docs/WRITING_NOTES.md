# MAILTRACE — Final-Report Writing Notes & Academic Structure

This guide outlines key instructions, evidence insertions, figures, tables, and code listings for drafting the final 50–55 page Computer Forensics project report.

---

## Front Matter (Pages 1–3)
- **Page 1: Institutional Cover Page:**
  - Project Title: `MAILTRACE — Digital Email Forensics & Investigation System`
  - Student: `Sanika Shailesh Mhatre`
  - Roll No: `2840`
  - Supervisor: `Niraj Bharambe`
  - Subject: `Computer Forensics`
  - College: `Mahatma Education Society’s Pillai College of Arts, Commerce & Science (Empowered Autonomous), New Panvel`
  - Programme: `M.Sc. Data Analytics`
  - Academic Year: `2026–27`
- **Page 2: Project Completion Certificate:** Formal institutional certificate with signature placeholders for Project Guide, External Examiner, and Principal.
- **Page 3: Academic Abstract:** Comprehensive summary covering email forensic challenges, .eml ingestion, dual cryptographic hashing, heuristic rules (RULE-01 to RULE-07), additive risk scoring, MongoDB storage, and ReportLab PDF reporting.

---

## Chapter-by-Chapter Integration Plan

### Chapter 1: Introduction (Pages 4–8)
- **Key Concepts:** Email as a primary cyberattack vector (phishing, spoofing, BEC), challenges of header forgery, need for air-gapped deterministic forensics.
- **Insertions:** Table 1.1 (Technology Inventory), Figure 5.23 (`23_about_page.png`).
- **Critical Rule:** Explicitly state that MAILTRACE is an investigative aid; it does not claim to prove physical person identity or provide definitive legal verdicts.

### Chapter 2: System Architecture & Design (Pages 9–16)
- **Key Concepts:** 4-tier modular architecture, request/response cycle, data flow (DFD Level 0 & Level 1), entity-relationship schema across 6 MongoDB collections, dual-mode persistence (real MongoDB vs MockDatabase).
- **Insertions:** Figure `system_architecture.png`, Figure `forensic_pipeline_flow.png`, Figure `data_flow_diagram.png`, Figure `database_entity_relationship.png`, Figure `component_diagram.png`, Table 2.1 (Collections & Indexes), Table 2.2 (API Inventory).

### Chapter 3: Forensic Analysis Modules (Pages 17–25)
- **Key Concepts:** Technical exposition of the 9 forensic modules: RFC 822 parsing, header categorization, hop chain reassembly, body regex extraction, magic bytes vs declared extensions, SHA-256/MD5 hashing, indicator rules (RULE-01 to RULE-07), risk scoring (0-100), and timeline construction.
- **Insertions:** Table 3.1 (Header Meanings), Table 3.2 (Magic Bytes), Table 3.3 (Indicator Weights), Table 3.4 (Risk Tiers).

### Chapter 4: Programming Implementation (Pages 26–34)
- **Key Concepts:** Concrete Python and FastAPI implementation. Explain asynchronous lifespan hooks, BytesParser traversal, regex IP extraction, magic byte prefix checks, hashlib digests, and ReportLab flowables.
- **Insertions:** Listings 4.1 to 4.17 with exact line numbers from `FINAL_REPORT_INPUT/source_code/`.

### Chapter 5: Output and System Verification (Pages 35–45)
- **Key Concepts:** Walkthrough of running application UI, demonstration of primary case `CASE-F58B64` (Evidence `EV-A17706BD`), demonstration of attachment mismatch `CASE-68AA41`, demonstration of reply-to mismatch `CASE-0F798C`, and clean baseline control `CASE-4623A4`.
- **Insertions:** Figures 5.1 through 5.25 (Authentic screenshots), Table 5.1 (Cryptographic Hashes), Table 5.2 (Hop Chain).

### Chapter 6: Testing and Results (Pages 46–50)
- **Key Concepts:** Testing methodology, Pytest execution (7 passed in 0.97s, 100% pass rate), comprehensive manual test matrix across 19 categories, discussion of empirical findings across 4 synthetic evidence files.
- **Insertions:** Figure 6.1 (`26_terminal_test_results.png`), Table 6.1 (Pytest Results), Table 6.2 (Manual Test Matrix), Table 6.3 (Empirical Results).

### Chapter 7–10: Conclusion, Limitations, Future Scope, References (Pages 51–55)
- **Chapter 7 (Conclusion):** Summary of verified capabilities and academic achievement.
- **Chapter 8 (Limitations):** Header mutability, IP address interpretation, air-gapped limitations.
- **Chapter 9 (Future Scope):** Threat intelligence integration, YARA scanning, sandbox detonation, collaborative ledger.
- **Chapter 10 (References):** Formal RFC standards, NIST FIPS publications, and authoritative documentation citations.
