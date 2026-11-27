from typing import List, Dict, Any, Optional
from datetime import datetime
from email.utils import parsedate_to_datetime

def normalize_date_string(date_val: Optional[str]) -> Optional[str]:
    if not date_val:
        return None
    try:
        dt = parsedate_to_datetime(date_val)
        return dt.strftime("%Y-%m-%d %H:%M:%S %z")
    except Exception:
        return date_val.strip()

def build_investigation_timeline(
    email_date_str: Optional[str],
    routing_hops: List[Dict[str, Any]],
    uploaded_at_str: str,
    analyzed_at_str: Optional[str] = None
) -> List[Dict[str, Any]]:
    """
    Constructs a sequential, chronological forensic event timeline 
    from email generation, server hops, upload, and analysis.
    """
    timeline = []
    order_idx = 1

    # Event 1: Email Origination Date
    if email_date_str:
        timeline.append({
            "event_id": f"EVT-{order_idx:03d}",
            "timestamp": normalize_date_string(email_date_str) or email_date_str,
            "title": "Email Message Origination",
            "description": "Message was composed and timestamped by the sending client.",
            "category": "email_date",
            "source": "Date Header",
            "order": order_idx
        })
        order_idx += 1

    # Events for each routing hop
    for hop in routing_hops:
        hop_num = hop.get("hop_number", 1)
        raw_time = hop.get("timestamp")
        norm_time = normalize_date_string(raw_time) if raw_time else "Timestamp recorded in relay header"
        from_h = hop.get("from_host", "Unknown")
        by_h = hop.get("by_host", "Relay")
        ip = hop.get("observed_ip")
        ip_info = f" [Observed IP: {ip}]" if ip else ""
        
        timeline.append({
            "event_id": f"EVT-{order_idx:03d}",
            "timestamp": norm_time,
            "title": f"MTA Relay Transfer (Hop {hop_num})",
            "description": f"Transferred from '{from_h}' to '{by_h}'{ip_info}.",
            "category": "routing_hop",
            "source": f"Received Header #{hop_num}",
            "order": order_idx
        })
        order_idx += 1

    # Event: Evidence Acquisition / Upload
    timeline.append({
        "event_id": f"EVT-{order_idx:03d}",
        "timestamp": uploaded_at_str,
        "title": "Forensic Evidence Acquisition",
        "description": "EML evidence file ingested into MailTrace and cryptographic hash generated.",
        "category": "evidence_upload",
        "source": "Investigator Ingestion",
        "order": order_idx
    })
    order_idx += 1

    # Event: Analysis Completion
    if analyzed_at_str:
        timeline.append({
            "event_id": f"EVT-{order_idx:03d}",
            "timestamp": analyzed_at_str,
            "title": "Automated Forensic Analysis Completed",
            "description": "Headers, attachments, routing chain, and rule heuristics processed.",
            "category": "analysis",
            "source": "MailTrace Engine",
            "order": order_idx
        })

    return timeline
