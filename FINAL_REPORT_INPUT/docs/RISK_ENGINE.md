# MAILTRACE — Risk Engine & Heuristic Scoring

## Module Overview
- **File:** `backend/app/forensic/risk_engine.py`
- **Function:** `calculate_risk_score(indicators: List[Dict[str, Any]]) -> Dict[str, Any]`

---

## Risk Calculation Methodology
MAILTRACE employs a **transparent, additive scoring model** designed specifically for forensic auditability:
1. Every triggered indicator contributes an integer point score (10, 15, 20, or 25 points).
2. The total raw score is summed: $\text{Raw Score} = \sum \text{points}_i$.
3. The final score is strictly clamped to a 0–100 integer scale:
   $$\text{Total Score} = \min(100, \max(0, \text{Raw Score}))$$
4. Severity tiers are mapped according to standardized thresholds:
   - **Low Severity:** $0 \le \text{Score} \le 20$ (Green)
   - **Moderate Severity:** $21 \le \text{Score} \le 50$ (Amber)
   - **High Severity:** $51 \le \text{Score} \le 75$ (Orange)
   - **Critical Severity:** $76 \le \text{Score} \le 100$ (Red)

---

## Heuristic Weighting Distribution

| Indicator Rule ID | Indicator Description | Point Weight | Severity Tier |
|---|---|---|---|
| **RULE-01** | Reply-To Address Mismatch | +20 | Medium |
| **RULE-02** | Cross-Domain Reply Routing | +20 | Medium |
| **RULE-03** | Potentially Dangerous Attachment Extension | +25 | High |
| **RULE-04** | Attachment Extension vs Content Mismatch | +25 | High |
| **RULE-05** | Authentication Metadata Unavailable | +10 | Low |
| **RULE-06** | Elevated Relay Transit Hop Count (>= 5) | +10 | Low |
| **RULE-07** | Urgency / Social-Engineering Trigger | +15 | Medium |
| **Theoretical Maximum**| All 7 Rules Triggered | **125 (Capped at 100)**| **Critical** |

---

## Actual Scoring Breakdown: `suspicious_email.eml`
In the demonstration case **CASE-F58B64**:
- RULE-01: Reply-To Address Mismatch = 20 pts
- RULE-02: Cross-Domain Reply Routing = 20 pts
- RULE-03: Potentially Dangerous Attachment (.exe) = 25 pts
- RULE-05: Authentication Metadata Absent = 10 pts
- RULE-06: Elevated Relay Hop Count (5 hops) = 10 pts
- RULE-07: Urgency Keywords (6 detected) = 15 pts
- **Raw Sum:** $20 + 20 + 25 + 10 + 10 + 15 = 100$ points.
- **Final Assigned Score:** **100 / 100 (Critical Severity)**.

---

## Mandatory Forensic Disclaimer
The MAILTRACE risk score is a heuristic investigative prioritization aid. It does NOT constitute:
- A definitive judicial or legal verdict.
- Conclusive proof of malicious intent.
- Proof of the physical identity of the sender.
- A guarantee of absolute safety when score is 0.

- **Screenshot Reference:** Figure 5.15 (`15_risk_score.png`).
