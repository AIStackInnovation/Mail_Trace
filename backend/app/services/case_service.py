import uuid
from datetime import datetime
from typing import Dict, Any, List, Optional
from app.schemas.forensic_schemas import CaseCreate

def create_case(db, case_in: CaseCreate) -> Dict[str, Any]:
    case_id = f"CASE-{uuid.uuid4().hex[:6].upper()}"
    created_at = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC")
    
    doc = {
        "case_id": case_id,
        "case_name": case_in.case_name,
        "description": case_in.description or "",
        "investigator": case_in.investigator,
        "reference_number": case_in.reference_number or f"REF-{uuid.uuid4().hex[:8].upper()}",
        "created_at": created_at,
        "status": "Active"
    }
    
    db.cases.insert_one(doc)
    doc.pop("_id", None)
    doc["evidence_count"] = 0
    return doc

def get_cases(db) -> List[Dict[str, Any]]:
    cases = db.cases.find({}, {"_id": 0})
    result = []
    for c in cases:
        c_id = c.get("case_id")
        ev_count = db.evidence.count_documents({"case_id": c_id})
        c["evidence_count"] = ev_count
        
        # Pull latest investigation risk score if available
        inv = db.investigations.find_one({"case_id": c_id})
        if inv:
            c["risk_score"] = inv.get("risk_score")
            c["severity"] = inv.get("severity")
        else:
            c["risk_score"] = None
            c["severity"] = None
            
        result.append(c)
    # Sort latest first
    result.sort(key=lambda x: x.get("created_at", ""), reverse=True)
    return result

def get_case_by_id(db, case_id: str) -> Optional[Dict[str, Any]]:
    c = db.cases.find_one({"case_id": case_id}, {"_id": 0})
    if not c:
        return None
    ev_count = db.evidence.count_documents({"case_id": case_id})
    c["evidence_count"] = ev_count
    inv = db.investigations.find_one({"case_id": case_id})
    if inv:
        c["risk_score"] = inv.get("risk_score")
        c["severity"] = inv.get("severity")
    return c

def delete_case(db, case_id: str) -> bool:
    res = db.cases.delete_one({"case_id": case_id})
    if res.deleted_count > 0:
        db.evidence.delete_many({"case_id": case_id})
        db.investigations.delete_many({"case_id": case_id})
        return True
    return False
