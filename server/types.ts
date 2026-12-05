export type ChannelType = 'sms' | 'whatsapp' | 'email' | 'call' | 'url';

export type ApiRiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface ApiEvidenceItem {
  text: string;
  reason: string;
  severity: ApiRiskLevel;
}

export interface ScamAnalysisApiResponse {
  risk_score: number;
  risk_level: ApiRiskLevel;
  verdict: string;
  summary: string;
  detected_tactics: string[];
  evidence: ApiEvidenceItem[];
  red_flags: string[];
  recommended_actions: string[];
  verification_steps: string[];
}

export interface SanitizedSubmission {
  channel: ChannelType;
  content: string;
}
