# MAILTRACE — Routing Analysis & Hop Reassembly

## Module Overview
- **File:** `backend/app/forensic/routing_analyzer.py`
- **Functions:** `parse_single_received_header()`, `analyze_routing_path(received_headers: List[str]) -> List[Dict[str, Any]]`

---

## Routing Chain Reconstruction Methodology
In RFC 5322 compliance, each intermediary Mail Transfer Agent (MTA) prepends a new `Received` header to the top of the message upon accepting delivery. Consequently, raw email headers present routing hops in **reverse chronological order** (the final delivery mailbox appears at the very top, while the sender's initial hop appears at the very bottom).

To present an intuitive, chronologically sound sequence to the investigator:
1. `routing_analyzer.py` reverses the list of `Received` headers (`list(reversed(received_headers))`).
2. Hop #1 is assigned to the earliest recorded transmission (Sender -> First MTA).
3. Subsequent hops (Hop #2 .. Hop #N) trace the forwarding path through intermediate relays up to the recipient's Mail eXchanger (MX).

---

## Regular Expression Decomposition
The engine applies four pre-compiled regular expressions to extract key routing parameters without external network dependencies:
- **IP Extraction:** `re.compile(r'\[([0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3})\]|(?:\b|^)([0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3})\b')`
- **From Host:** `re.compile(r'from\s+([^\s\(\)\[\];]+)', re.IGNORECASE)`
- **By Host:** `re.compile(r'by\s+([^\s\(\)\[\];]+)', re.IGNORECASE)`
- **Protocol:** `re.compile(r'with\s+([^\s\(\)\[\];]+)', re.IGNORECASE)`
- **Timestamp:** `re.compile(r';\s*([^;]+)$')`

---

## Actual Routing Demonstration: `suspicious_email.eml`
The running system reconstructed the following 5-hop transit path:

| Hop # | From Host | By Relay Host | Observed IP | Protocol | Timestamp |
|---|---|---|---|---|---|
| **1** | `dialup-node.isp.test` | `client-gateway.proxy.test` | `203.0.113.12` | SMTP | `Tue, 11 Aug 2026 14:15:00 +0000 (UTC)` |
| **2** | `client-gateway.proxy.test` | `bot-node.darkrelay.test` | `198.51.100.222` | SMTP | `Tue, 11 Aug 2026 14:15:05 +0000 (UTC)` |
| **3** | `bot-node.darkrelay.test` | `unknown-origin.net` | `198.51.100.99` | SMTP | `Tue, 11 Aug 2026 14:15:10 +0000 (UTC)` |
| **4** | `unknown-origin.net` | `relay-host.suspicious-net.test` | `192.0.2.144` | ESMTP | `Tue, 11 Aug 2026 14:15:18 +0000 (UTC)` |
| **5** | `relay-host.suspicious-net.test` | `mx.receiver-corp.test` | `203.0.113.88` | ESMTPS | `Tue, 11 Aug 2026 14:15:22 +0000 (UTC)` |

---

## Forensic Relevance & Limitations
- **Transit Duration Analysis:** The entire traversal across 5 relays occurred within 22 seconds (from 14:15:00 to 14:15:22 UTC), indicating automated proxy routing.
- **Relay Count Anomaly:** Traversal of 5 intermediary relays exceeds routine corporate email transmission (typically 1–2 hops) and triggers **RULE-06** (+10 points).
- **Forensic Disclaimer:** IP addresses represent observed routing artifacts within technical headers. They do not constitute proof of physical geographic location or individual personal identity.
- **Screenshot References:** Figure 5.7 (`07_routing_analysis.png`) and Figure 5.9 (`09_ip_analysis.png`).
