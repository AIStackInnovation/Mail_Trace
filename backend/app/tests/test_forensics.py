import pytest
from pathlib import Path
from fastapi.testclient import TestClient

from app.main import app
from app.forensic.hash_analyzer import calculate_hashes_from_bytes
from app.forensic.attachment_analyzer import analyze_attachment_data
from app.forensic.body_analyzer import extract_domain_from_email_or_url, analyze_body_content
from app.forensic.routing_analyzer import parse_single_received_header, analyze_routing_path
from app.forensic.email_parser import parse_eml_bytes
from app.forensic.risk_engine import calculate_risk_score
from app.forensic.timeline_builder import build_investigation_timeline

client = TestClient(app)

SAMPLE_DIR = Path(__file__).resolve().parent.parent.parent.parent / "sample_evidence"

def test_health_check():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["system"] == "MAILTRACE"

def test_hash_calculation():
    sample_bytes = b"Digital Forensic Evidence Sample Data 2026"
    hashes = calculate_hashes_from_bytes(sample_bytes)
    assert "sha256" in hashes
    assert "md5" in hashes
    assert len(hashes["sha256"]) == 64
    assert len(hashes["md5"]) == 32

def test_attachment_mismatch_detection():
    # Construct a ZIP archive masquerading as a PDF
    fake_pdf_content = b"PK\x03\x04\x14\x00\x00\x00\x08\x00some_zipped_content"
    result = analyze_attachment_data("invoice.pdf", fake_pdf_content)
    assert result["is_extension_mismatch"] is True
    assert "ZIP" in result["detected_type"]

def test_executable_attachment_flag():
    exe_content = b"MZ\x90\x00\x03\x00\x00\x00\x04\x00\x00\x00\xff\xff"
    result = analyze_attachment_data("payload.exe", exe_content)
    assert result["is_executable_or_script"] is True
    assert "Executable" in result["detected_type"]

def test_body_extraction():
    sample_text = "Please verify your account immediately at http://security-update.example.com/login or email billing@test.com"
    res = analyze_body_content(sample_text)
    assert len(res["urls"]) >= 1
    assert "security-update.example.com" in res["domains"]
    assert "billing@test.com" in res["email_addresses"]
    assert any("verify" in kw for kw in res["suspicious_keywords"])
    assert "immediately" in res["suspicious_keywords"]

def test_routing_hops_parsing():
    raw_header = "from mail.relay1.test (relay1.test [198.51.100.22]) by mx.dest.test (Postfix) with ESMTPS; Tue, 11 Aug 2026 14:15:22 +0000"
    hop = parse_single_received_header(raw_header, 1)
    assert hop["observed_ip"] == "198.51.100.22"
    assert "mail.relay1.test" in hop["from_host"]
    assert "mx.dest.test" in hop["by_host"]

def test_case_creation_and_evidence_upload():
    # 1. Create a Case
    case_payload = {
        "case_name": "Automated Test Forensics Case",
        "description": "Validation test for MSc Forensics Pipeline",
        "investigator": "Automated Tester",
        "reference_number": "REF-TEST-001"
    }
    case_resp = client.post("/api/cases", json=case_payload)
    assert case_resp.status_code == 201
    case_data = case_resp.json()
    case_id = case_data["case_id"]

    # 2. Upload Suspicious Sample Email
    suspicious_eml_path = SAMPLE_DIR / "suspicious_email.eml"
    with open(suspicious_eml_path, "rb") as f:
        files = {"file": ("suspicious_email.eml", f, "message/rfc822")}
        data = {"case_id": case_id}
        upload_resp = client.post("/api/evidence/upload", data=data, files=files)
        
    assert upload_resp.status_code == 201
    analysis = upload_resp.json()
    assert analysis["case_id"] == case_id
    assert analysis["risk_score"]["total_score"] > 20
    assert len(analysis["indicators"]) >= 2
    assert len(analysis["attachments"]) == 1
    assert analysis["attachments"][0]["is_executable_or_script"] is True
    evidence_id = analysis["evidence"]["evidence_id"]

    # 3. Test Full Analysis Retrieval
    analysis_resp = client.get(f"/api/evidence/{evidence_id}/analysis")
    assert analysis_resp.status_code == 200
    assert analysis_resp.json()["evidence"]["evidence_id"] == evidence_id

    # 4. Test Report Generation
    report_resp = client.get(f"/api/evidence/{evidence_id}/report")
    assert report_resp.status_code == 200
    assert report_resp.headers["content-type"] == "application/pdf"

    # 5. Test Dashboard Stats
    dash_resp = client.get("/api/dashboard/stats")
    assert dash_resp.status_code == 200
    stats = dash_resp.json()
    assert stats["total_cases"] >= 1
    assert stats["emails_analyzed"] >= 1
