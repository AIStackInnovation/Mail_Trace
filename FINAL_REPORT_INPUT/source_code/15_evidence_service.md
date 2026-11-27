# Evidence Archival and Database Ingestion Service

## Metadata
- **Source File:** `backend/app/services/evidence_service.py`
- **Symbol / Function:** `process_evidence_upload()`
- **Line Range:** Lines 11–95
- **Primary Purpose:** Orchestrates evidence hashing, disk archival, parser execution, and multi-collection MongoDB persistence.

---

## Technical Explanation
Calculates SHA-256 and MD5 before saving raw file to evidence_store/ with safe filename. Inserts documents into evidence, emails, attachments, indicators, and investigations collections.

---

## Forensic Significance
Ensures that raw evidence is permanently archived in its pristine original byte format and indexed for verification.

---

## Actual Source Code Listing (Lines 11–95)
```python
  11 | def process_evidence_upload(db, case_id: str, filename: str, file_bytes: bytes) -> Dict[str, Any]:
  12 |     """
  13 |     Safely stores raw evidence, preserves original hash, indexes in DB, and runs full forensic pipeline.
  14 |     """
  15 |     # 1. Hash and Metadata
  16 |     hashes = calculate_hashes_from_bytes(file_bytes)
  17 |     sha256_hash = hashes["sha256"]
  18 |     md5_hash = hashes["md5"]
  19 |     file_size = len(file_bytes)
  20 |     evidence_id = f"EV-{uuid.uuid4().hex[:8].upper()}"
  21 |     uploaded_at = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC")
  22 | 
  23 |     # 2. Check for duplicate evidence hashes in previous cases
  24 |     is_dup, dup_list = check_duplicate_evidence(db, sha256_hash, evidence_id)
  25 | 
  26 |     # 3. Store file safely to disk without modifying it
  27 |     safe_filename = f"{evidence_id}_{os.path.basename(filename)}"
  28 |     storage_path = settings.EVIDENCE_STORAGE_PATH / safe_filename
  29 |     with open(storage_path, "wb") as f:
  30 |         f.write(file_bytes)
  31 | 
  32 |     # 4. Save evidence document
  33 |     evidence_doc = {
  34 |         "evidence_id": evidence_id,
  35 |         "case_id": case_id,
  36 |         "filename": os.path.basename(filename),
  37 |         "file_size": file_size,
  38 |         "sha256": sha256_hash,
  39 |         "md5": md5_hash,
  40 |         "storage_path": str(storage_path),
  41 |         "uploaded_at": uploaded_at,
  42 |         "is_duplicate": is_dup,
  43 |         "duplicate_of": dup_list
  44 |     }
  45 |     db.evidence.insert_one(evidence_doc)
  46 | 
  47 |     # 5. Execute Forensic Analysis Engine
  48 |     parsed = parse_eml_bytes(
  49 |         eml_bytes=file_bytes,
  50 |         evidence_id=evidence_id,
  51 |         case_id=case_id,
  52 |         uploaded_at_str=uploaded_at
  53 |     )
  54 | 
  55 |     # 6. Save email, attachments, indicators, and investigation in DB
  56 |     email_doc = parsed["email"]
  57 |     db.emails.insert_one(email_doc)
  58 | 
  59 |     for att in parsed["attachments"]:
  60 |         db.attachments.insert_one(att)
  61 | 
  62 |     for ind in parsed["indicators"]:
  63 |         ind_copy = dict(ind)
  64 |         ind_copy["evidence_id"] = evidence_id
  65 |         db.indicators.insert_one(ind_copy)
  66 | 
  67 |     investigation_doc = {
  68 |         "case_id": case_id,
  69 |         "evidence_id": evidence_id,
  70 |         "risk_score": parsed["risk_score"]["total_score"],
  71 |         "severity": parsed["risk_score"]["severity"],
  72 |         "findings": parsed["summary_findings"],
  73 |         "analysis_data": parsed,
  74 |         "created_at": uploaded_at
  75 |     }
  76 |     db.investigations.insert_one(investigation_doc)
  77 | 
  78 |     # Assemble response object
  79 |     result = {
  80 |         "case_id": case_id,
  81 |         "evidence": {
  82 |             "evidence_id": evidence_id,
  83 |             "case_id": case_id,
  84 |             "filename": os.path.basename(filename),
  85 |             "file_size": file_size,
  86 |             "sha256": sha256_hash,
  87 |             "md5": md5_hash,
  88 |             "uploaded_at": uploaded_at,
  89 |             "is_duplicate": is_dup,
  90 |             "duplicate_of": dup_list
  91 |         },
  92 |         **parsed
  93 |     }
  94 |     return result
  95 | 
```
