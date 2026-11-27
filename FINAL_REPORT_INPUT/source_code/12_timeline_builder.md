# Chronological Forensic Timeline Construction

## Metadata
- **Source File:** `backend/app/forensic/timeline_builder.py`
- **Symbol / Function:** `build_investigation_timeline()`
- **Line Range:** Lines 14–86
- **Primary Purpose:** Assembles a unified chronological timeline from message origination, relay transit hops, evidence upload, and analysis.

---

## Technical Explanation
Normalizes RFC 2822 date formats into ISO standard timestamps using email.utils.parsedate_to_datetime. Chains message origination, each MTA hop in sequential order, investigator evidence ingestion, and automated engine analysis.

---

## Forensic Significance
Reconstructs the temporal sequence of events required for forensic reporting, correlating transmission delays and MTA traversal times.

---

## Actual Source Code Listing (Lines 14–86)
```python
  14 | def build_investigation_timeline(
  15 |     email_date_str: Optional[str],
  16 |     routing_hops: List[Dict[str, Any]],
  17 |     uploaded_at_str: str,
  18 |     analyzed_at_str: Optional[str] = None
  19 | ) -> List[Dict[str, Any]]:
  20 |     """
  21 |     Constructs a sequential, chronological forensic event timeline 
  22 |     from email generation, server hops, upload, and analysis.
  23 |     """
  24 |     timeline = []
  25 |     order_idx = 1
  26 | 
  27 |     # Event 1: Email Origination Date
  28 |     if email_date_str:
  29 |         timeline.append({
  30 |             "event_id": f"EVT-{order_idx:03d}",
  31 |             "timestamp": normalize_date_string(email_date_str) or email_date_str,
  32 |             "title": "Email Message Origination",
  33 |             "description": "Message was composed and timestamped by the sending client.",
  34 |             "category": "email_date",
  35 |             "source": "Date Header",
  36 |             "order": order_idx
  37 |         })
  38 |         order_idx += 1
  39 | 
  40 |     # Events for each routing hop
  41 |     for hop in routing_hops:
  42 |         hop_num = hop.get("hop_number", 1)
  43 |         raw_time = hop.get("timestamp")
  44 |         norm_time = normalize_date_string(raw_time) if raw_time else "Timestamp recorded in relay header"
  45 |         from_h = hop.get("from_host", "Unknown")
  46 |         by_h = hop.get("by_host", "Relay")
  47 |         ip = hop.get("observed_ip")
  48 |         ip_info = f" [Observed IP: {ip}]" if ip else ""
  49 |         
  50 |         timeline.append({
  51 |             "event_id": f"EVT-{order_idx:03d}",
  52 |             "timestamp": norm_time,
  53 |             "title": f"MTA Relay Transfer (Hop {hop_num})",
  54 |             "description": f"Transferred from '{from_h}' to '{by_h}'{ip_info}.",
  55 |             "category": "routing_hop",
  56 |             "source": f"Received Header #{hop_num}",
  57 |             "order": order_idx
  58 |         })
  59 |         order_idx += 1
  60 | 
  61 |     # Event: Evidence Acquisition / Upload
  62 |     timeline.append({
  63 |         "event_id": f"EVT-{order_idx:03d}",
  64 |         "timestamp": uploaded_at_str,
  65 |         "title": "Forensic Evidence Acquisition",
  66 |         "description": "EML evidence file ingested into MailTrace and cryptographic hash generated.",
  67 |         "category": "evidence_upload",
  68 |         "source": "Investigator Ingestion",
  69 |         "order": order_idx
  70 |     })
  71 |     order_idx += 1
  72 | 
  73 |     # Event: Analysis Completion
  74 |     if analyzed_at_str:
  75 |         timeline.append({
  76 |             "event_id": f"EVT-{order_idx:03d}",
  77 |             "timestamp": analyzed_at_str,
  78 |             "title": "Automated Forensic Analysis Completed",
  79 |             "description": "Headers, attachments, routing chain, and rule heuristics processed.",
  80 |             "category": "analysis",
  81 |             "source": "MailTrace Engine",
  82 |             "order": order_idx
  83 |         })
  84 | 
  85 |     return timeline
```
