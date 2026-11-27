# Header Extraction, Classification, and Anomaly Detection

## Metadata
- **Source File:** `backend/app/forensic/header_analyzer.py`
- **Symbol / Function:** `categorize_header(), analyze_headers()`
- **Line Range:** Lines 28–69
- **Primary Purpose:** Classifies email headers into functional categories and annotates each header with forensic context and anomaly flags.

---

## Technical Explanation
Categorizes headers into Sender, Recipient, Routing, Authentication, and Technical metadata. Maps header keys against HEADER_EXPLANATIONS dictionary to provide human-readable forensic definitions. Evaluates suspicious X-Mailer values (e.g., bulk mailers, script toolkits).

---

## Forensic Significance
Enables non-specialist investigators and legal counsel to immediately understand the technical significance of complex transit and authentication headers.

---

## Actual Source Code Listing (Lines 28–69)
```python
  28 | def categorize_header(name: str) -> str:
  29 |     name_lower = name.lower()
  30 |     if name_lower in ["from", "return-path", "sender"]:
  31 |         return "Sender Information"
  32 |     if name_lower in ["to", "cc", "bcc", "delivered-to"]:
  33 |         return "Recipient Information"
  34 |     if name_lower in ["received", "x-originating-ip", "x-delivery-context"]:
  35 |         return "Routing Information"
  36 |     if name_lower in ["authentication-results", "received-spf", "dkim-signature", "arc-authentication-results", "arc-seal", "dmarc-filter"]:
  37 |         return "Authentication Information"
  38 |     return "Technical Headers"
  39 | 
  40 | def analyze_headers(headers_list: List[tuple]) -> List[Dict[str, Any]]:
  41 |     """Analyzes raw headers and annotates them with forensic meaning and categories."""
  42 |     analyzed = []
  43 |     
  44 |     for raw_name, raw_value in headers_list:
  45 |         clean_name = str(raw_name).strip()
  46 |         clean_value = str(raw_value).strip()
  47 |         name_lower = clean_name.lower()
  48 |         
  49 |         meaning = HEADER_EXPLANATIONS.get(
  50 |             name_lower, 
  51 |             f"Standard or custom email header '{clean_name}' providing technical metadata."
  52 |         )
  53 |         
  54 |         category = categorize_header(clean_name)
  55 |         
  56 |         is_suspicious = False
  57 |         if name_lower == "x-mailer" and any(k in clean_value.lower() for k in ["php", "mass", "bulk", "dark", "anon"]):
  58 |             is_suspicious = True
  59 | 
  60 |         analyzed.append({
  61 |             "name": clean_name,
  62 |             "value": clean_value,
  63 |             "category": category,
  64 |             "meaning": meaning,
  65 |             "is_suspicious": is_suspicious
  66 |         })
  67 |         
  68 |     return analyzed
```
