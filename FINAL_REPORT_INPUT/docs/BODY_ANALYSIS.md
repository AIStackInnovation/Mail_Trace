# MAILTRACE — Body Analysis & Content Extraction

## Module Overview
- **File:** `backend/app/forensic/body_analyzer.py`
- **Functions:** `extract_domain_from_email_or_url(string: str) -> str`, `analyze_body_content(body_text: str) -> Dict[str, Any]`

---

## Implementation Architecture
The body analyzer operates strictly as a deterministic regex and keyword extraction engine. It does **NOT** use non-deterministic machine learning, large language models, or active web scraping. This ensures 100% reproducible forensic output without network leakage.

### 1. URL Extraction
- **Regex:** `re.compile(r'(?:https?://|www\.)[a-zA-Z0-9.\-_~:/?#[\]@!$&'()*+,;=%]+', re.IGNORECASE)`
- **Snippet Context:** Extracts up to 30 characters before and after each detected link to provide investigative context directly within the UI without opening the link.

### 2. Domain & Email Extraction
- **Regex:** `re.compile(r'[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+', re.IGNORECASE)`
- **Domain Extraction:** Strips protocols (`http://`, `https://`), query strings, ports, and trailing characters to isolate the second-level domain.

### 3. Urgency Keyword Matching
Scans the normalized lowercase body for 17 high-pressure social engineering terms:
`urgent`, `immediately`, `verify account`, `verify your account`, `payment required`, `password expired`, `action required`, `suspend`, `unauthorized access`, `wire transfer`, `bank update`, `crypto`, `invoice attached`, `overdue`, `final notice`, `confirm identity`, `tax refund`.

---

## Actual Results from `suspicious_email.eml`
- **Extracted URLs:** `http://secure-verify-update.phish-domain.test/login`
- **Isolated Domains:** `secure-verify-update.phish-domain.test`
- **Extracted Context:** `"...invoice immediately and visit http://secure-verify-update.phish-domain.test/login to confirm identity. Accounts..."`
- **Urgency Keywords Found:** `confirm identity`, `final notice`, `immediately`, `invoice attached`, `overdue`, `payment required`, `verify account`, `wire transfer`.

- **Screenshot Reference:** Figure 5.10 (`10_body_analysis.png`).
