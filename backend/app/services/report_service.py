import io
import os
from pathlib import Path
from datetime import datetime
from typing import Dict, Any, List

from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether, HRFlowable
)

def generate_pdf_report(analysis_data: Dict[str, Any], case_data: Dict[str, Any], output_path: Path) -> str:
    """
    Generates a publication-grade forensic PDF report using ReportLab.
    """
    doc = SimpleDocTemplate(
        str(output_path),
        pagesize=letter,
        rightMargin=36,
        leftMargin=36,
        topMargin=36,
        bottomMargin=36
    )

    styles = getSampleStyleSheet()
    
    # Custom forensic styling
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=20,
        leading=24,
        textColor=colors.HexColor("#0f172a"),
        spaceAfter=4
    )
    subtitle_style = ParagraphStyle(
        'DocSubTitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        leading=14,
        textColor=colors.HexColor("#475569"),
        spaceAfter=15
    )
    h1_style = ParagraphStyle(
        'SectionH1',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=13,
        leading=16,
        textColor=colors.HexColor("#1e293b"),
        spaceBefore=14,
        spaceAfter=6
    )
    body_style = ParagraphStyle(
        'TableBody',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8.5,
        leading=11,
        textColor=colors.HexColor("#1e293b")
    )
    bold_body = ParagraphStyle(
        'BoldTableBody',
        parent=body_style,
        fontName='Helvetica-Bold'
    )
    mono_style = ParagraphStyle(
        'MonoBody',
        parent=styles['Normal'],
        fontName='Courier',
        fontSize=7.5,
        leading=9.5,
        textColor=colors.HexColor("#0f172a")
    )

    story = []

    # Title & Header
    story.append(Paragraph("MAILTRACE", title_style))
    story.append(Paragraph("DIGITAL EMAIL FORENSICS & INVESTIGATION REPORT", subtitle_style))
    story.append(HRFlowable(width="100%", thickness=1.5, color=colors.HexColor("#0284c7"), spaceAfter=12))

    # Section 1: Case Information
    story.append(Paragraph("1. Case Information", h1_style))
    case_table_data = [
        [Paragraph("Case ID:", bold_body), Paragraph(str(case_data.get("case_id", "N/A")), body_style),
         Paragraph("Created Date:", bold_body), Paragraph(str(case_data.get("created_at", "N/A")), body_style)],
        [Paragraph("Case Name:", bold_body), Paragraph(str(case_data.get("case_name", "N/A")), body_style),
         Paragraph("Reference #:", bold_body), Paragraph(str(case_data.get("reference_number", "N/A")), body_style)],
        [Paragraph("Investigator:", bold_body), Paragraph(str(case_data.get("investigator", "N/A")), body_style),
         Paragraph("Investigation Status:", bold_body), Paragraph(str(case_data.get("status", "Active")), body_style)],
        [Paragraph("Description:", bold_body), Paragraph(str(case_data.get("description", "None provided")), body_style), "", ""]
    ]
    t_case = Table(case_table_data, colWidths=[90, 180, 90, 180])
    t_case.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#f8fafc")),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#cbd5e1")),
        ('SPAN', (1, 3), (3, 3)),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
    ]))
    story.append(t_case)
    story.append(Spacer(1, 8))

    # Section 2: Evidence & Cryptographic Integrity
    evidence = analysis_data.get("evidence", {})
    story.append(Paragraph("2. Evidence Information & Cryptographic Integrity", h1_style))
    ev_table_data = [
        [Paragraph("Evidence ID:", bold_body), Paragraph(str(evidence.get("evidence_id", "N/A")), body_style),
         Paragraph("Original Filename:", bold_body), Paragraph(str(evidence.get("filename", "N/A")), body_style)],
        [Paragraph("File Size:", bold_body), Paragraph(f"{evidence.get('file_size', 0):,} bytes", body_style),
         Paragraph("Upload Timestamp:", bold_body), Paragraph(str(evidence.get("uploaded_at", "N/A")), body_style)],
        [Paragraph("SHA-256 Hash:", bold_body), Paragraph(str(evidence.get("sha256", "N/A")), mono_style), "", ""],
        [Paragraph("MD5 Hash:", bold_body), Paragraph(str(evidence.get("md5", "N/A")), mono_style), "", ""]
    ]
    t_ev = Table(ev_table_data, colWidths=[90, 180, 90, 180])
    t_ev.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#f8fafc")),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#cbd5e1")),
        ('SPAN', (1, 2), (3, 2)),
        ('SPAN', (1, 3), (3, 3)),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
    ]))
    story.append(t_ev)
    story.append(Spacer(1, 8))

    # Section 3: Email Overview
    email = analysis_data.get("email", {})
    story.append(Paragraph("3. Email Metadata Overview", h1_style))
    em_data = [
        [Paragraph("From:", bold_body), Paragraph(str(email.get("from_address", "N/A")), body_style)],
        [Paragraph("To:", bold_body), Paragraph(", ".join(email.get("to_addresses", [])) or "N/A", body_style)],
        [Paragraph("Reply-To:", bold_body), Paragraph(str(email.get("reply_to", "None declared")), body_style)],
        [Paragraph("Subject:", bold_body), Paragraph(str(email.get("subject", "(No Subject)")), bold_body)],
        [Paragraph("Date:", bold_body), Paragraph(str(email.get("date_str", "N/A")), body_style)],
        [Paragraph("Message-ID:", bold_body), Paragraph(str(email.get("message_id", "N/A")), mono_style)],
    ]
    t_em = Table(em_data, colWidths=[90, 450])
    t_em.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#ffffff")),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#cbd5e1")),
        ('BACKGROUND', (0,0), (0,-1), colors.HexColor("#f1f5f9")),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 3),
        ('BOTTOMPADDING', (0,0), (-1,-1), 3),
    ]))
    story.append(t_em)
    story.append(Spacer(1, 8))

    # Section 4: Risk Score & Forensic Findings
    risk = analysis_data.get("risk_score", {})
    score_val = risk.get("total_score", 0)
    sev = risk.get("severity", "Low")
    
    score_color = "#16a34a" if score_val <= 20 else ("#d97706" if score_val <= 50 else ("#ea580c" if score_val <= 75 else "#dc2626"))

    story.append(Paragraph("4. Risk Assessment & Investigation Summary", h1_style))
    summary_text = analysis_data.get("summary_findings", "Analysis completed without critical anomalies.")
    story.append(Paragraph(f"<b>Risk Score:</b> <font color='{score_color}'><b>{score_val}/100 ({sev} Severity)</b></font>", body_style))
    story.append(Paragraph(f"<b>Summary:</b> {summary_text}", body_style))
    story.append(Spacer(1, 8))

    # Section 5: Suspicious Indicators Table
    indicators = analysis_data.get("indicators", [])
    story.append(Paragraph(f"5. Rule-Based Forensic Indicators ({len(indicators)} Detected)", h1_style))
    if indicators:
        ind_rows = [[Paragraph("Rule ID", bold_body), Paragraph("Indicator Name", bold_body), Paragraph("Severity", bold_body), Paragraph("Points", bold_body), Paragraph("Technical Evidence", bold_body)]]
        for ind in indicators:
            ind_rows.append([
                Paragraph(ind.get("rule_id", ""), mono_style),
                Paragraph(ind.get("name", ""), body_style),
                Paragraph(ind.get("severity", ""), bold_body),
                Paragraph(f"+{ind.get('score', 0)}", body_style),
                Paragraph(ind.get("evidence_support", ""), body_style),
            ])
        t_ind = Table(ind_rows, colWidths=[65, 120, 55, 40, 260])
        t_ind.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#e2e8f0")),
            ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#cbd5e1")),
            ('VALIGN', (0,0), (-1,-1), 'TOP'),
            ('TOPPADDING', (0,0), (-1,-1), 3),
            ('BOTTOMPADDING', (0,0), (-1,-1), 3),
        ]))
        story.append(t_ind)
    else:
        story.append(Paragraph("No suspicious heuristic indicators triggered.", body_style))
    story.append(Spacer(1, 8))

    # Section 6: Attachment Analysis
    attachments = analysis_data.get("attachments", [])
    story.append(Paragraph(f"6. Attachment Forensic Analysis ({len(attachments)} Found)", h1_style))
    if attachments:
        att_rows = [[Paragraph("Filename", bold_body), Paragraph("Declared Type", bold_body), Paragraph("Detected Signature", bold_body), Paragraph("SHA-256", bold_body), Paragraph("Mismatch", bold_body)]]
        for att in attachments:
            mismatch_label = "YES (ALERT)" if att.get("is_extension_mismatch") else "No"
            att_rows.append([
                Paragraph(att.get("filename", ""), bold_body),
                Paragraph(att.get("mime_type", ""), body_style),
                Paragraph(att.get("detected_type", ""), body_style),
                Paragraph(att.get("sha256", "")[:28] + "...", mono_style),
                Paragraph(mismatch_label, bold_body if att.get("is_extension_mismatch") else body_style)
            ])
        t_att = Table(att_rows, colWidths=[110, 110, 110, 150, 60])
        t_att.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#e2e8f0")),
            ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#cbd5e1")),
            ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
            ('TOPPADDING', (0,0), (-1,-1), 3),
            ('BOTTOMPADDING', (0,0), (-1,-1), 3),
        ]))
        story.append(t_att)
    else:
        story.append(Paragraph("No attachments were present in the email message.", body_style))
    story.append(Spacer(1, 8))

    # Section 7: Routing Hop Chain
    routing = analysis_data.get("routing", [])
    story.append(Paragraph(f"7. Email Routing Sequence ({len(routing)} Hops Recorded)", h1_style))
    if routing:
        hop_rows = [[Paragraph("Hop", bold_body), Paragraph("From Host", bold_body), Paragraph("By Relay", bold_body), Paragraph("Observed IP", bold_body), Paragraph("Timestamp", bold_body)]]
        for hop in routing:
            hop_rows.append([
                Paragraph(f"#{hop.get('hop_number', 1)}", bold_body),
                Paragraph(hop.get("from_host", "") or "N/A", body_style),
                Paragraph(hop.get("by_host", "") or "N/A", body_style),
                Paragraph(hop.get("observed_ip", "") or "Not explicitly logged", mono_style),
                Paragraph(hop.get("timestamp", "") or "N/A", body_style),
            ])
        t_hop = Table(hop_rows, colWidths=[35, 140, 140, 105, 120])
        t_hop.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#e2e8f0")),
            ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#cbd5e1")),
            ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
            ('TOPPADDING', (0,0), (-1,-1), 3),
            ('BOTTOMPADDING', (0,0), (-1,-1), 3),
        ]))
        story.append(t_hop)
    else:
        story.append(Paragraph("No standard 'Received' headers were present.", body_style))
    story.append(Spacer(1, 10))

    # Section 8: Forensic Disclaimers & Methodology
    story.append(Paragraph("8. Forensic Limitations & Academic Disclaimer", h1_style))
    disclaimer = (
        "MailTrace analyzes technical artifacts present within the provided .eml evidence file. "
        "Email headers can be incomplete, forged, altered, or affected by upstream forwarding. "
        "IP addresses recorded in transit headers represent observed technical artifacts and do not identify "
        "a physical person's location. Heuristic indicators and risk scores serve solely as investigative aids "
        "and do not constitute definitive legal or malware verdicts."
    )
    story.append(Paragraph(disclaimer, ParagraphStyle('DiscStyle', parent=styles['Italic'], fontSize=7.5, leading=10, textColor=colors.HexColor("#64748b"))))

    # Build PDF
    doc.build(story)
    return str(output_path)
