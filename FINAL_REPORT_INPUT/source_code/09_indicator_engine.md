# Rule-Based Forensic Indicator Engine

## Metadata
- **Source File:** `backend/app/forensic/indicator_engine.py`
- **Symbol / Function:** `evaluate_forensic_indicators()`
- **Line Range:** Lines 3–106
- **Primary Purpose:** Evaluates transparent, deterministic heuristic rules (RULE-01 to RULE-07) against parsed artifacts.

---

## Technical Explanation
Checks: RULE-01 (Reply-To mismatch, 20 pts), RULE-02 (Cross-domain reply routing, 20 pts), RULE-03 (Dangerous/script attachment, 25 pts), RULE-04 (Magic-byte mismatch, 25 pts), RULE-05 (Missing auth headers, 10 pts), RULE-06 (Elevated hop count >=5, 10 pts), RULE-07 (Urgency keywords, 15 pts).

---

## Forensic Significance
Provides explainable, auditable technical findings that avoid black-box bias and provide objective support for investigative hypotheses.

---

## Actual Source Code Listing (Lines 3–106)
```python
   3 | def evaluate_forensic_indicators(
   4 |     from_address: str,
   5 |     from_domain: Optional[str],
   6 |     reply_to: Optional[str],
   7 |     reply_to_domain: Optional[str],
   8 |     attachments: List[Dict[str, Any]],
   9 |     headers_dict: Dict[str, str],
  10 |     routing_hops: List[Dict[str, Any]],
  11 |     suspicious_keywords: List[str]
  12 | ) -> List[Dict[str, Any]]:
  13 |     """
  14 |     Evaluates transparent, rule-based forensic heuristics.
  15 |     Never claims definitive malicious verdicts; instead produces objective technical indicators.
  16 |     """
  17 |     indicators = []
  18 | 
  19 |     # RULE 1: Reply-To address differs from From address
  20 |     if reply_to and from_address and reply_to.lower().strip() != from_address.lower().strip():
  21 |         indicators.append({
  22 |             "rule_id": "RULE-01",
  23 |             "name": "Reply-To Address Mismatch",
  24 |             "severity": "Medium",
  25 |             "score": 20,
  26 |             "explanation": "The Reply-To address differs from the sender address and may route recipient replies to an alternate destination.",
  27 |             "evidence_support": f"From: '{from_address}' vs Reply-To: '{reply_to}'"
  28 |         })
  29 | 
  30 |     # RULE 2: Sender domain differs from Reply-To domain
  31 |     if reply_to_domain and from_domain and reply_to_domain.lower() != from_domain.lower():
  32 |         indicators.append({
  33 |             "rule_id": "RULE-02",
  34 |             "name": "Cross-Domain Reply Routing",
  35 |             "severity": "Medium",
  36 |             "score": 20,
  37 |             "explanation": "The recipient replies will be dispatched to a completely different second-level domain than the sender domain.",
  38 |             "evidence_support": f"Sender Domain: '{from_domain}' vs Reply-To Domain: '{reply_to_domain}'"
  39 |         })
  40 | 
  41 |     # RULE 3: Suspicious or executable attachment extension
  42 |     exec_attachments = [att for att in attachments if att.get("is_executable_or_script")]
  43 |     if exec_attachments:
  44 |         names = ", ".join([att["filename"] for att in exec_attachments])
  45 |         indicators.append({
  46 |             "rule_id": "RULE-03",
  47 |             "name": "Potentially Dangerous Attachment Extension",
  48 |             "severity": "High",
  49 |             "score": 25,
  50 |             "explanation": "One or more attachments feature executable, binary, or script extensions capable of executing arbitrary code.",
  51 |             "evidence_support": f"Detected executable/script attachments: {names}"
  52 |         })
  53 | 
  54 |     # RULE 4: File extension does not match detected magic signature
  55 |     mismatch_attachments = [att for att in attachments if att.get("is_extension_mismatch")]
  56 |     if mismatch_attachments:
  57 |         details = ", ".join([f"{att['filename']} (claimed: {att['file_extension']}, actual: {att['detected_type']})" for att in mismatch_attachments])
  58 |         indicators.append({
  59 |             "rule_id": "RULE-04",
  60 |             "name": "Attachment Extension vs Content Mismatch",
  61 |             "severity": "High",
  62 |             "score": 25,
  63 |             "explanation": "Forensic signature inspection revealed that the attachment byte magic headers contradict the declared file extension.",
  64 |             "evidence_support": f"Mismatch detected: {details}"
  65 |         })
  66 | 
  67 |     # RULE 5: Missing expected authentication headers
  68 |     has_spf = any("spf" in k.lower() for k in headers_dict.keys()) or "spf=pass" in headers_dict.get("authentication-results", "").lower()
  69 |     has_dkim = any("dkim" in k.lower() for k in headers_dict.keys()) or "dkim=pass" in headers_dict.get("authentication-results", "").lower()
  70 |     has_auth = "authentication-results" in [k.lower() for k in headers_dict.keys()]
  71 | 
  72 |     if not has_spf and not has_dkim and not has_auth:
  73 |         indicators.append({
  74 |             "rule_id": "RULE-05",
  75 |             "name": "Authentication Metadata Unavailable / Incomplete",
  76 |             "severity": "Low",
  77 |             "score": 10,
  78 |             "explanation": "No SPF, DKIM, or Authentication-Results headers were recorded in this email artifact.",
  79 |             "evidence_support": "Standard email domain integrity headers (DKIM-Signature, Received-SPF, Authentication-Results) are absent."
  80 |         })
  81 | 
  82 |     # RULE 6: Multiple unusual or high-count routing hops
  83 |     if len(routing_hops) >= 5:
  84 |         indicators.append({
  85 |             "rule_id": "RULE-06",
  86 |             "name": "Elevated Relay Transit Hop Count",
  87 |             "severity": "Low",
  88 |             "score": 10,
  89 |             "explanation": "The email traversed an elevated number of intermediary relays, which may indicate multi-stage proxying or complex relaying.",
  90 |             "evidence_support": f"Recorded hop count: {len(routing_hops)} Mail Transfer Agents."
  91 |         })
  92 | 
  93 |     # RULE 7: Message body / subject contains suspicious urgency or pressure keywords
  94 |     if suspicious_keywords:
  95 |         kw_str = ", ".join(suspicious_keywords[:6])
  96 |         indicators.append({
  97 |             "rule_id": "RULE-07",
  98 |             "name": "Urgency / Social-Engineering Heuristic Trigger",
  99 |             "severity": "Medium",
 100 |             "score": 15,
 101 |             "explanation": "Email text contains high-pressure or urgency phraseology often associated with social engineering and prompt action demands.",
 102 |             "evidence_support": f"Identified trigger terms: {kw_str}"
 103 |         })
 104 | 
 105 |     return indicators
```
