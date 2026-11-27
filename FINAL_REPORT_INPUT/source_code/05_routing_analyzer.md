# Email Routing Reconstruction and IP Extraction

## Metadata
- **Source File:** `backend/app/forensic/routing_analyzer.py`
- **Symbol / Function:** `parse_single_received_header(), analyze_routing_path()`
- **Line Range:** Lines 11–64
- **Primary Purpose:** Deconstructs hop-by-hop Received headers and chronologically reconstructs the mail transmission path.

---

## Technical Explanation
Reverses the standard MIME reverse-chronological header stack so Hop 1 represents the sender's initial Mail Submission Agent (MSA). Uses compiled regular expressions to extract from-host, by-relay, transport protocol, timestamps, and bracketed IPv4 addresses.

---

## Forensic Significance
Provides an auditable chain of MTA relays, exposing discrepancies between the declared sender domain and the actual originating infrastructure IP.

---

## Actual Source Code Listing (Lines 11–64)
```python
  11 | def parse_single_received_header(header_value: str, hop_index: int) -> Dict[str, Any]:
  12 |     """Forensically decomposes a single 'Received' header into hops, hosts, observed IPs, and timestamps."""
  13 |     clean_val = " ".join(header_value.split())
  14 |     
  15 |     # Extract timestamp from after semicolon if available
  16 |     time_match = TIMESTAMP_SPLIT.search(clean_val)
  17 |     timestamp_str = time_match.group(1).strip() if time_match else None
  18 |     
  19 |     # Extract 'from' hostname
  20 |     from_match = FROM_PATTERN.search(clean_val)
  21 |     from_host = from_match.group(1).strip() if from_match else None
  22 |     
  23 |     # Extract 'by' hostname
  24 |     by_match = BY_PATTERN.search(clean_val)
  25 |     by_host = by_match.group(1).strip() if by_match else None
  26 |     
  27 |     # Extract protocol (ESMTP, SMTP, HTTP, etc.)
  28 |     with_match = WITH_PATTERN.search(clean_val)
  29 |     protocol = with_match.group(1).strip() if with_match else None
  30 |     
  31 |     # Extract observed IP
  32 |     ip_match = IP_PATTERN.search(clean_val)
  33 |     observed_ip = None
  34 |     if ip_match:
  35 |         observed_ip = ip_match.group(1) or ip_match.group(2)
  36 |         # Filter out obvious false positives like version numbers '1.0'
  37 |         if observed_ip and observed_ip.count('.') < 3:
  38 |             observed_ip = None
  39 | 
  40 |     return {
  41 |         "hop_number": hop_index,
  42 |         "from_host": from_host or "Originating / Unspecified Client",
  43 |         "by_host": by_host or "Receiving Relay",
  44 |         "observed_ip": observed_ip,
  45 |         "timestamp": timestamp_str,
  46 |         "protocol": protocol,
  47 |         "raw_header": clean_val
  48 |     }
  49 | 
  50 | def analyze_routing_path(received_headers: List[str]) -> List[Dict[str, Any]]:
  51 |     """
  52 |     Parses all Received headers in transit order.
  53 |     Note: In standard MIME emails, Received headers are stacked in reverse chronological order (newest at the top).
  54 |     For chronological visualization (Hop 1 = Sender -> First MTA), we reverse the list.
  55 |     """
  56 |     hops = []
  57 |     # Reverse to represent chronological forwarding: hop 1 = sender's first hop
  58 |     chronological_headers = list(reversed(received_headers))
  59 |     
  60 |     for idx, header in enumerate(chronological_headers, start=1):
  61 |         hop_info = parse_single_received_header(header, idx)
  62 |         hops.append(hop_info)
  63 |         
  64 |     return hops
```
