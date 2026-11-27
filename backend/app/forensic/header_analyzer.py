import re
from typing import List, Dict, Any, Optional

HEADER_EXPLANATIONS = {
    "from": "Specifies the author/sender of the message as declared by the client or submission server.",
    "to": "Primary recipient(s) address list.",
    "cc": "Carbon copy recipient(s) address list.",
    "bcc": "Blind carbon copy recipient(s); usually stripped during transit unless preserved in local drafts.",
    "reply-to": "The designated email address where recipient replies should be routed.",
    "return-path": "Address where bounce/delivery status notifications (DSNs) are sent; often set by final delivery MTA.",
    "subject": "Topic or headline of the email communication.",
    "date": "Origination timestamp assigned by the sending client or initial mail submission agent.",
    "message-id": "Globally unique identifier generated for this specific message instance.",
    "received": "Hop-by-hop transit record added by each intermediary Mail Transfer Agent (MTA).",
    "authentication-results": "Recorded results of automated cryptographic/DNS checks such as SPF, DKIM, DMARC, and ARC.",
    "received-spf": "Direct record of Sender Policy Framework validation performed by the receiving mail server.",
    "dkim-signature": "Cryptographic digital signature header confirming email integrity and domain authorization.",
    "dmarc-filter": "Domain-based Message Authentication, Reporting, and Conformance filter results.",
    "mime-version": "Specifies compliance with Multipurpose Internet Mail Extensions standard.",
    "content-type": "Specifies the MIME format, boundary markers, or character encoding of the payload.",
    "user-agent": "Software client program used by sender to compose or transmit the email.",
    "x-mailer": "Application or script used to generate the message.",
    "x-originating-ip": "Original client IP address recorded by webmail or internal relay server.",
    "x-priority": "Client-designated priority flag for display urgency.",
    "delivered-to": "Final internal mailbox destination of the recipient system."
}

def categorize_header(name: str) -> str:
    name_lower = name.lower()
    if name_lower in ["from", "return-path", "sender"]:
        return "Sender Information"
    if name_lower in ["to", "cc", "bcc", "delivered-to"]:
        return "Recipient Information"
    if name_lower in ["received", "x-originating-ip", "x-delivery-context"]:
        return "Routing Information"
    if name_lower in ["authentication-results", "received-spf", "dkim-signature", "arc-authentication-results", "arc-seal", "dmarc-filter"]:
        return "Authentication Information"
    return "Technical Headers"

def analyze_headers(headers_list: List[tuple]) -> List[Dict[str, Any]]:
    """Analyzes raw headers and annotates them with forensic meaning and categories."""
    analyzed = []
    
    for raw_name, raw_value in headers_list:
        clean_name = str(raw_name).strip()
        clean_value = str(raw_value).strip()
        name_lower = clean_name.lower()
        
        meaning = HEADER_EXPLANATIONS.get(
            name_lower, 
            f"Standard or custom email header '{clean_name}' providing technical metadata."
        )
        
        category = categorize_header(clean_name)
        
        is_suspicious = False
        if name_lower == "x-mailer" and any(k in clean_value.lower() for k in ["php", "mass", "bulk", "dark", "anon"]):
            is_suspicious = True

        analyzed.append({
            "name": clean_name,
            "value": clean_value,
            "category": category,
            "meaning": meaning,
            "is_suspicious": is_suspicious
        })
        
    return analyzed
