# MAILTRACE — Magic-Byte Analysis & File Signature Verification

## Technical Deep-Dive
Operating systems and email clients frequently rely on file extensions (e.g. `.pdf`, `.docx`) or MIME headers declared by the sending client (`Content-Type: application/pdf`). However, in email-based cyber attacks, malicious actors routinely rename executable files or script archives to deceptive extensions to trick recipients into executing them.

**Magic Bytes** (file signatures) are constant byte sequences located at the exact beginning (offset 0) of a file format specification. Because these bytes are required by parsing engines to interpret binary structures, they cannot be trivially altered without corrupting the file.

---

## Authentic Case Demonstration: `attachment_mismatch.eml`
In the verified demonstration case **CASE-68AA41** (Evidence **EV-6BB39593**):

1. **Declared Email Artifacts:**
   - Attachment Filename: `Signed_Agreement.pdf`
   - Claimed Extension: `.pdf`
   - Declared Content-Type: `application/pdf`
2. **Actual Binary Inspection:**
   - The base64 payload begins with: `UEsDBBQ...`
   - Base64 decoded leading bytes: `50 4B 03 04` (ASCII: `PK`)
   - Identified File Signature: **ZIP Archive / Office XML**
3. **Payload Content Deconstruction:**
   - Examining the uncompressed central directory reveals an archived file named `script.vbs` (VBScript payload).
4. **Automated Forensic Findings:**
   - `detected_type`: `"ZIP Archive / Office XML"`
   - `is_extension_mismatch`: `True`
   - Cryptographic Hash (SHA-256): `2fc5d3d4b655f0da3ea089e90089a81ecb4e724cf6b876a4ba2519a79faea75a`
   - Cryptographic Hash (MD5): `6dc31e13eb90543ff324cb51c0993514`
   - Triggered Rule: **RULE-04** (Attachment Extension vs Content Mismatch, +25 points).

---

## Forensic Significance & Limitations
- **Evasion Detection:** Magic byte inspection unmasks obfuscated payloads without executing code in an active virtual machine.
- **Limitation:** Magic byte inspection identifies format headers but does not determine whether an internally valid PDF contains malicious JavaScript or embedded exploits. It must be paired with dynamic sandboxing in advanced triage.
- **Screenshot Reference:** Figure 5.12 (`12_magic_byte_analysis.png`).
