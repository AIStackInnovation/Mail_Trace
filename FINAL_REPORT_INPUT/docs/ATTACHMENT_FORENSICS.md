# MAILTRACE — Attachment Forensics & Payload Inspection

## Module Overview
- **File:** `backend/app/forensic/attachment_analyzer.py`
- **Functions:** `analyze_attachment_data(filename, content, content_type) -> Dict[str, Any]`, `detect_magic_signature(content: bytes)`

---

## Supported Magic Byte Signatures
The system maintains a deterministic lookup table of verified file headers:

| File Format | Magic Bytes (Hex / ASCII) | Declared MIME Group | Standard Extension |
|---|---|---|---|
| **PDF Document** | `b'%PDF'` (`25 50 44 46`) | `application/pdf` | `.pdf` |
| **PNG Image** | `b'\x89PNG\r\n\x1a\n'` (`89 50 4E 47 0D 0A 1A 0A`) | `image/png` | `.png` |
| **JPEG Image** | `b'\xff\xd8\xff'` (`FF D8 FF`) | `image/jpeg` | `.jpg`, `.jpeg` |
| **GIF Image** | `b'GIF87a'` / `b'GIF89a'` (`47 49 46 38`) | `image/gif` | `.gif` |
| **Windows Executable / DLL**| `b'MZ'` (`4D 5A`) | `application/x-dosexec` | `.exe`, `.dll` |
| **ZIP Archive / Office XML**| `b'PK\x03\x04'`, `PK\x05\x06'`, `PK\x07\x08'` | `application/zip` | `.zip`, `.docx`, `.xlsx` |
| **Legacy MS Office OLE** | `b'\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1'` | `application/msword` | `.doc`, `.xls` |
| **7-Zip Archive** | `b'7z\xbc\xaf\x27\x1c'` (`37 7A BC AF 27 1C`) | `application/x-7z-compressed` | `.7z` |
| **RAR Archive** | `b'Rar!\x1a\x07\x00'` / `b'Rar!\x1a\x07\x01\x00'` | `application/x-rar-compressed` | `.rar` |
| **Plain Text / Script** | UTF-8 printable character inspection | `text/plain` | `.txt` |

---

## Dangerous Extension Blacklist
The system flags attachments matching dangerous extensions capable of arbitrary code execution:
```python
EXECUTABLE_EXTENSIONS = {
    '.exe', '.scr', '.bat', '.cmd', '.ps1', '.vbs', '.js', '.jar', '.com',
    '.pif', '.hta', '.wsf', '.cpl', '.msi', '.msp', '.dll', '.sys'
}
```

---

## Mismatch Detection Algorithm
`attachment_analyzer.py:58-75` detects attempts to deceive email clients or users by disguising dangerous files:
1. If the extension is `.pdf` but magic bytes indicate `ZIP` or `MZ`, `is_extension_mismatch` is set to `True`.
2. If the extension claims an image format (`.jpg`, `.png`, `.gif`) but true bytes differ, it is flagged.
3. If an executable (`MZ`) is disguised under any non-executable extension, a critical mismatch alert is issued.
