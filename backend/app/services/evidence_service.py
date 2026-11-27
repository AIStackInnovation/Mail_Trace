import os
import uuid
from datetime import datetime
from pathlib import Path
from typing import Dict, Any, List, Optional

from app.config import settings
from app.forensic.hash_analyzer import calculate_hashes_from_bytes, check_duplicate_evidence
from app.forensic.email_parser import parse_eml_bytes

def process_evidence_upload(db, case_id: str, filename: str, file_bytes: bytes) -> Dict[str, Any]:
    """
    Safely stores raw evidence, preserves original hash, indexes in DB, and runs full forensic pipeline.
    """
    # 1. Hash and Metadata
    hashes = calculate_hashes_from_bytes(file_bytes)
    sha256_hash = hashes["sha256"]
    md5_hash = hashes["md5"]
    file_size = len(file_bytes)
    evidence_id = f"EV-{uuid.uuid4().hex[:8].upper()}"
    uploaded_at = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC")

    # 2. Check for duplicate evidence hashes in previous cases
    is_dup, dup_list = check_duplicate_evidence(db, sha256_hash, evidence_id)

    # 3. Store file safely to disk without modifying it
    safe_filename = f"{evidence_id}_{os.path.basename(filename)}"
    storage_path = settings.EVIDENCE_STORAGE_PATH / safe_filename
    with open(storage_path, "wb") as f:
        f.write(file_bytes)

    # 4. Save evidence document
    evidence_doc = {
        "evidence_id": evidence_id,
        "case_id": case_id,
        "filename": os.path.basename(filename),
        "file_size": file_size,
        "sha256": sha256_hash,
        "md5": md5_hash,
        "storage_path": str(storage_path),
        "uploaded_at": uploaded_at,
        "is_duplicate": is_dup,
        "duplicate_of": dup_list
    }
    db.evidence.insert_one(evidence_doc)

    # 5. Execute Forensic Analysis Engine
    parsed = parse_eml_bytes(
        eml_bytes=file_bytes,
        evidence_id=evidence_id,
        case_id=case_id,
        uploaded_at_str=uploaded_at
    )

    # 6. Save email, attachments, indicators, and investigation in DB
    email_doc = parsed["email"]
    db.emails.insert_one(email_doc)

    for att in parsed["attachments"]:
        db.attachments.insert_one(att)

    for ind in parsed["indicators"]:
        ind_copy = dict(ind)
        ind_copy["evidence_id"] = evidence_id
        db.indicators.insert_one(ind_copy)

    investigation_doc = {
        "case_id": case_id,
        "evidence_id": evidence_id,
        "risk_score": parsed["risk_score"]["total_score"],
        "severity": parsed["risk_score"]["severity"],
        "findings": parsed["summary_findings"],
        "analysis_data": parsed,
        "created_at": uploaded_at
    }
    db.investigations.insert_one(investigation_doc)

    # Assemble response object
    result = {
        "case_id": case_id,
        "evidence": {
            "evidence_id": evidence_id,
            "case_id": case_id,
            "filename": os.path.basename(filename),
            "file_size": file_size,
            "sha256": sha256_hash,
            "md5": md5_hash,
            "uploaded_at": uploaded_at,
            "is_duplicate": is_dup,
            "duplicate_of": dup_list
        },
        **parsed
    }
    return result

def get_evidence_by_id(db, evidence_id: str) -> Optional[Dict[str, Any]]:
    ev = db.evidence.find_one({"evidence_id": evidence_id}, {"_id": 0})
    return ev

def get_case_evidence_list(db, case_id: str) -> List[Dict[str, Any]]:
    return list(db.evidence.find({"case_id": case_id}, {"_id": 0}))

def get_investigation_by_evidence_id(db, evidence_id: str) -> Optional[Dict[str, Any]]:
    inv = db.investigations.find_one({"evidence_id": evidence_id}, {"_id": 0})
    if not inv:
        return None
    ev = db.evidence.find_one({"evidence_id": evidence_id}, {"_id": 0})
    analysis = inv.get("analysis_data", {})
    return {
        "case_id": inv.get("case_id"),
        "evidence": ev,
        **analysis
    }
