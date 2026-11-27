# ReportLab Automated Forensic PDF Generation

## Metadata
- **Source File:** `backend/app/services/report_service.py`
- **Symbol / Function:** `generate_pdf_report(analysis_data, case_data, output_path)`
- **Line Range:** Lines 14–108
- **Primary Purpose:** Generates publication-quality, court-ready forensic PDF investigation reports.

---

## Technical Explanation
Builds a multi-section document using ReportLab SimpleDocTemplate, ParagraphStyle, Table, TableStyle, and HRFlowable. Includes case metadata, cryptographic hashes, email overview, risk score, indicator table, attachment audit, routing chain, and academic disclaimers.

---

## Forensic Significance
Produces durable, portable forensic documentation that can be submitted as evidence or presented during academic viva examination.

---

## Actual Source Code Listing (Lines 14–108)
```python
  14 | def generate_pdf_report(analysis_data: Dict[str, Any], case_data: Dict[str, Any], output_path: Path) -> str:
  15 |     """
  16 |     Generates a publication-grade forensic PDF report using ReportLab.
  17 |     """
  18 |     doc = SimpleDocTemplate(
  19 |         str(output_path),
  20 |         pagesize=letter,
  21 |         rightMargin=36,
  22 |         leftMargin=36,
  23 |         topMargin=36,
  24 |         bottomMargin=36
  25 |     )
  26 | 
  27 |     styles = getSampleStyleSheet()
  28 |     
  29 |     # Custom forensic styling
  30 |     title_style = ParagraphStyle(
  31 |         'DocTitle',
  32 |         parent=styles['Heading1'],
  33 |         fontName='Helvetica-Bold',
  34 |         fontSize=20,
  35 |         leading=24,
  36 |         textColor=colors.HexColor("#0f172a"),
  37 |         spaceAfter=4
  38 |     )
  39 |     subtitle_style = ParagraphStyle(
  40 |         'DocSubTitle',
  41 |         parent=styles['Normal'],
  42 |         fontName='Helvetica',
  43 |         fontSize=10,
  44 |         leading=14,
  45 |         textColor=colors.HexColor("#475569"),
  46 |         spaceAfter=15
  47 |     )
  48 |     h1_style = ParagraphStyle(
  49 |         'SectionH1',
  50 |         parent=styles['Heading2'],
  51 |         fontName='Helvetica-Bold',
  52 |         fontSize=13,
  53 |         leading=16,
  54 |         textColor=colors.HexColor("#1e293b"),
  55 |         spaceBefore=14,
  56 |         spaceAfter=6
  57 |     )
  58 |     body_style = ParagraphStyle(
  59 |         'TableBody',
  60 |         parent=styles['Normal'],
  61 |         fontName='Helvetica',
  62 |         fontSize=8.5,
  63 |         leading=11,
  64 |         textColor=colors.HexColor("#1e293b")
  65 |     )
  66 |     bold_body = ParagraphStyle(
  67 |         'BoldTableBody',
  68 |         parent=body_style,
  69 |         fontName='Helvetica-Bold'
  70 |     )
  71 |     mono_style = ParagraphStyle(
  72 |         'MonoBody',
  73 |         parent=styles['Normal'],
  74 |         fontName='Courier',
  75 |         fontSize=7.5,
  76 |         leading=9.5,
  77 |         textColor=colors.HexColor("#0f172a")
  78 |     )
  79 | 
  80 |     story = []
  81 | 
  82 |     # Title & Header
  83 |     story.append(Paragraph("MAILTRACE", title_style))
  84 |     story.append(Paragraph("DIGITAL EMAIL FORENSICS & INVESTIGATION REPORT", subtitle_style))
  85 |     story.append(HRFlowable(width="100%", thickness=1.5, color=colors.HexColor("#0284c7"), spaceAfter=12))
  86 | 
  87 |     # Section 1: Case Information
  88 |     story.append(Paragraph("1. Case Information", h1_style))
  89 |     case_table_data = [
  90 |         [Paragraph("Case ID:", bold_body), Paragraph(str(case_data.get("case_id", "N/A")), body_style),
  91 |          Paragraph("Created Date:", bold_body), Paragraph(str(case_data.get("created_at", "N/A")), body_style)],
  92 |         [Paragraph("Case Name:", bold_body), Paragraph(str(case_data.get("case_name", "N/A")), body_style),
  93 |          Paragraph("Reference #:", bold_body), Paragraph(str(case_data.get("reference_number", "N/A")), body_style)],
  94 |         [Paragraph("Investigator:", bold_body), Paragraph(str(case_data.get("investigator", "N/A")), body_style),
  95 |          Paragraph("Investigation Status:", bold_body), Paragraph(str(case_data.get("status", "Active")), body_style)],
  96 |         [Paragraph("Description:", bold_body), Paragraph(str(case_data.get("description", "None provided")), body_style), "", ""]
  97 |     ]
  98 |     t_case = Table(case_table_data, colWidths=[90, 180, 90, 180])
  99 |     t_case.setStyle(TableStyle([
 100 |         ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#f8fafc")),
 101 |         ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#cbd5e1")),
 102 |         ('SPAN', (1, 3), (3, 3)),
 103 |         ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
 104 |         ('TOPPADDING', (0,0), (-1,-1), 4),
 105 |         ('BOTTOMPADDING', (0,0), (-1,-1), 4),
 106 |     ]))
 107 |     story.append(t_case)
 108 |     story.append(Spacer(1, 8))
```
