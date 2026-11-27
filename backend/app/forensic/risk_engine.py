from typing import List, Dict, Any

def calculate_risk_score(indicators: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    Computes a transparent additive risk score bounded strictly between 0 and 100.
    Produces score factor explanations.
    """
    total_score = sum(ind.get("score", 0) for ind in indicators)
    # Cap maximum score at 100
    bounded_score = min(100, max(0, total_score))

    if bounded_score <= 20:
        severity = "Low"
    elif bounded_score <= 50:
        severity = "Moderate"
    elif bounded_score <= 75:
        severity = "High"
    else:
        severity = "Critical"

    breakdown = [
        {
            "rule_id": ind["rule_id"],
            "name": ind["name"],
            "points": ind["score"],
            "severity": ind["severity"]
        }
        for ind in indicators
    ]

    return {
        "total_score": bounded_score,
        "severity": severity,
        "score_breakdown": breakdown,
        "methodology": "Rule-Based Investigation Risk Score (Transparent Heuristics)"
    }
