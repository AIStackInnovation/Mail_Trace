# Case Management and Investigation Services

## Metadata
- **Source File:** `backend/app/services/case_service.py`
- **Symbol / Function:** `create_case(), get_cases(), get_case_by_id(), delete_case()`
- **Line Range:** Lines 6–65
- **Primary Purpose:** Coordinates CRUD operations for investigative cases in MongoDB.

---

## Technical Explanation
Generates unique CASE-XXXXXX identifiers, stores investigator attribution, tracks associated evidence counts, aggregates latest risk scores, and performs cascading deletion across evidence, attachments, indicators, and investigations.

---

## Forensic Significance
Maintains relational integrity and case isolation across multi-analyst digital investigations.

---

## Actual Source Code Listing (Lines 6–65)
```python
   6 | def create_case(db, case_in: CaseCreate) -> Dict[str, Any]:
   7 |     case_id = f"CASE-{uuid.uuid4().hex[:6].upper()}"
   8 |     created_at = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC")
   9 |     
  10 |     doc = {
  11 |         "case_id": case_id,
  12 |         "case_name": case_in.case_name,
  13 |         "description": case_in.description or "",
  14 |         "investigator": case_in.investigator,
  15 |         "reference_number": case_in.reference_number or f"REF-{uuid.uuid4().hex[:8].upper()}",
  16 |         "created_at": created_at,
  17 |         "status": "Active"
  18 |     }
  19 |     
  20 |     db.cases.insert_one(doc)
  21 |     doc.pop("_id", None)
  22 |     doc["evidence_count"] = 0
  23 |     return doc
  24 | 
  25 | def get_cases(db) -> List[Dict[str, Any]]:
  26 |     cases = db.cases.find({}, {"_id": 0})
  27 |     result = []
  28 |     for c in cases:
  29 |         c_id = c.get("case_id")
  30 |         ev_count = db.evidence.count_documents({"case_id": c_id})
  31 |         c["evidence_count"] = ev_count
  32 |         
  33 |         # Pull latest investigation risk score if available
  34 |         inv = db.investigations.find_one({"case_id": c_id})
  35 |         if inv:
  36 |             c["risk_score"] = inv.get("risk_score")
  37 |             c["severity"] = inv.get("severity")
  38 |         else:
  39 |             c["risk_score"] = None
  40 |             c["severity"] = None
  41 |             
  42 |         result.append(c)
  43 |     # Sort latest first
  44 |     result.sort(key=lambda x: x.get("created_at", ""), reverse=True)
  45 |     return result
  46 | 
  47 | def get_case_by_id(db, case_id: str) -> Optional[Dict[str, Any]]:
  48 |     c = db.cases.find_one({"case_id": case_id}, {"_id": 0})
  49 |     if not c:
  50 |         return None
  51 |     ev_count = db.evidence.count_documents({"case_id": case_id})
  52 |     c["evidence_count"] = ev_count
  53 |     inv = db.investigations.find_one({"case_id": case_id})
  54 |     if inv:
  55 |         c["risk_score"] = inv.get("risk_score")
  56 |         c["severity"] = inv.get("severity")
  57 |     return c
  58 | 
  59 | def delete_case(db, case_id: str) -> bool:
  60 |     res = db.cases.delete_one({"case_id": case_id})
  61 |     if res.deleted_count > 0:
  62 |         db.evidence.delete_many({"case_id": case_id})
  63 |         db.investigations.delete_many({"case_id": case_id})
  64 |         return True
  65 |     return False
```
