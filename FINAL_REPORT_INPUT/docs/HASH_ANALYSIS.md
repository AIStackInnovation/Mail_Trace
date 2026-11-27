# MAILTRACE — Cryptographic Hash Analysis

## Module Overview
- **File:** `backend/app/forensic/hash_analyzer.py`
- **Algorithms:** SHA-256 (Secure Hash Algorithm, 256-bit, FIPS 180-4) and MD5 (Message Digest 5, RFC 1321).
- **Functions:** `calculate_hashes_from_bytes(data: bytes) -> Dict[str, str]`, `check_duplicate_evidence(db, sha256: str)`

---

## Dual-Hash Rationale in Digital Forensics
1. **SHA-256 (Cryptographic Integrity Standard):**
   - Output: 64-character hexadecimal digest.
   - Purpose: Collision-resistant hash serving as the immutable fingerprint for court admissibility and chain of custody.
2. **MD5 (Legacy Triage Compatibility):**
   - Output: 32-character hexadecimal digest.
   - Purpose: Maintained for rapid lookup against legacy threat intelligence feeds, NSRL datasets, and historic malware repositories.

---

## Actual Verified Hashes from Sample Evidence Corpus

| Sample Evidence File | Evidence ID | File Size (Bytes) | SHA-256 Digest | MD5 Digest |
|---|---|---|---|---|
| **`suspicious_email.eml`** | `EV-A17706BD` | 2,357 | `8390b0d39e23b28b746c926a8d676878b4082217646549a374668ba8e86016e6` | `5c6454747ebc7b415a77000e318cf15c` |
| Payload: `Overdue_Invoice_Payment.exe`| `ATT-497FE3C2`| 183 | `1dc57b68de0f3f4a03a2b636b950ec826befd5b06bbb838e43b8caa974999cf3` | `fe07a13afcd6e0d21af3fe0703c17fa0` |
| **`attachment_mismatch.eml`**| `EV-6BB39593` | 1,145 | `a8eb2b932267ffea491b480b06b9b32e67be926ce40081d64c01ff0f61a153ce` | `ee33989c97b5e4c0cb8787f1bf5c8c5c` |
| Payload: `Signed_Agreement.pdf` (ZIP) | `ATT-4FDEE2CE` | 134 | `2fc5d3d4b655f0da3ea089e90089a81ecb4e724cf6b876a4ba2519a79faea75a` | `6dc31e13eb90543ff324cb51c0993514` |
| **`replyto_mismatch.eml`** | `EV-154750FB` | 1,105 | `10f274cb359aa9414da39c43eb91df4fe7a68e82a8740c06497ec158f00a5814` | `da7428fec370fa4a96b341cc6f4cf879` |
| **`normal_email.eml`** | `EV-201170A6` | 2,203 | `03ff826b55e3ba05f32eb412f8452ef29f272a2b0eb9ebef5b8493ce7aa15f8a` | `4322421715694295e8654c6d3bc01b50` |
| Payload: `Q3_Roadmap_Summary.pdf` | `ATT-1F7B26E5` | 239 | `84489a7ea2b5d4ae9ffae054f15d97ae5598642a8b92b676f498c42407d5df68` | `ae0bb8b3dd84d081f9b33a0fc35d1f8f` |

*(All hash values listed above are exact verified outputs computed by Python's `hashlib`).*

---

## Duplicate Evidence Detection
In `hash_analyzer.py:27-35`, when new evidence is ingested:
```python
def check_duplicate_evidence(db, sha256: str, current_evidence_id: str = "") -> Tuple[bool, List[str]]:
    query = {"sha256": sha256}
    if current_evidence_id:
        query["evidence_id"] = {"$ne": current_evidence_id}
    matches = db.evidence.find(query)
    duplicate_ids = [m.get("evidence_id") for m in matches if m.get("evidence_id")]
    return (len(duplicate_ids) > 0, duplicate_ids)
```
If an investigator uploads an identical `.eml` file across multiple cases, MAILTRACE immediately flags it with an `is_duplicate: True` badge and links to previous case occurrences, preserving investigative continuity.

- **Screenshot Reference:** Figure 5.13 (`13_sha256_md5.png`).
