import os
from pathlib import Path
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from fastapi.responses import FileResponse
from typing import List, Dict, Any, Optional

from app.database import get_db
from app.config import settings
from app.schemas.forensic_schemas import (
    FullInvestigationAnalysis, EvidenceMetadata, HeaderDetail, 
    RoutingHop, AttachmentDetail, IndicatorDetail, TimelineEvent, EmailForensicDetail
)
from app.services.evidence_service import (
    process_evidence_upload, get_evidence_by_id, 
    get_case_evidence_list, get_investigation_by_evidence_id
)
from app.services.case_service import get_case_by_id
from app.services.report_service import generate_pdf_report

router = APIRouter(prefix="/evidence", tags=["Evidence & Forensics"])

@router.post("/upload", response_model=FullInvestigationAnalysis, status_code=status.HTTP_201_CREATED)
async def upload_eml_evidence(
    case_id: str = Form(...),
    file: UploadFile = File(...),
    db = Depends(get_db)
):
    # Validate Case existence
    case = get_case_by_id(db, case_id)
    if not case:
        raise HTTPException(status_code=404, detail=f"Case with ID '{case_id}' does not exist.")

    # Validate filename & extension
    if not file.filename.lower().endswith(('.eml', '.msg', '.txt')):
        raise HTTPException(
            status_code=400, 
            detail="Invalid evidence format. Please upload an RFC 822 .eml evidence file."
        )

    content = await file.read()
    max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
    if len(content) > max_bytes:
        raise HTTPException(
            status_code=400, 
            detail=f"Evidence file exceeds maximum allowed upload size of {settings.MAX_UPLOAD_SIZE_MB}MB."
        )

    try:
        analysis_result = process_evidence_upload(
            db=db,
            case_id=case_id,
            filename=file.filename,
            file_bytes=content
        )
        return analysis_result
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Forensic parsing pipeline encountered an error: {str(e)}"
        )

@router.get("/case/{case_id}", response_model=List[EvidenceMetadata])
def list_case_evidence(case_id: str, db = Depends(get_db)):
    return get_case_evidence_list(db, case_id)

@router.get("/{evidence_id}", response_model=EvidenceMetadata)
def get_evidence_metadata(evidence_id: str, db = Depends(get_db)):
    ev = get_evidence_by_id(db, evidence_id)
    if not ev:
        raise HTTPException(status_code=404, detail=f"Evidence '{evidence_id}' not found.")
    return ev

@router.get("/{evidence_id}/analysis", response_model=FullInvestigationAnalysis)
def get_full_analysis(evidence_id: str, db = Depends(get_db)):
    inv = get_investigation_by_evidence_id(db, evidence_id)
    if not inv:
        raise HTTPException(status_code=404, detail=f"No forensic investigation analysis found for '{evidence_id}'.")
    return inv

@router.get("/{evidence_id}/email", response_model=EmailForensicDetail)
def get_email_details(evidence_id: str, db = Depends(get_db)):
    inv = get_investigation_by_evidence_id(db, evidence_id)
    if not inv:
        raise HTTPException(status_code=404, detail=f"Evidence '{evidence_id}' not found.")
    return inv["email"]

@router.get("/{evidence_id}/headers", response_model=List[HeaderDetail])
def get_header_analysis(evidence_id: str, db = Depends(get_db)):
    inv = get_investigation_by_evidence_id(db, evidence_id)
    if not inv:
        raise HTTPException(status_code=404, detail=f"Evidence '{evidence_id}' not found.")
    return inv["headers"]

@router.get("/{evidence_id}/attachments", response_model=List[AttachmentDetail])
def get_attachment_analysis(evidence_id: str, db = Depends(get_db)):
    inv = get_investigation_by_evidence_id(db, evidence_id)
    if not inv:
        raise HTTPException(status_code=404, detail=f"Evidence '{evidence_id}' not found.")
    return inv["attachments"]

@router.get("/{evidence_id}/timeline", response_model=List[TimelineEvent])
def get_timeline_analysis(evidence_id: str, db = Depends(get_db)):
    inv = get_investigation_by_evidence_id(db, evidence_id)
    if not inv:
        raise HTTPException(status_code=404, detail=f"Evidence '{evidence_id}' not found.")
    return inv["timeline"]

@router.get("/{evidence_id}/indicators", response_model=List[IndicatorDetail])
def get_indicator_analysis(evidence_id: str, db = Depends(get_db)):
    inv = get_investigation_by_evidence_id(db, evidence_id)
    if not inv:
        raise HTTPException(status_code=404, detail=f"Evidence '{evidence_id}' not found.")
    return inv["indicators"]

@router.get("/{evidence_id}/report")
def download_pdf_report(evidence_id: str, db = Depends(get_db)):
    inv = get_investigation_by_evidence_id(db, evidence_id)
    if not inv:
        raise HTTPException(status_code=404, detail=f"Evidence '{evidence_id}' not found.")
    
    case = get_case_by_id(db, inv.get("case_id")) or {}
    pdf_filename = f"MailTrace_Report_{evidence_id}.pdf"
    pdf_path = settings.REPORTS_STORAGE_PATH / pdf_filename

    generate_pdf_report(analysis_data=inv, case_data=case, output_path=pdf_path)

    return FileResponse(
        path=str(pdf_path),
        filename=pdf_filename,
        media_type="application/pdf"
    )
