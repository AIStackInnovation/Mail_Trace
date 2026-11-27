# Additive Bounded Risk Scoring Engine

## Metadata
- **Source File:** `backend/app/forensic/risk_engine.py`
- **Symbol / Function:** `calculate_risk_score(indicators)`
- **Line Range:** Lines 3–37
- **Primary Purpose:** Computes a cumulative risk score bounded strictly between 0 and 100 with clear severity classifications.

---

## Technical Explanation
Sums the scores of triggered indicators, clips to [0, 100], and maps to severity tiers: Low (0-20), Moderate (21-50), High (51-75), and Critical (76-100). Emits an itemized score factor breakdown.

---

## Forensic Significance
Serves as a heuristic prioritization and triage aid for forensic examiners without asserting definitive legal or malicious verdicts.

---

## Actual Source Code Listing (Lines 3–37)
```python
   3 | def calculate_risk_score(indicators: List[Dict[str, Any]]) -> Dict[str, Any]:
   4 |     """
   5 |     Computes a transparent additive risk score bounded strictly between 0 and 100.
   6 |     Produces score factor explanations.
   7 |     """
   8 |     total_score = sum(ind.get("score", 0) for ind in indicators)
   9 |     # Cap maximum score at 100
  10 |     bounded_score = min(100, max(0, total_score))
  11 | 
  12 |     if bounded_score <= 20:
  13 |         severity = "Low"
  14 |     elif bounded_score <= 50:
  15 |         severity = "Moderate"
  16 |     elif bounded_score <= 75:
  17 |         severity = "High"
  18 |     else:
  19 |         severity = "Critical"
  20 | 
  21 |     breakdown = [
  22 |         {
  23 |             "rule_id": ind["rule_id"],
  24 |             "name": ind["name"],
  25 |             "points": ind["score"],
  26 |             "severity": ind["severity"]
  27 |         }
  28 |         for ind in indicators
  29 |     ]
  30 | 
  31 |     return {
  32 |         "total_score": bounded_score,
  33 |         "severity": severity,
  34 |         "score_breakdown": breakdown,
  35 |         "methodology": "Rule-Based Investigation Risk Score (Transparent Heuristics)"
  36 |     }
```
