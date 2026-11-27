# MAILTRACE — Chronological Timeline Reconstruction

## Module Overview
- **File:** `backend/app/forensic/timeline_builder.py`
- **Functions:** `normalize_date_string(date_val: Optional[str]) -> Optional[str]`, `build_investigation_timeline(...) -> List[Dict[str, Any]]`

---

## Timeline Event Structure
The timeline engine unifies temporal markers across four distinct categories into an unbroken chronological sequence:

1. **Email Message Origination (`email_date`):** Extracted from the `Date` header. Represents the client-side composition timestamp.
2. **MTA Relay Transfers (`routing_hop`):** Extracted from each `Received` header in hop order (Hop 1 through Hop N).
3. **Forensic Evidence Acquisition (`evidence_upload`):** Timestamp recorded when the investigator ingests the `.eml` file into MAILTRACE.
4. **Automated Analysis Completed (`analysis`):** Timestamp when the analytical engine finishes rule evaluation and hash generation.

---

## Actual Timeline Sequence for Demonstration Case `EV-A17706BD`

| Event ID | Normalized Timestamp | Event Title | Event Description | Source |
|---|---|---|---|---|
| **EVT-001** | `2026-08-11 14:14:50 +0000` | Email Message Origination | Message composed and timestamped by sending client | Date Header |
| **EVT-002** | `2026-08-11 14:15:00 +0000` | MTA Relay Transfer (Hop 1) | Transferred from `dialup-node.isp.test` to `client-gateway.proxy.test` [Observed IP: `203.0.113.12`] | Received Header #1 |
| **EVT-003** | `2026-08-11 14:15:05 +0000` | MTA Relay Transfer (Hop 2) | Transferred from `client-gateway.proxy.test` to `bot-node.darkrelay.test` [Observed IP: `198.51.100.222`] | Received Header #2 |
| **EVT-004** | `2026-08-11 14:15:10 +0000` | MTA Relay Transfer (Hop 3) | Transferred from `bot-node.darkrelay.test` to `unknown-origin.net` [Observed IP: `198.51.100.99`] | Received Header #3 |
| **EVT-005** | `2026-08-11 14:15:18 +0000` | MTA Relay Transfer (Hop 4) | Transferred from `unknown-origin.net` to `relay-host.suspicious-net.test` [Observed IP: `192.0.2.144`] | Received Header #4 |
| **EVT-006** | `2026-08-11 14:15:22 +0000` | MTA Relay Transfer (Hop 5) | Transferred from `relay-host.suspicious-net.test` to `mx.receiver-corp.test` [Observed IP: `203.0.113.88`] | Received Header #5 |
| **EVT-007** | `2026-09-28 16:34:08 UTC` | Forensic Evidence Acquisition | EML evidence ingested into MailTrace and cryptographic hash generated | Investigator Ingestion |
| **EVT-008** | `2026-09-28 16:34:08 UTC` | Automated Analysis Completed | Headers, attachments, routing chain, and rule heuristics processed | MailTrace Engine |

- **Screenshot Reference:** Figure 5.16 (`16_timeline.png`).
