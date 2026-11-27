# MAILTRACE — Forensic Indicator Engine

## Module Overview
- **File:** `backend/app/forensic/indicator_engine.py`
- **Primary Function:** `evaluate_forensic_indicators(...) -> List[Dict[str, Any]]`

---

## Comprehensive Heuristic Rule Catalog

### RULE-01: Reply-To Address Mismatch
- **Condition:** `reply_to` is present and `reply_to.lower().strip() != from_address.lower().strip()`.
- **Severity / Points:** Medium | +20 points
- **Explanation:** The `Reply-To` header directs replies to an address distinct from the declared `From` address.
- **Forensic Interpretation:** Common indicator of spear-phishing and business email compromise (BEC) where the attacker spoofs a trusted sender address but diverts victim responses to an attacker-controlled drop account.
- **Limitation:** Legitimate mailing lists and customer ticketing systems frequently configure separate reply mailboxes.

### RULE-02: Cross-Domain Reply Routing
- **Condition:** Base domain of `reply_to` differs from base domain of `from_address`.
- **Severity / Points:** Medium | +20 points
- **Explanation:** Recipient replies will be dispatched to an entirely different second-level domain than the sender domain.
- **Forensic Interpretation:** Significantly elevates suspicion compared to mere username changes on the same domain; indicates domain masquerading.
- **Limitation:** Third-party cloud helpdesks (e.g. Zendesk, Salesforce) may legitimately receive replies on vendor domains.

### RULE-03: Potentially Dangerous Attachment Extension
- **Condition:** Attachment extension matches `EXECUTABLE_EXTENSIONS` (`.exe`, `.vbs`, `.ps1`, `.bat`, `.scr`, `.jar`, etc.) or magic signature indicates `MZ`.
- **Severity / Points:** High | +25 points
- **Explanation:** One or more attachments feature binary or script extensions capable of executing arbitrary code.
- **Forensic Interpretation:** Direct delivery of executable payloads via email violates modern corporate security baselines and strongly correlates with malware delivery.
- **Limitation:** Administrative scripts shared internally between developers or system administrators may legitimately trigger this rule.

### RULE-04: Attachment Extension vs Content Mismatch
- **Condition:** Declared file extension contradicts detected binary magic bytes (e.g. `.pdf` containing `PK` ZIP or `MZ` executable).
- **Severity / Points:** High | +25 points
- **Explanation:** Forensic signature inspection revealed that the attachment byte magic headers contradict the declared file extension.
- **Forensic Interpretation:** Strong indicator of intentional obfuscation designed to bypass email perimeter gateway filters and deceive the end user.
- **Limitation:** Does not analyze the operational payload inside password-protected or heavily encrypted archives.

### RULE-05: Authentication Metadata Unavailable / Incomplete
- **Condition:** Neither SPF (`Received-SPF` or `spf=pass`), DKIM (`DKIM-Signature` or `dkim=pass`), nor `Authentication-Results` are recorded in the headers.
- **Severity / Points:** Low | +10 points
- **Explanation:** Standard email domain integrity headers are absent from the message artifact.
- **Forensic Interpretation:** Suggests the email originated from an unverified mail infrastructure or was captured from an internal client draft prior to MTA signing.
- **Limitation:** Older internal SMTP relays or test environments may lack modern cryptographic signing.

### RULE-06: Elevated Relay Transit Hop Count
- **Condition:** Number of reconstructed `Received` hops is greater than or equal to 5 (`len(routing_hops) >= 5`).
- **Severity / Points:** Low | +10 points
- **Explanation:** The email traversed an elevated number of intermediary relays (>=5 MTAs).
- **Forensic Interpretation:** Frequent transit through multiple relays may reflect bulletproof proxy networks, botnet forwarding chains, or intentional routing obfuscation.
- **Limitation:** Complex multinational enterprise routing with internal spam filters and archiving relays can legitimately produce 5+ hops.

### RULE-07: Urgency / Social-Engineering Heuristic Trigger
- **Condition:** Body text or subject line matches one or more defined urgency/financial keywords (`urgent`, `verify account`, `wire transfer`, `final notice`, `suspend`, `overdue`, etc.).
- **Severity / Points:** Medium | +15 points
- **Explanation:** Email text contains high-pressure phraseology frequently associated with phishing, intimidation, and urgency demands.
- **Forensic Interpretation:** Captures psychological manipulation tactics designed to prompt immediate, unverified financial or credential actions.
- **Limitation:** Legitimate overdue invoice reminders or automated IT security alerts may contain identical phraseology.

---

## Authentic Screenshot Reference
- **Figure 5.14:** `14_indicator_results.png` — Displays the complete table of triggered indicators with points, severities, and evidence support strings.
