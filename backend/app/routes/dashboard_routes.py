from fastapi import APIRouter, Depends
from typing import Dict, Any
from app.database import get_db
from app.schemas.forensic_schemas import DashboardStats
from app.services.dashboard_service import get_dashboard_statistics

router = APIRouter(prefix="/dashboard", tags=["Dashboard & Statistics"])

@router.get("/stats", response_model=DashboardStats)
def get_stats(db = Depends(get_db)):
    return get_dashboard_statistics(db)
