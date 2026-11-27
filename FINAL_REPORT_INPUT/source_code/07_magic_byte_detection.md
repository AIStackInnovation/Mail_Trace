# Magic-Byte File Signature Verification

## Metadata
- **Source File:** `backend/app/forensic/attachment_analyzer.py`
- **Symbol / Function:** `MAGIC_SIGNATURES, detect_magic_signature(content)`
- **Line Range:** Lines 6–46
- **Primary Purpose:** Inspects initial binary file header bytes to establish true file type regardless of filename or extension.

---

## Technical Explanation
Defines byte constants for PDF (%PDF), PNG, JPEG, GIF, MZ Executable, PK ZIP / Office XML, Legacy OLE Office, 7-Zip, and RAR. Compares leading bytes via content.startswith(sig). Includes heuristic text fallback.

---

## Forensic Significance
Directly exposes file spoofing (e.g. sample attachment_mismatch.eml where Signed_Agreement.pdf actually starts with PK\x03\x04 ZIP containing a VBS payload).

---

## Actual Source Code Listing (Lines 6–46)
```python
   6 | # Magic byte signatures for common file formats
   7 | MAGIC_SIGNATURES = [
   8 |     (b'%PDF', 'PDF Document', 'pdf', 'application/pdf'),
   9 |     (b'\x89PNG\r\n\x1a\n', 'PNG Image', 'png', 'image/png'),
  10 |     (b'\xff\xd8\xff', 'JPEG Image', 'jpg', 'image/jpeg'),
  11 |     (b'GIF87a', 'GIF Image', 'gif', 'image/gif'),
  12 |     (b'GIF89a', 'GIF Image', 'gif', 'image/gif'),
  13 |     (b'MZ', 'Windows Executable/DLL', 'exe', 'application/x-dosexec'),
  14 |     (b'PK\x03\x04', 'ZIP Archive / Office XML', 'zip', 'application/zip'),
  15 |     (b'PK\x05\x06', 'ZIP Archive / Office XML', 'zip', 'application/zip'),
  16 |     (b'PK\x07\x08', 'ZIP Archive / Office XML', 'zip', 'application/zip'),
  17 |     (b'\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1', 'Legacy MS Office Document', 'doc', 'application/msword'),
  18 |     (b'7z\xbc\xaf\x27\x1c', '7-Zip Archive', '7z', 'application/x-7z-compressed'),
  19 |     (b'Rar!\x1a\x07\x00', 'RAR Archive', 'rar', 'application/x-rar-compressed'),
  20 |     (b'Rar!\x1a\x07\x01\x00', 'RAR5 Archive', 'rar', 'application/x-rar-compressed'),
  21 | ]
  22 | 
  23 | EXECUTABLE_EXTENSIONS = {
  24 |     '.exe', '.scr', '.bat', '.cmd', '.ps1', '.vbs', '.js', '.jar', '.com',
  25 |     '.pif', '.hta', '.wsf', '.cpl', '.msi', '.msp', '.dll', '.sys'
  26 | }
  27 | 
  28 | def detect_magic_signature(content: bytes) -> Tuple[str, str, str]:
  29 |     """Inspects header bytes to detect true file format without trusting extension."""
  30 |     if not content:
  31 |         return "Empty File", "unknown", "application/octet-stream"
  32 | 
  33 |     for sig, label, ext, mime in MAGIC_SIGNATURES:
  34 |         if content.startswith(sig):
  35 |             return label, ext, mime
  36 | 
  37 |     # Fallback heuristic for plain text / scripts
  38 |     try:
  39 |         sample = content[:512].decode('utf-8')
  40 |         if sample.isprintable() or '\n' in sample:
  41 |             return "Plain Text / Script", "txt", "text/plain"
  42 |     except UnicodeDecodeError:
  43 |         pass
  44 | 
  45 |     return "Binary / Custom Data", "bin", "application/octet-stream"
  46 | 
```
