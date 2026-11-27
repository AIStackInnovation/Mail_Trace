import os
import mimetypes
from typing import Dict, Any, Tuple
from app.forensic.hash_analyzer import calculate_hashes_from_bytes

# Magic byte signatures for common file formats
MAGIC_SIGNATURES = [
    (b'%PDF', 'PDF Document', 'pdf', 'application/pdf'),
    (b'\x89PNG\r\n\x1a\n', 'PNG Image', 'png', 'image/png'),
    (b'\xff\xd8\xff', 'JPEG Image', 'jpg', 'image/jpeg'),
    (b'GIF87a', 'GIF Image', 'gif', 'image/gif'),
    (b'GIF89a', 'GIF Image', 'gif', 'image/gif'),
    (b'MZ', 'Windows Executable/DLL', 'exe', 'application/x-dosexec'),
    (b'PK\x03\x04', 'ZIP Archive / Office XML', 'zip', 'application/zip'),
    (b'PK\x05\x06', 'ZIP Archive / Office XML', 'zip', 'application/zip'),
    (b'PK\x07\x08', 'ZIP Archive / Office XML', 'zip', 'application/zip'),
    (b'\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1', 'Legacy MS Office Document', 'doc', 'application/msword'),
    (b'7z\xbc\xaf\x27\x1c', '7-Zip Archive', '7z', 'application/x-7z-compressed'),
    (b'Rar!\x1a\x07\x00', 'RAR Archive', 'rar', 'application/x-rar-compressed'),
    (b'Rar!\x1a\x07\x01\x00', 'RAR5 Archive', 'rar', 'application/x-rar-compressed'),
]

EXECUTABLE_EXTENSIONS = {
    '.exe', '.scr', '.bat', '.cmd', '.ps1', '.vbs', '.js', '.jar', '.com',
    '.pif', '.hta', '.wsf', '.cpl', '.msi', '.msp', '.dll', '.sys'
}

def detect_magic_signature(content: bytes) -> Tuple[str, str, str]:
    """Inspects header bytes to detect true file format without trusting extension."""
    if not content:
        return "Empty File", "unknown", "application/octet-stream"

    for sig, label, ext, mime in MAGIC_SIGNATURES:
        if content.startswith(sig):
            return label, ext, mime

    # Fallback heuristic for plain text / scripts
    try:
        sample = content[:512].decode('utf-8')
        if sample.isprintable() or '\n' in sample:
            return "Plain Text / Script", "txt", "text/plain"
    except UnicodeDecodeError:
        pass

    return "Binary / Custom Data", "bin", "application/octet-stream"

def analyze_attachment_data(filename: str, content: bytes, content_type: str = "") -> Dict[str, Any]:
    """Forensically analyzes an attachment, computing hashes and detecting type mismatches."""
    hashes = calculate_hashes_from_bytes(content)
    size = len(content)
    
    clean_filename = os.path.basename(filename or "unnamed_attachment")
    _, ext = os.path.splitext(clean_filename.lower())
    
    detected_label, detected_ext_group, detected_mime = detect_magic_signature(content)
    
    # Check for extension vs content mismatch
    is_mismatch = False
    if detected_label != "Binary / Custom Data" and detected_label != "Empty File":
        if ext in ['.pdf'] and detected_ext_group not in ['pdf']:
            is_mismatch = True
        elif ext in ['.jpg', '.jpeg'] and detected_ext_group not in ['jpg']:
            is_mismatch = True
        elif ext in ['.png'] and detected_ext_group not in ['png']:
            is_mismatch = True
        elif ext in ['.gif'] and detected_ext_group not in ['gif']:
            is_mismatch = True
        elif ext in ['.txt'] and detected_ext_group not in ['txt']:
            is_mismatch = True
        # If file claims to be docx/xlsx, PK (zip) is legitimate. If it claims to be doc/pdf but is MZ (exe), it is a severe mismatch
        if detected_ext_group == 'exe' and ext not in ['.exe', '.dll']:
            is_mismatch = True
        if detected_ext_group == 'zip' and ext in ['.pdf', '.jpg', '.png', '.txt']:
            is_mismatch = True

    is_executable = ext in EXECUTABLE_EXTENSIONS or detected_ext_group == 'exe'
    
    standard_mime = content_type or mimetypes.guess_type(clean_filename)[0] or detected_mime

    return {
        "filename": clean_filename,
        "file_extension": ext,
        "mime_type": standard_mime,
        "size": size,
        "sha256": hashes["sha256"],
        "md5": hashes["md5"],
        "detected_type": detected_label,
        "is_extension_mismatch": is_mismatch,
        "is_executable_or_script": is_executable
    }
