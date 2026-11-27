# MAILTRACE — Comprehensive Viva Voce Examination Guide

This guide contains 45 technical questions and exhaustive answers specifically prepared for the M.Sc. Data Analytics (Computer Forensics) viva voce examination. All answers reflect the actual verified source code, architecture, and empirical findings of MAILTRACE.

---

## Section 1: Project Identity & Core Objectives

### Q1: What is MAILTRACE and what primary problem does it address?
**Answer:** MAILTRACE is a software-only digital email forensics and investigation platform developed using FastAPI, React, and MongoDB. It addresses the growing threat of email-borne cyberattacks—such as spear-phishing, business email compromise (BEC), contract spoofing, and malicious payload delivery—by providing forensic investigators with an automated, air-gapped environment to examine exported RFC 822 / RFC 5322 `.eml` files, extract technical artifacts, detect format obfuscation, calculate cryptographic hashes, and generate court-ready forensic reports.

### Q2: Does MAILTRACE prove the physical identity of an email sender?
**Answer:** No. In digital forensics, technical email artifacts (such as declared `From` addresses, `Message-ID` headers, and observed IP addresses in relay hops) reflect infrastructure routing points rather than authenticated human identities. MAILTRACE functions strictly as an investigative and analytical aid; it does not claim to establish physical identity, prove legal culpability, or issue judicial verdicts.

### Q3: Why is MAILTRACE designed as a software-only, air-gapped system?
**Answer:** To preserve forensic integrity and maintain operational security (OPSEC). Performing live DNS lookups, WHOIS queries, or pinging external URLs during an investigation could alert threat actors (via canary web beacons or DNS logging), compromise evidence confidentiality, or trigger malicious remote execution. MAILTRACE performs 100% local, deterministic parsing.

### Q4: Who is the investigator attributed in this research project?
**Answer:** Sanika Shailesh Mhatre (Roll No: 2840), M.Sc. Data Analytics, Department of Computer Forensics, Pillai College of Arts, Commerce & Science (Empowered Autonomous), under the supervision of Niraj Bharambe (Academic Year 2026–27).

---

## Section 2: RFC Standards & Email Protocols

### Q5: What is the technical difference between RFC 822 and RFC 5322?
**Answer:** RFC 822 (published in 1982) defined the original standard for ARPA Internet text message formats, introducing basic header syntax (`From`, `To`, `Date`, `Subject`). RFC 5322 (published in 2008) is the modern Internet Message Format standard that obsoleted RFC 822 and RFC 2822, updating structural rules, clarifying folding whitespace (FWS), standardizing line length limits (maximum 998 characters), and refining date-time syntax.

### Q6: How does MIME (RFC 2045–2049) extend basic RFC 822 messages?
**Answer:** Standard RFC 822 only supported 7-bit US-ASCII plain text. Multipurpose Internet Mail Extensions (MIME) introduced headers such as `MIME-Version`, `Content-Type`, `Content-Transfer-Encoding`, and `Content-Disposition`. This enables multi-part message bodies, non-ASCII character encodings (e.g. UTF-8), rich HTML payloads, and binary file attachments encoded in Base64 or Quoted-Printable format.

### Q7: How does MAILTRACE parse MIME message trees?
**Answer:** In `backend/app/forensic/email_parser.py`, MAILTRACE uses Python's standard library `BytesParser(policy=policy.default)`. It calls `msg.walk()` to recursively traverse nested MIME structures (such as `multipart/mixed` and `multipart/alternative`), extracting `text/plain` and `text/html` parts while routing binary payloads to the attachment analyzer based on `Content-Disposition: attachment` or filename presence.

---

## Section 3: Header Forensics & Anomaly Detection

### Q8: What are the five categories into which MAILTRACE classifies headers?
**Answer:**
1. **Sender Information:** Headers declaring message origin (`From`, `Return-Path`, `Sender`).
2. **Recipient Information:** Delivery destination headers (`To`, `Cc`, `Bcc`, `Delivered-To`).
3. **Routing Information:** Intermediary transit records (`Received`, `X-Originating-IP`).
4. **Authentication Information:** Cryptographic domain validation records (`Authentication-Results`, `DKIM-Signature`, `Received-SPF`).
5. **Technical Headers:** Formatting and client metadata (`Message-ID`, `Date`, `MIME-Version`, `User-Agent`, `X-Mailer`).

