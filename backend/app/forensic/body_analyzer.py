import re
from typing import List, Dict, Any, Set

URL_REGEX = re.compile(
    r'(?:https?://|www\.)[a-zA-Z0-9.\-_~:/?#[\]@!$&\'()*+,;=%]+',
    re.IGNORECASE
)

EMAIL_REGEX = re.compile(
    r'[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+',
    re.IGNORECASE
)

SUSPICIOUS_KEYWORDS = [
    "urgent", "immediately", "verify account", "verify your account", "payment required", "password expired",
    "action required", "suspend", "unauthorized access", "wire transfer", "bank update",
    "crypto", "invoice attached", "overdue", "final notice", "confirm identity", "tax refund"
]

def extract_domain_from_email_or_url(string: str) -> str:
    """Extracts base domain from email or URL safely without network requests."""
    if "@" in string:
        parts = string.split("@")
        return parts[-1].strip().lower().rstrip(">.,;")
    # Strip protocol
    clean = re.sub(r'^https?://', '', string, flags=re.IGNORECASE)
    # Strip path & port
    domain = clean.split('/')[0].split('?')[0].split(':')[0].strip().lower().rstrip(".")
    return domain

def analyze_body_content(body_text: str) -> Dict[str, Any]:
    """Analyzes plain-text body to extract URLs, domains, emails, and urgency keywords."""
    if not body_text:
        return {
            "urls": [],
            "domains": [],
            "email_addresses": [],
            "suspicious_keywords": []
        }

    raw_urls = URL_REGEX.findall(body_text)
    extracted_urls: List[Dict[str, str]] = []
    seen_urls: Set[str] = set()

    for url in raw_urls:
        clean_url = url.rstrip('.,;)\'">]')
        if clean_url not in seen_urls:
            seen_urls.add(clean_url)
            domain = extract_domain_from_email_or_url(clean_url)
            # Grab surrounding context snippet (up to 40 chars before and after)
            pos = body_text.find(url)
            start = max(0, pos - 30)
            end = min(len(body_text), pos + len(url) + 30)
            context = body_text[start:end].replace('\n', ' ').strip()
            extracted_urls.append({
                "url": clean_url,
                "domain": domain,
                "context": f"...{context}..." if start > 0 or end < len(body_text) else context
            })

    raw_emails = EMAIL_REGEX.findall(body_text)
    extracted_emails = sorted(list(set(e.strip().lower() for e in raw_emails)))

    domains_set = set()
    for item in extracted_urls:
        if item["domain"]:
            domains_set.add(item["domain"])
    for email in extracted_emails:
        dom = extract_domain_from_email_or_url(email)
        if dom:
            domains_set.add(dom)

    body_lower = body_text.lower()
    found_keywords = [kw for kw in SUSPICIOUS_KEYWORDS if kw in body_lower]

    return {
        "urls": extracted_urls,
        "domains": sorted(list(domains_set)),
        "email_addresses": extracted_emails,
        "suspicious_keywords": sorted(found_keywords)
    }
