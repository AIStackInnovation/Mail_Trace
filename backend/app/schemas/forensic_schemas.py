from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field
from datetime import datetime

class CaseCreate(BaseModel):
    case_name: str = Field(..., min_length=1, max_length=200, example="Suspicious Invoice Investigation")
    description: Optional[str] = Field("", max_length=2000, example="Analysis of an email containing a suspicious invoice attachment.")
    investigator: str = Field("Lead Investigator", max_length=100, example="Forensic Analyst Jane Doe")
    reference_number: Optional[str] = Field(None, max_length=50, example="CASE-2026-0891")

class CaseResponse(BaseModel):
    case_id: str
    case_name: str
    description: Optional[str] = ""
    investigator: str
    reference_number: Optional[str] = None
    created_at: str
    status: str = "Active"
    evidence_count: Optional[int] = 0
    risk_score: Optional[int] = None
    severity: Optional[str] = None

class EvidenceMetadata(BaseModel):
    evidence_id: str
    case_id: str
    filename: str
    file_size: int
    sha256: str
    md5: str
    uploaded_at: str
    is_duplicate: bool = False
    duplicate_of: Optional[List[str]] = []

class HeaderDetail(BaseModel):
    name: str
    value: str
    category: str
    meaning: str
    is_suspicious: bool = False

class RoutingHop(BaseModel):
    hop_number: int
    from_host: Optional[str] = None
    by_host: Optional[str] = None
    observed_ip: Optional[str] = None
    timestamp: Optional[str] = None
    protocol: Optional[str] = None
    raw_header: str

class AttachmentDetail(BaseModel):
    attachment_id: str
    evidence_id: str
    filename: str
    file_extension: str
    mime_type: str
    size: int
    sha256: str
    md5: str
    detected_type: str
    is_extension_mismatch: bool
    is_executable_or_script: bool
    content_disposition: Optional[str] = None

class IndicatorDetail(BaseModel):
    rule_id: str
    name: str
    severity: str  # Low, Medium, High, Critical
    score: int
    explanation: str
    evidence_support: str

class RiskScoreSummary(BaseModel):
    total_score: int
    severity: str  # Low, Moderate, High, Critical
    score_breakdown: List[Dict[str, Any]]
    methodology: str = "Rule-Based Investigation Risk Score"

class TimelineEvent(BaseModel):
    event_id: str
    timestamp: Optional[str]
    title: str
    description: str
    category: str  # "email_date", "routing_hop", "evidence_upload", "analysis"
    source: str
    order: int

class BodyAnalysis(BaseModel):
    urls: List[Dict[str, str]]
    domains: List[str]
    email_addresses: List[str]
    suspicious_keywords: List[str]

class EmailForensicDetail(BaseModel):
    evidence_id: str
    case_id: str
    from_address: str
    from_name: Optional[str] = None
    from_domain: Optional[str] = None
    to_addresses: List[str] = []
    cc_addresses: List[str] = []
    bcc_addresses: List[str] = []
    reply_to: Optional[str] = None
    reply_to_domain: Optional[str] = None
    subject: str
    date_str: Optional[str] = None
    message_id: Optional[str] = None
    return_path: Optional[str] = None
    authentication_results: Optional[str] = None
    dkim_signature: Optional[str] = None
    received_spf: Optional[str] = None
    user_agent: Optional[str] = None
    x_mailer: Optional[str] = None
    content_type: Optional[str] = None
    body_plain: Optional[str] = None
    body_html_sanitized: Optional[str] = None
    is_multipart: bool = False
    parts_count: int = 1

class FullInvestigationAnalysis(BaseModel):
    case_id: str
    evidence: EvidenceMetadata
    email: EmailForensicDetail
    headers: List[HeaderDetail]
    routing: List[RoutingHop]
    attachments: List[AttachmentDetail]
    timeline: List[TimelineEvent]
    indicators: List[IndicatorDetail]
    risk_score: RiskScoreSummary
    body_analysis: BodyAnalysis
    summary_findings: str

class DashboardStats(BaseModel):
    total_cases: int
    emails_analyzed: int
    attachments_analyzed: int
    total_indicators: int
    unique_senders: int
    unique_domains: int
    recent_investigations: List[Dict[str, Any]]
    severity_distribution: Dict[str, int]
    top_sender_domains: List[Dict[str, Any]]
    attachment_types: List[Dict[str, Any]]
