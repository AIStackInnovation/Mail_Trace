# Cryptographic Hash Generation and Duplicate Detection

## Metadata
- **Source File:** `backend/app/forensic/hash_analyzer.py`
- **Symbol / Function:** `calculate_hashes_from_bytes(), check_duplicate_evidence()`
- **Line Range:** Lines 5–35
- **Primary Purpose:** Computes SHA-256 and MD5 cryptographic digests for evidence files and attachments, and flags cross-case duplicates.

---

## Technical Explanation
Uses hashlib.sha256 and hashlib.md5 to compute hex digests. Queries the MongoDB evidence collection for existing matching SHA-256 digests across other cases.

---

## Forensic Significance
Establishes baseline cryptographic integrity for chain of custody and identifies repeat evidence across multiple investigations.

---

## Actual Source Code Listing (Lines 5–35)
```python
   5 | def calculate_hashes_from_bytes(data: bytes) -> Dict[str, str]:
   6 |     """Calculates SHA-256 and MD5 hashes from raw byte stream."""
   7 |     sha256_hash = hashlib.sha256(data).hexdigest()
   8 |     md5_hash = hashlib.md5(data).hexdigest()
   9 |     return {
  10 |         "sha256": sha256_hash,
  11 |         "md5": md5_hash
  12 |     }
  13 | 
  14 | def calculate_hashes_from_file(file_path: Path) -> Dict[str, str]:
  15 |     """Calculates SHA-256 and MD5 hashes directly from a disk file in chunks."""
  16 |     sha256 = hashlib.sha256()
  17 |     md5 = hashlib.md5()
  18 |     with open(file_path, "rb") as f:
  19 |         for chunk in iter(lambda: f.read(65536), b""):
  20 |             sha256.update(chunk)
  21 |             md5.update(chunk)
  22 |     return {
  23 |         "sha256": sha256.hexdigest(),
  24 |         "md5": md5.hexdigest()
  25 |     }
  26 | 
  27 | def check_duplicate_evidence(db, sha256: str, current_evidence_id: str = "") -> Tuple[bool, List[str]]:
  28 |     """Checks if evidence with the same SHA-256 hash has already been indexed in any case."""
  29 |     query = {"sha256": sha256}
  30 |     if current_evidence_id:
  31 |         query["evidence_id"] = {"$ne": current_evidence_id}
  32 |     matches = db.evidence.find(query)
  33 |     duplicate_ids = [m.get("evidence_id") for m in matches if m.get("evidence_id")]
  34 |     return (len(duplicate_ids) > 0, duplicate_ids)
```
