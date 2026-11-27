import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import settings
from app.database import db_instance
from app.routes.case_routes import router as case_router
from app.routes.evidence_routes import router as evidence_router
from app.routes.dashboard_routes import router as dashboard_router

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger("mailtrace")

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Connect to DB / verify storage
    logger.info("Initializing MailTrace Forensic Backend...")
    db_instance.connect()
    yield
    # Shutdown
    logger.info("Shutting down MailTrace Backend...")
    db_instance.close()

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Software-only digital email forensics and investigation system for MSc Computer Forensics & Cybersecurity research.",
    lifespan=lifespan
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global Exception Handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error("Unhandled Exception: %s", exc, exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "An internal forensic processing error occurred.", "error": str(exc)}
    )

# Include API Routers
app.include_router(case_router, prefix=settings.API_V1_STR)
app.include_router(evidence_router, prefix=settings.API_V1_STR)
app.include_router(dashboard_router, prefix=settings.API_V1_STR)

@app.get("/api/health", tags=["Health"])
def health_check():
    return {
        "status": "healthy",
        "system": "MAILTRACE",
        "version": settings.VERSION,
        "database": "MongoDB" if not db_instance.is_mock else "In-Memory Forensic Store (Fallback)"
    }
