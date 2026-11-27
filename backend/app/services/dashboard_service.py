from typing import Dict, Any, List
from collections import Counter

def get_dashboard_statistics(db) -> Dict[str, Any]:
    total_cases = db.cases.count_documents({})
    emails_analyzed = db.emails.count_documents({})
    attachments_analyzed = db.attachments.count_documents({})
    total_indicators = db.indicators.count_documents({})

    all_emails = list(db.emails.find({}, {"_id": 0, "from_address": 1, "from_domain": 1}))
    unique_senders = len(set(e.get("from_address") for e in all_emails if e.get("from_address")))
    unique_domains = len(set(e.get("from_domain") for e in all_emails if e.get("from_domain")))

    # Top sender domains
    domains_list = [e.get("from_domain") for e in all_emails if e.get("from_domain")]
    domain_counts = Counter(domains_list).most_common(5)
    top_sender_domains = [{"domain": d, "count": c} for d, c in domain_counts]

    # Attachment types
    all_attachments = list(db.attachments.find({}, {"_id": 0, "detected_type": 1, "file_extension": 1}))
    att_types = [a.get("detected_type") or a.get("file_extension", "other") for a in all_attachments]
    att_counts = Counter(att_types).most_common(6)
    attachment_types = [{"name": name, "value": count} for name, count in att_counts]

    # Severity distribution
    all_investigations = list(db.investigations.find({}, {"_id": 0, "severity": 1, "risk_score": 1, "case_id": 1, "evidence_id": 1, "created_at": 1}))
    sev_counter = Counter([inv.get("severity", "Low") for inv in all_investigations])
    severity_distribution = {
        "Low": sev_counter.get("Low", 0),
        "Moderate": sev_counter.get("Moderate", 0),
        "High": sev_counter.get("High", 0),
        "Critical": sev_counter.get("Critical", 0)
    }

    # Recent investigations (last 10)
    recent_invs = []
    for inv in sorted(all_investigations, key=lambda x: x.get("created_at", ""), reverse=True)[:10]:
        case = db.cases.find_one({"case_id": inv.get("case_id")}, {"_id": 0})
        ev = db.evidence.find_one({"evidence_id": inv.get("evidence_id")}, {"_id": 0})
        em = db.emails.find_one({"evidence_id": inv.get("evidence_id")}, {"_id": 0})
        
        recent_invs.append({
            "case_id": inv.get("case_id"),
            "case_name": case.get("case_name") if case else "Investigation Case",
            "evidence_id": inv.get("evidence_id"),
            "filename": ev.get("filename") if ev else "evidence.eml",
            "subject": em.get("subject") if em else "(No Subject)",
            "sender": em.get("from_address") if em else "Unknown",
            "risk_score": inv.get("risk_score", 0),
            "severity": inv.get("severity", "Low"),
            "date_analyzed": inv.get("created_at")
        })

    return {
        "total_cases": total_cases,
        "emails_analyzed": emails_analyzed,
        "attachments_analyzed": attachments_analyzed,
        "total_indicators": total_indicators,
        "unique_senders": unique_senders,
        "unique_domains": unique_domains,
        "recent_investigations": recent_invs,
        "severity_distribution": severity_distribution,
        "top_sender_domains": top_sender_domains,
        "attachment_types": attachment_types
    }
