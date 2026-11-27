import email
from email import policy
from email.parser import BytesParser
from typing import Dict, Any, List, Optional
import uuid

from app.forensic.body_analyzer import extract_domain_from_email_or_url, analyze_body_content
from app.forensic.header_analyzer import analyze_headers
from app.forensic.routing_analyzer import analyze_routing_path
from app.forensic.attachment_analyzer import analyze_attachment_data
from app.forensic.indicator_engine import evaluate_forensic_indicators
from app.forensic.risk_engine import calculate_risk_score
from app.forensic.timeline_builder import build_investigation_timeline

def parse_eml_bytes(eml_bytes: bytes, evidence_id: str, case_id: str, uploaded_at_str: str) -> Dict[str, Any]:
    """
    Complete forensic parsing pipeline for raw .eml evidence bytes.
    Extracts headers, bodies, attachments, routing paths, indicators, and risk score.
    """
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

    body_plain = "\n\n".join(body_plain_parts)
    body_html = "\n\n".join(body_html_parts)

    # Body Analysis (URLs, Emails, Urgency Keywords)
    body_analysis = analyze_body_content(body_plain or body_html)

    # Header Analysis
    raw_headers = msg.raw_items() if hasattr(msg, 'raw_items') else msg.items()
    headers_analyzed = analyze_headers(raw_headers)

    # Routing Analysis (from Received headers)
    received_headers = msg.get_all('Received', [])
    routing_hops = analyze_routing_path(received_headers)

    # Heuristic Indicators & Risk Engine
    headers_dict = {k.lower(): v for k, v in msg.items()}
    indicators = evaluate_forensic_indicators(
        from_address=from_raw,
        from_domain=from_domain,
        reply_to=reply_to_raw,
        reply_to_domain=reply_to_domain,
        attachments=attachments,
        headers_dict=headers_dict,
        routing_hops=routing_hops,
        suspicious_keywords=body_analysis.get("suspicious_keywords", [])
    )

    risk_score = calculate_risk_score(indicators)

    # Timeline Construction
    timeline = build_investigation_timeline(
        email_date_str=date_str,
        routing_hops=routing_hops,
        uploaded_at_str=uploaded_at_str,
        analyzed_at_str=uploaded_at_str
    )

    # Forensic Summary Findings
    findings_sentences = [
        f"Analyzed email '{subject}' originating from '{from_raw}'.",
        f"Assigned Risk Score is {risk_score['total_score']}/100 ({risk_score['severity']} Severity) across {len(indicators)} heuristic indicators.",
        f"Identified {len(attachments)} attachment(s) and reconstructed {len(routing_hops)} mail transfer hop(s)."
    ]
    if any(att.get("is_extension_mismatch") for att in attachments):
        findings_sentences.append("ALERT: Detected attachment signature/extension mismatch.")
    if reply_to_raw and reply_to_raw != from_raw:
        findings_sentences.append("NOTE: Reply-To address redirects replies away from the sender address.")

    summary_findings = " ".join(findings_sentences)

    email_detail = {
        "evidence_id": evidence_id,
        "case_id": case_id,
        "from_address": from_raw,
        "from_domain": from_domain,
        "to_addresses": to_addresses,
        "cc_addresses": cc_addresses,
        "bcc_addresses": bcc_addresses,
        "reply_to": reply_to_raw,
        "reply_to_domain": reply_to_domain,
        "subject": subject,
        "date_str": date_str,
        "message_id": message_id,
        "return_path": return_path,
        "authentication_results": auth_results,
        "dkim_signature": dkim_sig,
        "received_spf": received_spf,
        "user_agent": user_agent,
        "x_mailer": x_mailer,
        "content_type": content_type,
        "body_plain": body_plain,
        "body_html_sanitized": body_html,
        "is_multipart": msg.is_multipart(),
        "parts_count": parts_count
    }

    return {
        "email": email_detail,
        "headers": headers_analyzed,
        "routing": routing_hops,
        "attachments": attachments,
        "indicators": indicators,
        "risk_score": risk_score,
        "timeline": timeline,
        "body_analysis": body_analysis,
        "summary_findings": summary_findings
    }
