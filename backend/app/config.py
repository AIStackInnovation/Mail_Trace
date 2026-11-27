import os
from pathlib import Path
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "MAILTRACE - Digital Email Forensics & Investigation System"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api"
    
    MONGODB_URI: str = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
    DATABASE_NAME: str = os.getenv("DATABASE_NAME", "mailtrace")
    MAX_UPLOAD_SIZE_MB: int = int(os.getenv("MAX_UPLOAD_SIZE_MB", "25"))
    
    BASE_DIR: Path = Path(__file__).resolve().parent.parent.parent
    EVIDENCE_STORAGE_PATH: Path = BASE_DIR / "evidence_store"
    REPORTS_STORAGE_PATH: Path = BASE_DIR / "reports"
    
    CORS_ORIGINS: list[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "*"
    ]

    class Config:
        env_file = ".env"
        extra = "allow"

settings = Settings()

# Ensure required runtime folders exist
settings.EVIDENCE_STORAGE_PATH.mkdir(parents=True, exist_ok=True)
settings.REPORTS_STORAGE_PATH.mkdir(parents=True, exist_ok=True)
