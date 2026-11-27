import re
from typing import List, Dict, Any, Optional

# Regex patterns to safely isolate IP addresses, hostnames, and timestamps in Received headers
IP_PATTERN = re.compile(r'\[([0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3})\]|(?:\b|^)([0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3})\b')
FROM_PATTERN = re.compile(r'from\s+([^\s\(\)\[\];]+)', re.IGNORECASE)
BY_PATTERN = re.compile(r'by\s+([^\s\(\)\[\];]+)', re.IGNORECASE)
WITH_PATTERN = re.compile(r'with\s+([^\s\(\)\[\];]+)', re.IGNORECASE)
TIMESTAMP_SPLIT = re.compile(r';\s*([^;]+)$')

def parse_single_received_header(header_value: str, hop_index: int) -> Dict[str, Any]:
    """Forensically decomposes a single 'Received' header into hops, hosts, observed IPs, and timestamps."""
    clean_val = " ".join(header_value.split())
    
    # Extract timestamp from after semicolon if available
    time_match = TIMESTAMP_SPLIT.search(clean_val)
    timestamp_str = time_match.group(1).strip() if time_match else None
    
    # Extract 'from' hostname
    from_match = FROM_PATTERN.search(clean_val)
    from_host = from_match.group(1).strip() if from_match else None
    
    # Extract 'by' hostname
    by_match = BY_PATTERN.search(clean_val)
    by_host = by_match.group(1).strip() if by_match else None
    
    # Extract protocol (ESMTP, SMTP, HTTP, etc.)
    with_match = WITH_PATTERN.search(clean_val)
    protocol = with_match.group(1).strip() if with_match else None
    
    # Extract observed IP
    ip_match = IP_PATTERN.search(clean_val)
    observed_ip = None
    if ip_match:
        observed_ip = ip_match.group(1) or ip_match.group(2)
        # Filter out obvious false positives like version numbers '1.0'
        if observed_ip and observed_ip.count('.') < 3:
            observed_ip = None

    return {
        "hop_number": hop_index,
        "from_host": from_host or "Originating / Unspecified Client",
        "by_host": by_host or "Receiving Relay",
        "observed_ip": observed_ip,
        "timestamp": timestamp_str,
        "protocol": protocol,
        "raw_header": clean_val
    }

def analyze_routing_path(received_headers: List[str]) -> List[Dict[str, Any]]:
    """
    Parses all Received headers in transit order.
    Note: In standard MIME emails, Received headers are stacked in reverse chronological order (newest at the top).
    For chronological visualization (Hop 1 = Sender -> First MTA), we reverse the list.
    """
    hops = []
    # Reverse to represent chronological forwarding: hop 1 = sender's first hop
    chronological_headers = list(reversed(received_headers))
    
    for idx, header in enumerate(chronological_headers, start=1):
        hop_info = parse_single_received_header(header, idx)
        hops.append(hop_info)
        
    return hops
