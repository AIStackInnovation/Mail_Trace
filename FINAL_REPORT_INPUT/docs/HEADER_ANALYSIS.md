# MAILTRACE — Header Analysis & Annotation

## Module Overview
- **File:** `backend/app/forensic/header_analyzer.py`
- **Functions:** `categorize_header(name: str) -> str`, `analyze_headers(headers_list: List[tuple]) -> List[Dict[str, Any]]`

---

## Header Classification System
MAILTRACE automatically organizes extracted headers into five functional categories to facilitate investigative review:

| Category | Typical Headers | Forensic Purpose |
|---|---|---|
| **Sender Information** | `From`, `Return-Path`, `Sender` | Identifies the purported author and bounce notification target |
| **Recipient Information** | `To`, `Cc`, `Bcc`, `Delivered-To` | Identifies intended and actual delivery mailboxes |
| **Routing Information** | `Received`, `X-Originating-IP`, `X-Delivery-Context` | Documents intermediary relay transit and client IP artifacts |
| **Authentication Information**| `Authentication-Results`, `Received-SPF`, `DKIM-Signature`, `DMARC-Filter` | Cryptographic domain verification results |
| **Technical Headers** | `Message-ID`, `Date`, `MIME-Version`, `Content-Type`, `X-Mailer`, `User-Agent` | Formatting specifications, creation timestamps, and composition tools |

---

## Detailed Field Reference

| Field | Meaning | Extraction Method | Displayed Output | Forensic Relevance | Limitations |
|---|---|---|---|---|---|
| **`From`** | Declared author/sender | Direct header read | Sender display name & email | Initial attribution baseline | Trivially spoofable by sending clients |
| **`Reply-To`** | Routing target for replies | Direct header read | Alternate reply address | Detects phishing reply redirection | Optional; frequently omitted in benign mail |
| **`Return-Path`** | Bounce/DSN address | Added by final delivery MTA | Mailbox address | Corroborates sender envelope identity | Can be rewritten by intermediate relays |
| **`Received`** | MTA transit records | Parsed in chronological order | Hop cards & table rows | Reconstructs physical transmission path | Earliest hops before trusted MTA can be spoofed |
| **`Authentication-Results`** | Automated verification summary | Parsed string match | Authentication badge & details | Verifies SPF, DKIM, and DMARC status | Valid only if added by trusted receiver MTA |
| **`DKIM-Signature`** | Cryptographic domain signature | Header inspection | Key selector and domain tag | Proves header/body integrity since signing | Missing in older or misconfigured mail domains |
| **`Message-ID`** | Globally unique identifier | Direct header read | Unique message string | Correlates mail across MTA server logs | Format varies widely between mail servers |
| **`X-Mailer`** | Composition software tool | String matching against toolkits | Name, version, suspicious badge | Identifies automated bulk or dark mailers | Optional header; can be falsified or stripped |

---

## Suspicious X-Mailer Detection Logic
In `header_analyzer.py:56-59`, the engine performs heuristic checks on `X-Mailer` strings:
```python
is_suspicious = False
if name_lower == "x-mailer" and any(k in clean_value.lower() for k in ["php", "mass", "bulk", "dark", "anon"]):
    is_suspicious = True
```
In `suspicious_email.eml`, the header `X-Mailer: DarkMassMailer Pro v3.1` immediately triggers this flag, highlighting the tool in the UI.

---

## Authentic Screenshot Reference
- **Figure 5.6:** `06_header_analysis.png` — Displays all analyzed headers with categorized badges and explanations.
- **Figure 5.8:** `08_received_headers.png` — Displays headers filtered specifically by the "Routing Information" category.