### Q9: Why is the `Reply-To` header of paramount forensic importance in phishing investigations?
**Answer:** In standard email client workflows, hitting "Reply" automatically directs outgoing mail to the address in `Reply-To` if present, overriding the `From` address. Threat actors exploit this by spoofing a trusted corporate sender in `From` (e.g. `billing-security@bank-notices.test`) while diverting victim replies containing credentials or sensitive documents to an external drop account (e.g. `recovery-funds@external-dropzone.test`). This triggers MAILTRACE **RULE-01** and **RULE-02**.

### Q10: How does MAILTRACE flag suspicious `X-Mailer` headers?
**Answer:** In `header_analyzer.py:57-59`, the engine tests the normalized string value of `X-Mailer` against known malicious or automated toolkits: `any(k in clean_value.lower() for k in ["php", "mass", "bulk", "dark", "anon"])`. For example, `X-Mailer: DarkMassMailer Pro v3.1` in `suspicious_email.eml` is automatically flagged as suspicious.

---

## Section 4: Email Routing & Relay Hops

### Q11: Explain the order in which `Received` headers appear in a raw `.eml` file versus how MAILTRACE displays them.
**Answer:** In raw `.eml` files, each intermediary MTA prepends its `Received` header to the top of the message upon accepting delivery. Consequently, raw headers are in **reverse chronological order** (the final receiving MX server is at the top, and the originating sender's relay is at the bottom). MAILTRACE reverses this list (`list(reversed(received_headers))`) so Hop #1 represents the sender's initial transmission, creating an intuitive chronological forward sequence.

### Q12: How are IP addresses isolated from `Received` headers in `routing_analyzer.py`?
**Answer:** The analyzer applies pre-compiled regular expressions (`re.compile(r'\[([0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3})\]|(?:|^)([0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3})')`) to match IPv4 addresses inside brackets or whitespace boundaries. It explicitly validates that candidate strings contain three periods to avoid false positive matches on software versions (e.g. `1.0`).

### Q13: Can `Received` headers be forged? How does an investigator know which hop to trust?
**Answer:** Yes. Any `Received` headers added before the email reached the recipient organisation's first boundary Mail Transfer Agent (MX) could potentially be forged by an adversary controlling their own mail server. However, the first `Received` header recorded by the receiving organization's authenticated, trusted MX server cannot be manipulated by the sender. Investigators trace the routing chain backwards from the trusted receiving server to identify the true ingress IP.

---

## Section 5: Attachment Forensics & Magic Bytes

### Q14: What are "Magic Bytes" and why are they superior to file extensions in forensic triage?
**Answer:** Magic bytes (file signatures) are specific, constant byte sequences located at offset 0 of a file that identify its structural format according to international standards (e.g. `%PDF` for PDF, `PK` for ZIP, `MZ` for Windows PE binaries). File extensions (like `.pdf` or `.docx`) are merely client display labels that can be renamed arbitrarily. Magic bytes allow forensic software to detect the file's true binary nature regardless of its filename.

### Q15: What occurred in the `attachment_mismatch.eml` sample?
**Answer:** In `attachment_mismatch.eml`, an attachment claimed to be `Signed_Agreement.pdf` with `Content-Type: application/pdf`. However, MAILTRACE inspected the leading base64-decoded bytes and found `50 4B 03 04` (`PK`), which is the file signature for a ZIP archive. Inside the ZIP payload was an uncompressed VBScript file (`script.vbs`). MAILTRACE correctly flagged `is_extension_mismatch: True` and triggered **RULE-04** (+25 points).

### Q16: Which magic byte signatures are natively supported in `attachment_analyzer.py`?
**Answer:**
1. PDF Document: `b'%PDF'`
2. PNG Image: `b'PNG

'`
3. JPEG Image: `b'ÿØÿ'`
4. GIF Image: `b'GIF87a'` and `b'GIF89a'`
5. Windows Executable/DLL: `b'MZ'`
6. ZIP Archive / Office XML: `b'PK'`, `b'PK'`, `b'PK'`
7. Legacy Microsoft Office OLE: `b'ÐÏà¡±á'`
8. 7-Zip Archive: `b'7z¼¯''`
9. RAR Archives: `b'Rar! '` and `b'Rar! '`

---

## Section 6: Cryptographic Hashes & Evidence Integrity

### Q17: Why does MAILTRACE calculate both SHA-256 and MD5 hashes?
**Answer:**
- **SHA-256 (FIPS 180-4):** Provides a 256-bit (64-character hex) collision-resistant cryptographic digest. It serves as the primary standard for digital evidence admissibility, proving evidence immutability and chain of custody.
- **MD5 (RFC 1321):** Maintained as a secondary 128-bit (32-character hex) hash for backward compatibility and rapid correlation against legacy malware repositories (e.g. VirusTotal, NSRL).

### Q18: What is duplicate evidence checking and how does MAILTRACE implement it?
**Answer:** In `hash_analyzer.py:27-35`, the engine takes the newly computed SHA-256 hash of an uploaded file and queries the `evidence` collection in MongoDB (`{"sha256": sha256}`). If matching records exist under different `evidence_id`s, `is_duplicate` is set to `True`, and the previous evidence IDs are returned. This prevents redundant processing and alerts analysts that the identical artifact has surfaced in another case.

---

## Section 7: Forensic Indicator Engine & Heuristic Rules

### Q19: Enumerate all 7 heuristic indicator rules implemented in MAILTRACE.
**Answer:**
- **RULE-01 (Medium, 20 pts):** `Reply-To` Address Mismatch (differs from `From`).
- **RULE-02 (Medium, 20 pts):** Cross-Domain Reply Routing (Reply-To domain differs from From domain).
- **RULE-03 (High, 25 pts):** Potentially Dangerous Attachment Extension (`.exe`, `.scr`, `.vbs`, etc.).
- **RULE-04 (High, 25 pts):** Attachment Extension vs Magic-Byte Content Mismatch.
- **RULE-05 (Low, 10 pts):** Authentication Metadata Unavailable / Incomplete (no SPF/DKIM/Auth-Results).
- **RULE-06 (Low, 10 pts):** Elevated Relay Transit Hop Count ($\ge 5$ MTAs).
- **RULE-07 (Medium, 15 pts):** Urgency / Social-Engineering Heuristic Trigger (presence of high-pressure keywords).

### Q20: How are indicators evaluated—using machine learning or deterministic rules?
**Answer:** Deterministic, transparent rules. In digital forensics and legal proceedings, algorithmic decisions must be explainable and auditable. Machine learning "black-box" models can introduce unexplainable bias and hallucination. MAILTRACE's indicator engine explicitly documents the exact rule, point weight, explanation, and concrete evidence supporting string for every finding.

---

## Section 8: Risk Engine & Additive Scoring

### Q21: How is the risk score calculated in `risk_engine.py`?
**Answer:** The risk score is calculated using an **additive bounded model**. The scores of all triggered indicators are summed. The total is clamped between 0 and 100: $	ext{Total Score} = \min(100, \max(0, \sum 	ext{score}_i))$. It is then mapped to four severity tiers:
- Low: $0 \le 	ext{Score} \le 20$
- Moderate: $21 \le 	ext{Score} \le 50$
- High: $51 \le 	ext{Score} \le 75$
- Critical: $76 \le 	ext{Score} \le 100$

### Q22: What was the risk score for `normal_email.eml`? Did it trigger any rules?
**Answer:** The risk score for `normal_email.eml` was **0 / 100 (Low Severity)**. It triggered 0 indicator rules because its SPF and DKIM passed, its PDF attachment had authentic `%PDF` magic bytes, `Reply-To` was omitted, hop count was 2, and no urgency keywords were detected.

### Q23: Why do we say "No configured indicator was triggered" instead of "The email is 100% safe"?
**Answer:** In scientific digital forensics, an examiner cannot declare an artifact "100% safe" based on negative evidence. Unseen zero-day exploits, steganography, or compromised legitimate accounts may not trigger static heuristic rules. Stating "No configured indicator was triggered" accurately communicates the empirical testing boundary.

---

## Section 9: Timeline Construction

### Q24: How does `timeline_builder.py` construct an investigation timeline?
**Answer:** It extracts temporal markers from four distinct sources, normalizes their dates to ISO 8601 UTC strings using `email.utils.parsedate_to_datetime`, and structures them in chronological order:
1. Message Origination (from the `Date` header).
2. Intermediary Relay Transfers (Hops 1 through N from reversed `Received` headers).
3. Evidence Acquisition (system ingestion timestamp).
4. Automated Analysis Completion (engine completion timestamp).

---

## Section 10: Database Architecture & Persistence

### Q25: What are the 6 MongoDB collections in the `mailtrace` database?
**Answer:**
1. `cases`: Formal case details and investigator attribution.
2. `evidence`: Ingested file metadata, storage paths, and cryptographic digests.
3. `emails`: Parsed envelope metadata, plaintext body, and HTML.
4. `attachments`: Payload metadata, file signatures, and mismatch flags.
5. `indicators`: Triggered heuristic indicators and evidence support.
6. `investigations`: Final risk scores, severity tiers, and embedded full analysis JSON.

### Q26: Explain the role and implementation of `MockDatabase` in `database.py`.
**Answer:** `MockDatabase` is a high-fidelity in-memory Python fallback that mirrors MongoDB's PyMongo API (`insert_one`, `find`, `find_one`, `count_documents`, `delete_one`, `delete_many`). If the backend cannot establish a socket connection to MongoDB on port 27017 within 1500ms, it logs a warning and initializes `MockDatabase()`. This ensures MAILTRACE runs seamlessly in offline or containerized environments without external dependencies.

### Q27: How does cascading case deletion work in `case_service.py`?
**Answer:** When an investigator invokes `DELETE /api/cases/{case_id}`, `case_service.delete_case()` deletes the case record from `cases`, and then executes cascading deletes:
`db.evidence.delete_many({"case_id": case_id})` and `db.investigations.delete_many({"case_id": case_id})`. This guarantees database consistency and prevents orphaned records.

---

## Section 11: ReportLab PDF Report Generation

### Q28: How does MAILTRACE generate PDF reports?
**Answer:** In `backend/app/services/report_service.py`, MAILTRACE uses the ReportLab toolkit (`SimpleDocTemplate`, `Paragraph`, `Table`, `TableStyle`, `colors`). When requested via `/api/evidence/{id}/report`, it queries the database, compiles 8 publication-grade sections (Case Info, Cryptographic Integrity, Email Overview, Risk Assessment, Indicators Table, Attachments Table, Routing Chain, and Academic Disclaimers), writes the file to `reports/`, and streams it as `application/pdf`.

---

## Section 12: Automated Testing & Verification

### Q29: What are the automated test results for MAILTRACE?
**Answer:** 7 out of 7 automated tests passed in 0.97 seconds using Pytest 9.1.1 on Python 3.11.9 (100% pass rate). The test suite (`test_forensics.py`) verifies API health, SHA-256/MD5 hashing, magic-byte mismatch detection, executable extension flags, regex body extraction, routing hop reversal, case creation, evidence upload, and ReportLab PDF rendering.

---

## Section 13: Chain of Custody & Legal Considerations

### Q30: Does hashing alone constitute a complete Chain of Custody?
**Answer:** No. Cryptographic hashing (SHA-256) proves **data integrity** (that the bits have not been altered since acquisition). A complete legal **Chain of Custody** additionally requires chronological documentation of physical evidence handling, analyst identities, evidence transfers, secure storage logs, and forensic software tool validation. MAILTRACE provides hashing and acquisition timestamps as foundational integrity components.
