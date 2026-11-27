# Email Evidence Forensic Parsing Pipeline

## Metadata
- **Source File:** `backend/app/forensic/email_parser.py`
- **Symbol / Function:** `parse_eml_bytes(eml_bytes, evidence_id, case_id, uploaded_at_str)`
- **Line Range:** Lines 15–88
- **Primary Purpose:** Parses raw RFC 822 / RFC 5322 byte streams into structural email components, envelope headers, and MIME body parts.

---

## Technical Explanation
Employs Python's BytesParser with policy.default to safely decode UTF-8 and legacy encodings. Inspects multipart message trees recursively with msg.walk(), isolating text/plain and text/html payloads while routing attachments to attachment_analyzer.

---

## Forensic Significance
Converts opaque raw byte streams into deterministic forensic artifacts without executing scripts or triggering external web beacons/trackers.

---

## Actual Source Code Listing (Lines 15–88)
```python
  15 | def parse_eml_bytes(eml_bytes: bytes, evidence_id: str, case_id: str, uploaded_at_str: str) -> Dict[str, Any]:
  16 |     """
  17 |     Complete forensic parsing pipeline for raw .eml evidence bytes.
  18 |     Extracts headers, bodies, attachments, routing paths, indicators, and risk score.
  19 |     """
  20 |     msg = BytesParser(policy=policy.default).parsebytes(eml_bytes)
  21 | 
  22 |     # Basic Envelope & Address Info
  23 |     from_raw = msg.get('From', '') or ''
  24 |     to_raw = msg.get('To', '') or ''
  25 |     cc_raw = msg.get('Cc', '') or ''
  26 |     bcc_raw = msg.get('Bcc', '') or ''
  27 |     reply_to_raw = msg.get('Reply-To', '') or ''
  28 |     subject = msg.get('Subject', '(No Subject)') or '(No Subject)'
  29 |     date_str = msg.get('Date', '') or ''
  30 |     message_id = msg.get('Message-ID', '') or ''
  31 |     return_path = msg.get('Return-Path', '') or ''
  32 |     auth_results = msg.get('Authentication-Results', '') or ''
  33 |     dkim_sig = msg.get('DKIM-Signature', '') or ''
  34 |     received_spf = msg.get('Received-SPF', '') or ''
  35 |     user_agent = msg.get('User-Agent', '') or ''
  36 |     x_mailer = msg.get('X-Mailer', '') or ''
  37 |     content_type = msg.get('Content-Type', '') or ''
  38 | 
  39 |     from_domain = extract_domain_from_email_or_url(from_raw) if from_raw else None
  40 |     reply_to_domain = extract_domain_from_email_or_url(reply_to_raw) if reply_to_raw else None
  41 | 
  42 |     # Parse Recipients
  43 |     to_addresses = [addr.strip() for addr in to_raw.split(',') if addr.strip()]
  44 |     cc_addresses = [addr.strip() for addr in cc_raw.split(',') if addr.strip()]
  45 |     bcc_addresses = [addr.strip() for addr in bcc_raw.split(',') if addr.strip()]
  46 | 
  47 |     # Extract Body Parts & Attachments
  48 |     body_plain_parts = []
  49 |     body_html_parts = []
  50 |     attachments = []
  51 |     parts_count = 0
  52 | 
  53 |     if msg.is_multipart():
  54 |         for part in msg.walk():
  55 |             parts_count += 1
  56 |             part_content_type = part.get_content_type()
  57 |             part_disposition = str(part.get('Content-Disposition', ''))
  58 |             filename = part.get_filename()
  59 | 
  60 |             if filename or 'attachment' in part_disposition.lower():
  61 |                 payload = part.get_payload(decode=True) or b''
  62 |                 att_info = analyze_attachment_data(filename or "unnamed_attachment", payload, part_content_type)
  63 |                 att_info["attachment_id"] = f"ATT-{uuid.uuid4().hex[:8].upper()}"
  64 |                 att_info["evidence_id"] = evidence_id
  65 |                 att_info["content_disposition"] = part_disposition
  66 |                 attachments.append(att_info)
  67 |             elif part_content_type == 'text/plain':
  68 |                 payload = part.get_payload(decode=True)
  69 |                 if payload:
  70 |                     body_plain_parts.append(payload.decode(part.get_content_charset() or 'utf-8', errors='replace'))
  71 |             elif part_content_type == 'text/html':
  72 |                 payload = part.get_payload(decode=True)
  73 |                 if payload:
  74 |                     body_html_parts.append(payload.decode(part.get_content_charset() or 'utf-8', errors='replace'))
  75 |     else:
  76 |         parts_count = 1
  77 |         main_type = msg.get_content_type()
  78 |         payload = msg.get_payload(decode=True) or b''
  79 |         charset = msg.get_content_charset() or 'utf-8'
  80 |         text_content = payload.decode(charset, errors='replace')
  81 |         if main_type == 'text/html':
  82 |             body_html_parts.append(text_content)
  83 |         else:
  84 |             body_plain_parts.append(text_content)
  85 | 
  86 |     body_plain = "\n\n".join(body_plain_parts)
  87 |     body_html = "\n\n".join(body_html_parts)
  88 | 
```
