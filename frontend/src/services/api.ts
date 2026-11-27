import { Case, CaseCreatePayload, DashboardStats, EvidenceMetadata, FullInvestigationAnalysis } from '../types/forensic';

const API_BASE = '/api';

export const apiService = {
  // Cases
  async getCases(): Promise<Case[]> {
    const res = await fetch(`${API_BASE}/cases`);
    if (!res.ok) throw new Error('Failed to fetch cases');
    return res.json();
  },

  async getCase(caseId: string): Promise<Case> {
    const res = await fetch(`${API_BASE}/cases/${caseId}`);
    if (!res.ok) throw new Error(`Failed to fetch case ${caseId}`);
    return res.json();
  },

  async createCase(payload: CaseCreatePayload): Promise<Case> {
    const res = await fetch(`${API_BASE}/cases`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Failed to create case');
    return res.json();
  },

  async deleteCase(caseId: string): Promise<void> {
    const res = await fetch(`${API_BASE}/cases/${caseId}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error(`Failed to delete case ${caseId}`);
  },

  // Evidence & Investigation
  async uploadEvidence(caseId: string, file: File): Promise<FullInvestigationAnalysis> {
    const formData = new FormData();
    formData.append('case_id', caseId);
    formData.append('file', file);

    const res = await fetch(`${API_BASE}/evidence/upload`, {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Failed to upload and analyze evidence' }));
      throw new Error(err.detail || 'Failed to upload evidence');
    }
    return res.json();
  },

  async getCaseEvidence(caseId: string): Promise<EvidenceMetadata[]> {
    const res = await fetch(`${API_BASE}/evidence/case/${caseId}`);
    if (!res.ok) throw new Error('Failed to fetch case evidence');
    return res.json();
  },

  async getAnalysis(evidenceId: string): Promise<FullInvestigationAnalysis> {
    const res = await fetch(`${API_BASE}/evidence/${evidenceId}/analysis`);
    if (!res.ok) throw new Error(`Failed to fetch analysis for evidence ${evidenceId}`);
    return res.json();
  },

  getReportDownloadUrl(evidenceId: string): string {
    return `${API_BASE}/evidence/${evidenceId}/report`;
  },

  // Dashboard
  async getDashboardStats(): Promise<DashboardStats> {
    const res = await fetch(`${API_BASE}/dashboard/stats`);
    if (!res.ok) throw new Error('Failed to fetch dashboard statistics');
    return res.json();
  }
};
