# Email Body Regex Analysis and Social Engineering Keyword Detection

## Metadata
- **Source File:** `backend/app/forensic/body_analyzer.py`
- **Symbol / Function:** `extract_domain_from_email_or_url(), analyze_body_content()`
- **Line Range:** Lines 20–82
- **Primary Purpose:** Extracts hyperlinks, second-level domains, email addresses, and urgency keywords from email body text.

---

## Technical Explanation
Applies URL_REGEX and EMAIL_REGEX without making outbound network requests. Extracts surrounding 30-character context snippets for URLs. Scans against 17 urgency/financial pressure keywords.

---

## Forensic Significance
Uncovers phishing destination domains and social engineering pressure tactics while maintaining complete network isolation (air-gapped safety).

---

## Actual Source Code Listing (Lines 20–82)
```python
  20 | def extract_domain_from_email_or_url(string: str) -> str:
  21 |     """Extracts base domain from email or URL safely without network requests."""
  22 |     if "@" in string:
  23 |         parts = string.split("@")
  24 |         return parts[-1].strip().lower().rstrip(">.,;")
  25 |     # Strip protocol
  26 |     clean = re.sub(r'^https?://', '', string, flags=re.IGNORECASE)
  27 |     # Strip path & port
  28 |     domain = clean.split('/')[0].split('?')[0].split(':')[0].strip().lower().rstrip(".")
  29 |     return domain
  30 | 
  31 | def analyze_body_content(body_text: str) -> Dict[str, Any]:
  32 |     """Analyzes plain-text body to extract URLs, domains, emails, and urgency keywords."""
  33 |     if not body_text:
  34 |         return {
  35 |             "urls": [],
  36 |             "domains": [],
  37 |             "email_addresses": [],
  38 |             "suspicious_keywords": []
  39 |         }
  40 | 
  41 |     raw_urls = URL_REGEX.findall(body_text)
  42 |     extracted_urls: List[Dict[str, str]] = []
  43 |     seen_urls: Set[str] = set()
  44 | 
  45 |     for url in raw_urls:
  46 |         clean_url = url.rstrip('.,;)\'">]')
  47 |         if clean_url not in seen_urls:
  48 |             seen_urls.add(clean_url)
  49 |             domain = extract_domain_from_email_or_url(clean_url)
  50 |             # Grab surrounding context snippet (up to 40 chars before and after)
  51 |             pos = body_text.find(url)
  52 |             start = max(0, pos - 30)
  53 |             end = min(len(body_text), pos + len(url) + 30)
  54 |             context = body_text[start:end].replace('\n', ' ').strip()
  55 |             extracted_urls.append({
  56 |                 "url": clean_url,
  57 |                 "domain": domain,
  58 |                 "context": f"...{context}..." if start > 0 or end < len(body_text) else context
  59 |             })
  60 | 
  61 |     raw_emails = EMAIL_REGEX.findall(body_text)
  62 |     extracted_emails = sorted(list(set(e.strip().lower() for e in raw_emails)))
  63 | 
  64 |     domains_set = set()
  65 |     for item in extracted_urls:
  66 |         if item["domain"]:
  67 |             domains_set.add(item["domain"])
  68 |     for email in extracted_emails:
  69 |         dom = extract_domain_from_email_or_url(email)
  70 |         if dom:
  71 |             domains_set.add(dom)
  72 | 
  73 |     body_lower = body_text.lower()
  74 |     found_keywords = [kw for kw in SUSPICIOUS_KEYWORDS if kw in body_lower]
  75 | 
  76 |     return {
  77 |         "urls": extracted_urls,
  78 |         "domains": sorted(list(domains_set)),
  79 |         "email_addresses": extracted_emails,
  80 |         "suspicious_keywords": sorted(found_keywords)
  81 |     }
```
