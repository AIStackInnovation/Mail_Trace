from typing import List, Dict, Any, Optional

def evaluate_forensic_indicators(
    from_address: str,
    from_domain: Optional[str],
    reply_to: Optional[str],
    reply_to_domain: Optional[str],
    attachments: List[Dict[str, Any]],
    headers_dict: Dict[str, str],
    routing_hops: List[Dict[str, Any]],
    suspicious_keywords: List[str]
) -> List[Dict[str, Any]]:
    """
    Evaluates transparent, rule-based forensic heuristics.
    Never claims definitive malicious verdicts; instead produces objective technical indicators.
    """
    indicators = []

    # RULE 1: Reply-To address differs from From address
    if reply_to and from_address and reply_to.lower().strip() != from_address.lower().strip():
        indicators.append({
            "rule_id": "RULE-01",
            "name": "Reply-To Address Mismatch",
            "severity": "Medium",
            "score": 20,
            "explanation": "The Reply-To address differs from the sender address and may route recipient replies to an alternate destination.",
            "evidence_support": f"From: '{from_address}' vs Reply-To: '{reply_to}'"
        })

    # RULE 2: Sender domain differs from Reply-To domain
    if reply_to_domain and from_domain and reply_to_domain.lower() != from_domain.lower():
        indicators.append({
            "rule_id": "RULE-02",
            "name": "Cross-Domain Reply Routing",
            "severity": "Medium",
            "score": 20,
            "explanation": "The recipient replies will be dispatched to a completely different second-level domain than the sender domain.",
            "evidence_support": f"Sender Domain: '{from_domain}' vs Reply-To Domain: '{reply_to_domain}'"
        })

    # RULE 3: Suspicious or executable attachment extension
    exec_attachments = [att for att in attachments if att.get("is_executable_or_script")]
    if exec_attachments:
        names = ", ".join([att["filename"] for att in exec_attachments])
        indicators.append({
            "rule_id": "RULE-03",
            "name": "Potentially Dangerous Attachment Extension",
            "severity": "High",
            "score": 25,
            "explanation": "One or more attachments feature executable, binary, or script extensions capable of executing arbitrary code.",
            "evidence_support": f"Detected executable/script attachments: {names}"
        })

    # RULE 4: File extension does not match detected magic signature
    mismatch_attachments = [att for att in attachments if att.get("is_extension_mismatch")]
    if mismatch_attachments:
        details = ", ".join([f"{att['filename']} (claimed: {att['file_extension']}, actual: {att['detected_type']})" for att in mismatch_attachments])
        indicators.append({
            "rule_id": "RULE-04",
            "name": "Attachment Extension vs Content Mismatch",
            "severity": "High",
            "score": 25,
            "explanation": "Forensic signature inspection revealed that the attachment byte magic headers contradict the declared file extension.",
            "evidence_support": f"Mismatch detected: {details}"
        })

    # RULE 5: Missing expected authentication headers
    has_spf = any("spf" in k.lower() for k in headers_dict.keys()) or "spf=pass" in headers_dict.get("authentication-results", "").lower()
    has_dkim = any("dkim" in k.lower() for k in headers_dict.keys()) or "dkim=pass" in headers_dict.get("authentication-results", "").lower()
    has_auth = "authentication-results" in [k.lower() for k in headers_dict.keys()]

    if not has_spf and not has_dkim and not has_auth:
        indicators.append({
            "rule_id": "RULE-05",
            "name": "Authentication Metadata Unavailable / Incomplete",
            "severity": "Low",
            "score": 10,
            "explanation": "No SPF, DKIM, or Authentication-Results headers were recorded in this email artifact.",
            "evidence_support": "Standard email domain integrity headers (DKIM-Signature, Received-SPF, Authentication-Results) are absent."
        })

    # RULE 6: Multiple unusual or high-count routing hops
    if len(routing_hops) >= 5:
        indicators.append({
            "rule_id": "RULE-06",
            "name": "Elevated Relay Transit Hop Count",
            "severity": "Low",
            "score": 10,
            "explanation": "The email traversed an elevated number of intermediary relays, which may indicate multi-stage proxying or complex relaying.",
            "evidence_support": f"Recorded hop count: {len(routing_hops)} Mail Transfer Agents."
        })

    # RULE 7: Message body / subject contains suspicious urgency or pressure keywords
    if suspicious_keywords:
        kw_str = ", ".join(suspicious_keywords[:6])
        indicators.append({
            "rule_id": "RULE-07",
            "name": "Urgency / Social-Engineering Heuristic Trigger",
            "severity": "Medium",
            "score": 15,
            "explanation": "Email text contains high-pressure or urgency phraseology often associated with social engineering and prompt action demands.",
            "evidence_support": f"Identified trigger terms: {kw_str}"
        })

    return indicators
