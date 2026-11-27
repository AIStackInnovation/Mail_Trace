# FastAPI Lifespan and Application Initialization

## Metadata
- **Source File:** `backend/app/main.py`
- **Symbol / Function:** `lifespan(app: FastAPI)`
- **Line Range:** Lines 16–31
- **Primary Purpose:** Manages graceful lifecycle startup and shutdown hooks for database connections.

---

## Technical Explanation
Uses Python's contextlib.asynccontextmanager to ensure MongoDB connectivity is verified upon server startup via db_instance.connect() and cleanly severed during shutdown with db_instance.close(). Configures application metadata and documentation parameters.

---

## Forensic Significance
Ensures that forensic investigators have persistent, verified database connectivity before any evidence upload occurs, preventing silent data loss or unindexed evidence files.

---

## Actual Source Code Listing (Lines 16–31)
```python
  16 | @asynccontextmanager
  17 | async def lifespan(app: FastAPI):
  18 |     # Startup: Connect to DB / verify storage
  19 |     logger.info("Initializing MailTrace Forensic Backend...")
  20 |     db_instance.connect()
  21 |     yield
  22 |     # Shutdown
  23 |     logger.info("Shutting down MailTrace Backend...")
  24 |     db_instance.close()
  25 | 
  26 | app = FastAPI(
  27 |     title=settings.PROJECT_NAME,
  28 |     version=settings.VERSION,
  29 |     description="Software-only digital email forensics and investigation system for MSc Computer Forensics & Cybersecurity research.",
  30 |     lifespan=lifespan
  31 | )
```
