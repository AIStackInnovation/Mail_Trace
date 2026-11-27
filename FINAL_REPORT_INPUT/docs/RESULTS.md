# MAILTRACE — Empirical Results & Verification

This document compiles the verified outcomes observed across all automated tests, live execution, database queries, and sample evidence examinations.

---

## 1. Automated Test Execution Results
- **Test Framework:** Pytest 9.1.1 (Python 3.11.9, Windows)
- **Total Tests Collected:** 7
- **Total Tests Passed:** 7 (100% Pass Rate)
- **Total Tests Failed:** 0
- **Total Execution Duration:** 0.97 seconds
- **Verified Test Cases:**
  1. `test_health_check` — PASSED (Verified API health response and system identity)
  2. `test_hash_calculation` — PASSED (Verified 64-char SHA-256 and 32-char MD5 outputs)
  3. `test_attachment_mismatch_detection` — PASSED (Verified ZIP-masquerading-as-PDF detection)
  4. `test_executable_attachment_flag` — PASSED (Verified MZ header detection and executable flag)
  5. `test_body_extraction` — PASSED (Verified regex URL, domain, email, and keyword matching)
  6. `test_routing_hops_parsing` — PASSED (Verified Received header hop and IP parsing)
  7. `test_case_creation_and_evidence_upload` — PASSED (Verified end-to-end ingestion, DB, and PDF)

---

## 2. Sample Evidence Corpus Empirical Findings

### Summary Table

| Sample Evidence File | Ingested Case ID | Evidence ID | Risk Score | Severity Rating | Triggered Indicators | Detected Attachments | Reconstructed Hops |
|---|---|---|---|---|---|---|---|
| **`suspicious_email.eml`** | `CASE-F58B64` | `EV-A17706BD` | **100 / 100** | **Critical** | 6 Rules (01, 02, 03, 05, 06, 07) | 1 (`.exe` binary) | 5 Hops |
| **`attachment_mismatch.eml`**| `CASE-68AA41` | `EV-6BB39593` | **35 / 100** | **Moderate** | 2 Rules (04, 05) | 1 (Spoofed `.pdf` -> ZIP) | 1 Hop |
| **`replyto_mismatch.eml`** | `CASE-0F798C` | `EV-154750FB` | **40 / 100** | **Moderate** | 2 Rules (01, 02) | 0 | 1 Hop |
| **`normal_email.eml`** | `CASE-4623A4` | `EV-201170A6` | **0 / 100** | **Low** | 0 Rules Triggered | 1 (Authentic `%PDF`) | 2 Hops |

---

## 3. Detailed Empirical Observations

### Case 1: `suspicious_email.eml` (Demonstration Case)
- **Subject:** `URGENT: Verify Account Immediately - Wire Transfer Payment Required`
- **Sender:** `Corporate Accounts Billing <billing-security@bank-notices.test>`
- **Reply-To:** `recovery-funds@external-dropzone.test` (Mismatch: Cross-domain reply redirection)
- **Attachment:** `Overdue_Invoice_Payment.exe` (183 bytes, MZ executable header detected)
- **Routing:** 5 hops traversing `dialup-node.isp.test` (IP: `203.0.113.12`), `client-gateway.proxy.test`, `bot-node.darkrelay.test`, `unknown-origin.net`, and `relay-host.suspicious-net.test`.
- **Urgency Phrases:** 8 triggers (`confirm identity`, `final notice`, `immediately`, `invoice attached`, `overdue`, `payment required`, `verify account`, `wire transfer`).
- **Result:** Successfully reached 100/100 Critical severity, generating full evidence records across all 6 MongoDB collections and producing `MailTrace_Report_EV-A17706BD_suspicious_email.pdf`.

### Case 2: `attachment_mismatch.eml` (Attachment Mismatch Demonstration)
- **Subject:** `Scanned Contract Agreement - August 2026`
- **Attachment Claimed:** `Signed_Agreement.pdf` (`application/pdf`)
- **Magic Byte Result:** `50 4B 03 04` (PK ZIP archive containing `script.vbs`)
- **Result:** RULE-04 triggered (+25 pts); correctly flagged `is_extension_mismatch: True` in UI and PDF report.

### Case 3: `replyto_mismatch.eml` (Reply-To Divergence Demonstration)
- **Sender:** `Customer Support <support@legit-brand.test>`
- **Reply-To:** `external-helpdesk-collector@redirect-phish.test`
- **Result:** RULE-01 (+20 pts) and RULE-02 (+20 pts) triggered; total score 40/100 Moderate severity.

### Case 4: `normal_email.eml` (Baseline Normal Control)
- **Sender:** `Alice Smith <alice@example.com>`
- **Attachment:** `Q3_Roadmap_Summary.pdf` (Authentic `%PDF` magic bytes `25 50 44 46`)
- **Authentication:** `spf=pass`, `dkim=pass`
- **Result:** 0 indicators triggered. Total score 0/100 (Low Severity). Correctly designated as: *"No configured indicator was triggered"*.
