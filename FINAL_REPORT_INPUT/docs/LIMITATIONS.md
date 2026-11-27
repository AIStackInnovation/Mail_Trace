# MAILTRACE — Forensic Limitations

To maintain rigorous scientific and academic integrity, the operational boundaries and technical limitations of MAILTRACE are explicitly documented below:

1. **Header Mutability & Forgery:**
   Email client protocols (SMTP) do not enforce sender authentication by default. Declared headers such as `From`, `Reply-To`, `Subject`, and `Message-ID` can be trivially forged by sending agents or malicious scripts. MAILTRACE detects discrepancies between headers but cannot prevent header falsification at source.
2. **Transit Routing & Early Hop Spoofing:**
   While intermediary MTAs append authentic `Received` headers, any `Received` headers created prior to the first trusted receiving server (e.g., inserted by a botnet or rogue submission server) may be completely fabricated.
3. **Observed IP Address Interpretation:**
   IP addresses extracted from `Received` headers reflect observed technical infrastructure at the moment of packet receipt. They represent proxies, relays, VPN exit nodes, or mail submission servers; they do **not** identify the physical identity, residential location, or legal culpability of a human individual.
4. **Heuristic Risk Scoring:**
   The risk score is a deterministic, rule-based investigative guide designed to prioritize triage. It is not an algorithmic verdict of malicious intent and cannot be cited as definitive legal proof in a court of law.
5. **Magic Byte Signature Coverage:**
   The magic byte analyzer inspects leading header bytes for common formats (PDF, PNG, JPEG, GIF, MZ, ZIP, OLE, 7z, RAR). It does not perform full disassembler inspection, binary unpacking, or zero-day shellcode discovery.
6. **Air-Gapped Safety vs Live Intelligence:**
   MAILTRACE intentionally avoids live external DNS, WHOIS, or threat intelligence API queries during parsing to maintain air-gapped safety and prevent operational security (OPSEC) leaks. Consequently, malicious domains registered minutes prior to an attack are evaluated on heuristic structure rather than external reputation feeds.
7. **In-Memory Fallback Persistence:**
   When running in `MockDatabase` fallback mode without an active MongoDB daemon, all data is held in volatile memory and is lost when the backend server terminates.
