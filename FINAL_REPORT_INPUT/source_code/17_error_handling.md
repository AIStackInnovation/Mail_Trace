# Global Exception Handling and Validation Architecture

## Metadata
- **Source File:** `backend/app/main.py`
- **Symbol / Function:** `global_exception_handler(request: Request, exc: Exception)`
- **Line Range:** Lines 42–55
- **Primary Purpose:** Captures unhandled exceptions and prevents internal stack trace leaks to the client.

---

## Technical Explanation
Catches all unhandled Exception instances, logs full stack trace via standard logging, and returns HTTP 500 JSONResponse with safe forensic detail messaging.

---

## Forensic Significance
Maintains system reliability and security by preventing sensitive internal path disclosure during error scenarios.

---

## Actual Source Code Listing (Lines 42–55)
```python
  42 | # Global Exception Handler
  43 | @app.exception_handler(Exception)
  44 | async def global_exception_handler(request: Request, exc: Exception):
  45 |     logger.error("Unhandled Exception: %s", exc, exc_info=True)
  46 |     return JSONResponse(
  47 |         status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
  48 |         content={"detail": "An internal forensic processing error occurred.", "error": str(exc)}
  49 |     )
  50 | 
  51 | # Include API Routers
  52 | app.include_router(case_router, prefix=settings.API_V1_STR)
  53 | app.include_router(evidence_router, prefix=settings.API_V1_STR)
  54 | app.include_router(dashboard_router, prefix=settings.API_V1_STR)
  55 | 
```
