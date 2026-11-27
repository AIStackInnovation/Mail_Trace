# MAILTRACE — Email Parser Documentation

## Module Overview
- **File:** `backend/app/forensic/email_parser.py`
- **Primary Function:** `parse_eml_bytes(eml_bytes: bytes, evidence_id: str, case_id: str, uploaded_at_str: str) -> Dict[str, Any]`
- **RFC Standards:** RFC 822 (Standard for ARPA Internet Text Messages), RFC 2045-2049 (MIME), RFC 5322 (Internet Message Format).

---

## Technical Capabilities
1. **Header Parsing:** Uses Python standard library's `email.parser.BytesParser(policy=policy.default)` to extract standard envelope headers (`From`, `To`, `Cc`, `Bcc`, `Reply-To`, `Subject`, `Date`, `Message-ID`, `Return-Path`, `Authentication-Results`, `DKIM-Signature`, `Received-SPF`, `User-Agent`, `X-Mailer`, `Content-Type`).
2. **Multipart Message Traversal:** Handles nested MIME trees via `msg.walk()`. Iterates recursively through message containers (e.g. `multipart/mixed`, `multipart/alternative`, `multipart/related`).
3. **Body Separation:**
   - Detects `text/plain` payloads and decodes using the declared charset (defaulting to UTF-8 with `errors='replace'`).
   - Detects `text/html` payloads and decodes cleanly without script execution.
4. **Attachment Extraction:** Inspects `Content-Disposition` headers and filenames. Automatically routes attachments to `attachment_analyzer.analyze_attachment_data()` for hashing and signature verification.
5. **Character Encoding Safety:** Protects against malformed encoding crashes by employing replacement character substitution (`errors='replace'`).

---

## Representative Source Code (Lines 15–88)
```python
def parse_eml_bytes(eml_bytes: bytes, evidence_id: str, case_id: str, uploaded_at_str: str) -> Dict[str, Any]:
    msg = BytesParser(policy=policy.default).parsebytes(eml_bytes)

    # Basic Envelope & Address Info
    from_raw = msg.get('From', '') or ''
    to_raw = msg.get('To', '') or ''
    cc_raw = msg.get('Cc', '') or ''
    bcc_raw = msg.get('Bcc', '') or ''
    reply_to_raw = msg.get('Reply-To', '') or ''
    subject = msg.get('Subject', '(No Subject)') or '(No Subject)'
    date_str = msg.get('Date', '') or ''
    message_id = msg.get('Message-ID', '') or ''
    return_path = msg.get('Return-Path', '') or ''
    auth_results = msg.get('Authentication-Results', '') or ''
    dkim_sig = msg.get('DKIM-Signature', '') or ''
    received_spf = msg.get('Received-SPF', '') or ''
    user_agent = msg.get('User-Agent', '') or ''
    x_mailer = msg.get('X-Mailer', '') or ''
    content_type = msg.get('Content-Type', '') or ''

    from_domain = extract_domain_from_email_or_url(from_raw) if from_raw else None
    reply_to_domain = extract_domain_from_email_or_url(reply_to_raw) if reply_to_raw else None

    # Parse Recipients
    to_addresses = [addr.strip() for addr in to_raw.split(',') if addr.strip()]
    cc_addresses = [addr.strip() for addr in cc_raw.split(',') if addr.strip()]
    bcc_addresses = [addr.strip() for addr in bcc_raw.split(',') if addr.strip()]

    # Extract Body Parts & Attachments
    body_plain_parts = []
    body_html_parts = []
    attachments = []
    parts_count = 0

    if msg.is_multipart():
        for part in msg.walk():
            parts_count += 1
            part_content_type = part.get_content_type()
            part_disposition = str(part.get('Content-Disposition', ''))
            filename = part.get_filename()

            if filename or 'attachment' in part_disposition.lower():
                payload = part.get_payload(decode=True) or b''
                att_info = analyze_attachment_data(filename or "unnamed_attachment", payload, part_content_type)
                att_info["attachment_id"] = f"ATT-{uuid.uuid4().hex[:8].upper()}"
                att_info["evidence_id"] = evidence_id
                att_info["content_disposition"] = part_disposition
                attachments.append(att_info)
            elif part_content_type == 'text/plain':
                payload = part.get_payload(decode=True)
                if payload:
                    body_plain_parts.append(payload.decode(part.get_content_charset() or 'utf-8', errors='replace'))
            elif part_content_type == 'text/html':
                payload = part.get_payload(decode=True)
                if payload:
                    body_html_parts.append(payload.decode(part.get_content_charset() or 'utf-8', errors='replace'))
    else:
        parts_count = 1
        main_type = msg.get_content_type()
        payload = msg.get_payload(decode=True) or b''
        charset = msg.get_content_charset() or 'utf-8'
        text_content = payload.decode(charset, errors='replace')
        if main_type == 'text/html':
            body_html_parts.append(text_content)
        else:
            body_plain_parts.append(text_content)
```

---

## Forensic Significance & Verification
- **Air-Gapped Processing:** Parsing is performed completely locally. No DNS requests or external HTTP lookups are triggered.
- **Payload Safety:** Attachments are decoded into isolated memory buffers for hash calculation and magic byte inspection without writing executable files to user-executable directories.
- **Authentic Screenshot Reference:** Figure 5.5 (`05_email_parsing.png`) displays the extracted email content and body in the running system.
