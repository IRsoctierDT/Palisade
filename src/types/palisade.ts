export type NavSection =
  | 'overview'
  | 'hardening'
  | 'logs'
  | 'incident'
  | 'repository';

export type StepStatus = 'verified' | 'in_progress' | 'pending';

export type Severity = 'Critical' | 'High' | 'Medium' | 'Low' | 'Info';

export interface ConfigFieldItem {
  label: string;
  value: string;
  status: 'exposed' | 'hardened' | 'neutral';
  detail?: string;
}

export interface BeforeAfterSnapshot {
  consolePath: string;
  serviceName: string;
  awsRegion: string;
  beforeSummary: string;
  afterSummary: string;
  beforeFields: ConfigFieldItem[];
  afterFields: ConfigFieldItem[];
  beforeCodeLabel?: string;
  beforeCode?: string;
  afterCodeLabel?: string;
  afterCode?: string;
}

export interface HardeningStep {
  id: string;
  number: string;
  shortTitle: string;
  title: string;
  cisControl: string;
  category: string;
  riskSummary: string;
  whyItMatters: string;
  attackPrevented: string;
  procedure: string[];
  verificationCli: string;
  verificationOutput: string;
  policySnippetTitle?: string;
  policySnippet?: string;
  defaultDecisionNote: string;
  snapshot: BeforeAfterSnapshot;
}

export interface CloudTrailUserIdentity {
  type: string;
  principalId?: string;
  arn?: string;
  accountId?: string;
  userName?: string;
}

export interface CloudTrailEvent {
  eventVersion: string;
  userIdentity: CloudTrailUserIdentity;
  eventTime: string;
  eventSource: string;
  eventName: string;
  awsRegion: string;
  sourceIPAddress: string;
  userAgent: string;
  requestParameters: Record<string, unknown> | null;
  responseElements: Record<string, unknown> | null;
  additionalEventData?: Record<string, unknown>;
  errorCode?: string;
  errorMessage?: string;
  eventID: string;
}

export interface SecurityFinding {
  ruleId: string;
  title: string;
  severity: Severity;
  mitreTechnique: string;
  cisControl: string;
  eventId: string;
  eventTime: string;
  eventSource: string;
  eventName: string;
  principal: string;
  sourceIp: string;
  awsRegion: string;
  summary: string;
  recommendedAction: string;
  rawEvent: CloudTrailEvent;
}

export interface LogAnalysisResult {
  generatedAtUtc: string;
  totalEventsAnalyzed: number;
  totalFindings: number;
  timeWindowStart: string;
  timeWindowEnd: string;
  uniqueSourceIps: number;
  severityBreakdown: Record<Severity, number>;
  mitreTechniques: string[];
  topSourceIps: { ip: string; count: number }[];
  affectedPrincipals: { principal: string; count: number }[];
  findings: SecurityFinding[];
}

export interface IncidentReportMeta {
  incidentId: string;
  title: string;
  analyst: string;
  accountId: string;
  severity: Severity;
  status: string;
  executiveSummary: string;
  rootCauseSummary: string;
  lessonsLearned: string;
}

export interface RepoFileEntry {
  path: string;
  name: string;
  folder: string;
  language: 'markdown' | 'python' | 'json' | 'jinja' | 'text';
  description: string;
  content: string;
  dynamic?: boolean;
}
