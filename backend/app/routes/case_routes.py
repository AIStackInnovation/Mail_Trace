from fastapi import APIRouter, Depends, HTTPException, status
from typing import List, Dict, Any
from app.database import get_db
from app.schemas.forensic_schemas import CaseCreate, CaseResponse
from app.services.case_service import create_case, get_cases, get_case_by_id, delete_case

router = APIRouter(prefix="/cases", tags=["Case Management"])

@router.get("", response_model=List[CaseResponse])
def list_all_cases(db = Depends(get_db)):
    return get_cases(db)

@router.post("", response_model=CaseResponse, status_code=status.HTTP_201_CREATED)
def create_new_case(case_in: CaseCreate, db = Depends(get_db)):
    return create_case(db, case_in)

@router.get("/{case_id}", response_model=CaseResponse)
def get_single_case(case_id: str, db = Depends(get_db)):
    case = get_case_by_id(db, case_id)
    if not case:
        raise HTTPException(status_code=404, detail=f"Case with ID '{case_id}' not found.")
    return case

@router.delete("/{case_id}")
def remove_case(case_id: str, db = Depends(get_db)):
    success = delete_case(db, case_id)
    if not success:
        raise HTTPException(status_code=404, detail=f"Case with ID '{case_id}' not found.")
    return {"status": "success", "message": f"Case '{case_id}' and associated forensic data deleted successfully."}
