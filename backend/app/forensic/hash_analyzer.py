import hashlib
from pathlib import Path
from typing import Tuple, Dict, Any, List

def calculate_hashes_from_bytes(data: bytes) -> Dict[str, str]:
    """Calculates SHA-256 and MD5 hashes from raw byte stream."""
    sha256_hash = hashlib.sha256(data).hexdigest()
    md5_hash = hashlib.md5(data).hexdigest()
    return {
        "sha256": sha256_hash,
        "md5": md5_hash
    }

def calculate_hashes_from_file(file_path: Path) -> Dict[str, str]:
    """Calculates SHA-256 and MD5 hashes directly from a disk file in chunks."""
    sha256 = hashlib.sha256()
    md5 = hashlib.md5()
    with open(file_path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            sha256.update(chunk)
            md5.update(chunk)
    return {
        "sha256": sha256.hexdigest(),
        "md5": md5.hexdigest()
    }

def check_duplicate_evidence(db, sha256: str, current_evidence_id: str = "") -> Tuple[bool, List[str]]:
    """Checks if evidence with the same SHA-256 hash has already been indexed in any case."""
    query = {"sha256": sha256}
    if current_evidence_id:
        query["evidence_id"] = {"$ne": current_evidence_id}
    matches = db.evidence.find(query)
    duplicate_ids = [m.get("evidence_id") for m in matches if m.get("evidence_id")]
    return (len(duplicate_ids) > 0, duplicate_ids)
