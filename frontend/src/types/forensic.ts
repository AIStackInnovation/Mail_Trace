export interface Case {
  case_id: string;
  case_name: string;
  description?: string;
  investigator: string;
  reference_number?: string;
  created_at: string;
  status: string;
  evidence_count?: number;
  risk_score?: number | null;
  severity?: string | null;
}

export interface CaseCreatePayload {
  case_name: string;
  description?: string;
  investigator: string;
  reference_number?: string;
}

export interface EvidenceMetadata {
  evidence_id: string;
  case_id: string;
  filename: string;
  file_size: number;
  sha256: string;
  md5: string;
  uploaded_at: string;
  is_duplicate: boolean;
  duplicate_of?: string[];
}

export interface HeaderDetail {
  name: string;
  value: string;
  category: string;
  meaning: string;
  is_suspicious: boolean;
}

export interface RoutingHop {
  hop_number: number;
  from_host?: string;
  by_host?: string;
  observed_ip?: string;
  timestamp?: string;
  protocol?: string;
  raw_header: string;
}

export interface AttachmentDetail {
  attachment_id: string;
  evidence_id: string;
  filename: string;
  file_extension: string;
  mime_type: string;
  size: number;
  sha256: string;
  md5: string;
  detected_type: string;
  is_extension_mismatch: boolean;
  is_executable_or_script: boolean;
  content_disposition?: string;
}

export interface IndicatorDetail {
  rule_id: string;
  name: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  score: number;
  explanation: string;
  evidence_support: string;
}

export interface RiskScoreBreakdown {
  rule_id: string;
  name: string;
  points: number;
  severity: string;
}

export interface RiskScoreSummary {
  total_score: number;
  severity: 'Low' | 'Moderate' | 'High' | 'Critical';
  score_breakdown: RiskScoreBreakdown[];
  methodology: string;
}

export interface TimelineEvent {
  event_id: string;
  timestamp?: string;
  title: string;
  description: string;
  category: 'email_date' | 'routing_hop' | 'evidence_upload' | 'analysis';
  source: string;
  order: number;
}

export interface BodyAnalysis {
  urls: { url: string; domain: string; context: string }[];
  domains: string[];
  email_addresses: string[];
  suspicious_keywords: string[];
}

export interface EmailForensicDetail {
  evidence_id: string;
  case_id: string;
  from_address: string;
  from_domain?: string;
  to_addresses: string[];
  cc_addresses: string[];
  bcc_addresses: string[];
  reply_to?: string;
  reply_to_domain?: string;
  subject: string;
  date_str?: string;
  message_id?: string;
  return_path?: string;
  authentication_results?: string;
  dkim_signature?: string;
  received_spf?: string;
  user_agent?: string;
  x_mailer?: string;
  content_type?: string;
  body_plain?: string;
  body_html_sanitized?: string;
  is_multipart: boolean;
  parts_count: number;
}

export interface FullInvestigationAnalysis {
  case_id: string;
  evidence: EvidenceMetadata;
  email: EmailForensicDetail;
  headers: HeaderDetail[];
  routing: RoutingHop[];
  attachments: AttachmentDetail[];
  timeline: TimelineEvent[];
  indicators: IndicatorDetail[];
  risk_score: RiskScoreSummary;
  body_analysis: BodyAnalysis;
  summary_findings: string;
}

export interface DashboardStats {
  total_cases: number;
  emails_analyzed: number;
  attachments_analyzed: number;
  total_indicators: number;
  unique_senders: number;
  unique_domains: number;
  recent_investigations: {
    case_id: string;
    case_name: string;
    evidence_id: string;
    filename: string;
    subject: string;
    sender: string;
    risk_score: number;
    severity: string;
    date_analyzed: string;
  }[];
  severity_distribution: {
    Low: number;
    Moderate: number;
    High: number;
    Critical: number;
  };
  top_sender_domains: { domain: string; count: number }[];
  attachment_types: { name: string; value: number }[];
}
