# Evidence Ingestion and Analysis API Endpoints

## Metadata
- **Source File:** `backend/app/routes/evidence_routes.py`
- **Symbol / Function:** `upload_eml_evidence(case_id, file, db)`
- **Line Range:** Lines 22–61
- **Primary Purpose:** Provides REST API endpoint for multipart .eml upload, size validation, and execution of the forensic pipeline.

---

## Technical Explanation
Validates case existence in DB, enforces file extensions (.eml, .msg, .txt), limits file size to MAX_UPLOAD_SIZE_MB (25MB), reads file bytes, calls process_evidence_upload, and returns FullInvestigationAnalysis schema.

---

## Forensic Significance
Serves as the secure entry gateway for raw digital evidence, validating input constraints before processing.

---

## Actual Source Code Listing (Lines 22–61)
```python
  22 | @router.post("/upload", response_model=FullInvestigationAnalysis, status_code=status.HTTP_201_CREATED)
  23 | async def upload_eml_evidence(
  24 |     case_id: str = Form(...),
  25 |     file: UploadFile = File(...),
  26 |     db = Depends(get_db)
  27 | ):
  28 |     # Validate Case existence
  29 |     case = get_case_by_id(db, case_id)
  30 |     if not case:
  31 |         raise HTTPException(status_code=404, detail=f"Case with ID '{case_id}' does not exist.")
  32 | 
  33 |     # Validate filename & extension
  34 |     if not file.filename.lower().endswith(('.eml', '.msg', '.txt')):
  35 |         raise HTTPException(
  36 |             status_code=400, 
  37 |             detail="Invalid evidence format. Please upload an RFC 822 .eml evidence file."
  38 |         )
  39 | 
  40 |     content = await file.read()
  41 |     max_bytes = settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024
  42 |     if len(content) > max_bytes:
  43 |         raise HTTPException(
  44 |             status_code=400, 
  45 |             detail=f"Evidence file exceeds maximum allowed upload size of {settings.MAX_UPLOAD_SIZE_MB}MB."
  46 |         )
  47 | 
  48 |     try:
  49 |         analysis_result = process_evidence_upload(
  50 |             db=db,
  51 |             case_id=case_id,
  52 |             filename=file.filename,
  53 |             file_bytes=content
  54 |         )
  55 |         return analysis_result
  56 |     except Exception as e:
  57 |         raise HTTPException(
  58 |             status_code=500,
  59 |             detail=f"Forensic parsing pipeline encountered an error: {str(e)}"
  60 |         )
  61 | 
```
