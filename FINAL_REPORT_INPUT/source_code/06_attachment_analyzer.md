# Attachment Forensics and Extension Analysis

## Metadata
- **Source File:** `backend/app/forensic/attachment_analyzer.py`
- **Symbol / Function:** `analyze_attachment_data(filename, content, content_type)`
- **Line Range:** Lines 47–91
- **Primary Purpose:** Extracts attachment metadata, calculates dual cryptographic hashes, and detects dangerous or masqueraded files.

---

## Technical Explanation
Extracts file extensions, computes SHA-256 and MD5 hashes, invokes magic byte inspection, cross-references declared MIME types against system mimetypes, and checks against EXECUTABLE_EXTENSIONS blacklist (.exe, .vbs, .ps1, etc.).

---

## Forensic Significance
Prevents attacker evasion techniques where executable binaries or scripts are disguised with innocent extensions like .pdf or .docx.

---

## Actual Source Code Listing (Lines 47–91)
```python
  47 | def analyze_attachment_data(filename: str, content: bytes, content_type: str = "") -> Dict[str, Any]:
  48 |     """Forensically analyzes an attachment, computing hashes and detecting type mismatches."""
  49 |     hashes = calculate_hashes_from_bytes(content)
  50 |     size = len(content)
  51 |     
  52 |     clean_filename = os.path.basename(filename or "unnamed_attachment")
  53 |     _, ext = os.path.splitext(clean_filename.lower())
  54 |     
  55 |     detected_label, detected_ext_group, detected_mime = detect_magic_signature(content)
  56 |     
  57 |     # Check for extension vs content mismatch
  58 |     is_mismatch = False
  59 |     if detected_label != "Binary / Custom Data" and detected_label != "Empty File":
  60 |         if ext in ['.pdf'] and detected_ext_group not in ['pdf']:
  61 |             is_mismatch = True
  62 |         elif ext in ['.jpg', '.jpeg'] and detected_ext_group not in ['jpg']:
  63 |             is_mismatch = True
  64 |         elif ext in ['.png'] and detected_ext_group not in ['png']:
  65 |             is_mismatch = True
  66 |         elif ext in ['.gif'] and detected_ext_group not in ['gif']:
  67 |             is_mismatch = True
  68 |         elif ext in ['.txt'] and detected_ext_group not in ['txt']:
  69 |             is_mismatch = True
  70 |         # If file claims to be docx/xlsx, PK (zip) is legitimate. If it claims to be doc/pdf but is MZ (exe), it is a severe mismatch
  71 |         if detected_ext_group == 'exe' and ext not in ['.exe', '.dll']:
  72 |             is_mismatch = True
  73 |         if detected_ext_group == 'zip' and ext in ['.pdf', '.jpg', '.png', '.txt']:
  74 |             is_mismatch = True
  75 | 
  76 |     is_executable = ext in EXECUTABLE_EXTENSIONS or detected_ext_group == 'exe'
  77 |     
  78 |     standard_mime = content_type or mimetypes.guess_type(clean_filename)[0] or detected_mime
  79 | 
  80 |     return {
  81 |         "filename": clean_filename,
  82 |         "file_extension": ext,
  83 |         "mime_type": standard_mime,
  84 |         "size": size,
  85 |         "sha256": hashes["sha256"],
  86 |         "md5": hashes["md5"],
  87 |         "detected_type": detected_label,
  88 |         "is_extension_mismatch": is_mismatch,
  89 |         "is_executable_or_script": is_executable
  90 |     }
```
