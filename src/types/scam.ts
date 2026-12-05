export type ChannelType = 'sms' | 'whatsapp' | 'email' | 'call' | 'url';

export type RiskLevel = 'critical' | 'high' | 'medium' | 'low';

export type ApiRiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type TacticCategory =
  | 'urgency'
  | 'authority'
  | 'isolation'
  | 'financial_bait'
  | 'credential_trap'
  | 'link_deception';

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

export interface EvidenceSpan {
  start: number;
  end: number;
  text: string;
  category: TacticCategory;
  label: string;
  explanation: string;
}

export interface DetectedTactic {
  category: TacticCategory;
  title: string;
  severity: 'high' | 'medium' | 'low';
  weight: number;
  matches: string[];
  psychologicalMechanism: string;
}

export interface UrlFinding {
  raw: string;
  hostname: string;
  protocol: string;
  riskLevel: 'high' | 'medium' | 'low';
  flags: string[];
}

export interface ActionStep {
  id: string;
  title: string;
  detail: string;
  priority: 'immediate' | 'verify' | 'report';
}

export interface AnalysisResult {
  id: string;
  analyzedAt: string;
  channel: ChannelType;
  inputText: string;
  riskScore: number;
  riskLevel: RiskLevel;
  scamArchetype: string;
  verdictHeadline: string;
  calmSummary: string;
  tactics: DetectedTactic[];
  evidenceSpans: EvidenceSpan[];
  unmatchedEvidence: ApiEvidenceItem[];
  redFlags: string[];
  urlFindings: UrlFinding[];
  nextSteps: ActionStep[];
  verificationSteps: string[];
  verificationQuestion: string;
  providerMode: 'gemini' | 'local-fallback';
  fallbackNotice?: string;
}

export type EngineConnectionStatus =
  | 'checking'
  | 'gemini'
  | 'unconfigured'
  | 'offline';

export interface SampleScenario {
  id: string;
  title: string;
  channel: ChannelType;
  categoryTag: string;
  isSafeControl?: boolean;
  content: string;
  contextNote: string;
}

export interface SafetyHelpline {
  id: string;
  name: string;
  contact: string;
  href?: string;
  purpose: string;
  whenToUse: string;
}

export interface ScamPlaybookItem {
  id: string;
  title: string;
  hookChannel: string;
  tacticSummary: string;
  commonOpeningLine: string;
  realityCheck: string;
}
