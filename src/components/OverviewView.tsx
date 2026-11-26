import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  FolderGit2,
  ShieldAlert,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import type {
  HardeningStep,
  LogAnalysisResult,
  NavSection,
  StepStatus,
} from '../types/palisade';

interface OverviewViewProps {
  steps: HardeningStep[];
  statuses: Record<string, StepStatus>;
  analysis: LogAnalysisResult;
  accountId: string;
  incidentId: string;
  onNavigate: (section: NavSection, stepId?: string) => void;
  onDownloadRepoZip: () => void;
}

export function OverviewView({
  steps,
  statuses,
  analysis,
  accountId,
  incidentId,
  onNavigate,
  onDownloadRepoZip,
}: OverviewViewProps) {
  const verifiedCount = steps.filter((s) => statuses[s.id] === 'verified').length;
  const criticalFindings = analysis.findings.filter((f) => f.severity === 'Critical');

  return (
    <div className="space-y-8">
      {/* Executive Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-slate-200">
        <div className="max-w-3xl space-y-2.5">
          <div className="text-xs font-medium text-slate-500">
            AWS Security Audit Assessment · Account {accountId} · Incident {incidentId}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Project Palisade: Cloud Hardening &amp; Incident Response Audit
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
            Complete AWS Free-Tier baseline hardening documentation, 20-event CloudTrail forensic
            dataset, Python log-analysis and Jinja2 report-generation repository, and formal
            incident assessment—built to demonstrate practical cloud security execution.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('hardening')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <span>Open Hardening Guide</span>
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onDownloadRepoZip}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <Download className="h-4 w-4 text-slate-500" />
            <span>Download Python Repo</span>
          </button>
        </div>
      </section>

      {/* 4-Column Quantitative KPI Strip (Flat Single-Elevation) */}
      <section aria-label="Assessment metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-slate-200 rounded-lg bg-white divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Hardening Controls Verified</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-semibold tabular-nums text-slate-900">
              {verifiedCount}/{steps.length}
            </span>
            <span className="text-xs text-emerald-700 font-medium">CIS v3.0 Aligned</span>
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Root MFA, IAM, CloudTrail, Billing, S3
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">CloudTrail Events Analyzed</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-semibold tabular-nums text-slate-900">
              {analysis.totalEventsAnalyzed}
            </span>
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              {analysis.uniqueSourceIps} IPs
            </span>
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Multi-stage intrusion &amp; containment log
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Security Findings Triggered</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-semibold tabular-nums text-slate-900">
              {analysis.totalFindings}
            </span>
            <span className="text-xs font-medium text-red-700 font-mono tabular-nums">
              {analysis.severityBreakdown.Critical} Critical · {analysis.severityBreakdown.High} High
            </span>
          </div>
          <div className="mt-1 text-xs text-slate-500">
            7 deterministic MITRE ATT&amp;CK rules
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Repository Deliverables</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-semibold tabular-nums text-slate-900">
              11 Files
            </span>
            <span className="text-xs text-slate-600 font-medium">Python 3 + Jinja2</span>
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Scripts, templates, policies, docs &amp; data
          </div>
        </div>
      </section>

      {/* Assessment Deliverables Checklist (3 Pillars matching prompt tree) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Security Audit Assessment Deliverables
          </h2>
          <span className="text-xs text-slate-500">
            Click any deliverable to inspect or edit
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <button
            type="button"
            onClick={() => onNavigate('hardening')}
            className="group text-left bg-white border border-slate-200 hover:border-slate-400 rounded-lg p-5 transition-colors flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                <span>01 · Cloud Hardening</span>
                <ShieldCheck className="h-4 w-4 text-emerald-700" />
              </div>
              <h3 className="mt-2 font-display text-base font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                AWS Hardening Documentation
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                Step-by-step execution guide across all 7 AWS controls with risk rationale, CLI
                verification outputs, decision log, and interactive Before/After configuration captures.
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-medium text-slate-700">
              <span className="font-mono tabular-nums">{verifiedCount} of {steps.length} controls verified</span>
              <span className="text-blue-700 group-hover:underline">Review guide →</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('logs')}
            className="group text-left bg-white border border-slate-200 hover:border-slate-400 rounded-lg p-5 transition-colors flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                <span>02 · Sample Log Dataset</span>
                <Terminal className="h-4 w-4 text-slate-700" />
              </div>
              <h3 className="mt-2 font-display text-base font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                CloudTrail Dataset &amp; Python Analyzer
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                Realistic 20-event AWS CloudTrail intrusion dataset analyzed by Palisade&apos;s
                deterministic rule engine (<code className="text-xs">scripts/analyze_logs.py</code>), with custom log upload support.
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-medium text-slate-700">
              <span className="font-mono tabular-nums">{analysis.totalFindings} findings across {analysis.mitreTechniques.length} MITRE IDs</span>
              <span className="text-blue-700 group-hover:underline">Inspect logs →</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('incident')}
            className="group text-left bg-white border border-slate-200 hover:border-slate-400 rounded-lg p-5 transition-colors flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                <span>03 · Formal Report</span>
                <FileText className="h-4 w-4 text-blue-700" />
              </div>
              <h3 className="mt-2 font-display text-base font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                Full Security Incident Report
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                Complete NIST-aligned incident report ({incidentId}) correlating timeline telemetry,
                root cause, IoCs, containment commands, and Palisade control verification.
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-medium text-slate-700">
              <span>Markdown &amp; PDF export ready</span>
              <span className="text-blue-700 group-hover:underline">Open report →</span>
            </div>
          </button>
        </div>
      </section>

      {/* Two-Column Operational Split: Hardening Matrix + Critical Findings */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* 7-Step Hardening Status Table */}
        <section className="xl:col-span-7 bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                AWS Hardening Baseline Controls
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Practical implementation checklist mapped to CIS AWS Foundations Benchmark v3.0
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('hardening')}
              className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap shrink-0"
            >
              View all steps
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold text-slate-500">
                  <th className="py-2.5 pl-5 pr-3 w-12">Step</th>
                  <th className="py-2.5 px-3">Control</th>
                  <th className="py-2.5 px-3">CIS Ref</th>
                  <th className="py-2.5 pl-3 pr-5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {steps.map((step) => {
                  const st = statuses[step.id] || 'pending';
                  return (
                    <tr
                      key={step.id}
                      onClick={() => onNavigate('hardening', step.id)}
                      className="hover:bg-slate-50 cursor-pointer transition-colors"
                    >
                      <td className="py-3 pl-5 pr-3 font-mono text-xs tabular-nums text-slate-500">
                        {step.number}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-medium text-slate-900">{step.shortTitle}</div>
                        <div className="text-xs text-slate-500 truncate max-w-xs">
                          {step.category}
                        </div>
                      </td>
                      <td className="py-3 px-3 font-mono text-xs text-slate-600 whitespace-nowrap">
                        {step.cisControl}
                      </td>
                      <td className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                        {st === 'verified' ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-800">
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                            <span>Verified</span>
                          </span>
                        ) : st === 'in_progress' ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-800">
                            <Clock className="h-3.5 w-3.5 text-amber-600" />
                            <span>In Progress</span>
                          </span>
                        ) : (
                          <span className="text-xs font-medium text-slate-500">Pending</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Critical Log Findings + Repo Snapshot */}
        <div className="xl:col-span-5 space-y-6">
          <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Critical Telemetry Highlights
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Highest-severity detections from sample_cloudtrail_logs.json
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('logs')}
                className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap shrink-0"
              >
                Inspect all
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {criticalFindings.slice(0, 4).map((finding) => (
                <div key={`${finding.eventId}-${finding.ruleId}`} className="px-5 py-3.5 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700">
                      <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                      <span>{finding.ruleId} · Critical</span>
                    </span>
                    <span className="font-mono text-[11px] tabular-nums text-slate-500">
                      {finding.eventTime.replace('2026-04-12T', '').replace('Z', ' UTC')}
                    </span>
                  </div>
                  <div className="text-sm font-medium text-slate-900">{finding.title}</div>
                  <div className="text-xs text-slate-600">
                    <span className="font-mono text-slate-800">{finding.eventName}</span> · IP{' '}
                    <span className="font-mono tabular-nums">{finding.sourceIp}</span> ·{' '}
                    <span className="font-mono">{finding.mitreTechnique}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FolderGit2 className="h-4 w-4 text-slate-700" />
                <h2 className="font-display text-sm font-semibold text-slate-900">
                  Python CLI Pipeline Ready
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('repository')}
                className="text-xs font-medium text-blue-700 hover:underline"
              >
                Browse repo →
              </button>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Run Palisade locally from the exported repository structure to parse CloudTrail JSON
              logs and compile Jinja2 incident reports.
            </p>
            <pre className="text-[11px] font-mono bg-slate-900 text-slate-100 rounded-md p-3.5 overflow-x-auto leading-relaxed">
{`pip install -r requirements.txt
python3 scripts/analyze_logs.py -i data/sample_cloudtrail_logs.json
python3 scripts/generate_report.py -f output/analysis_findings.json`}
            </pre>
          </section>
        </div>
      </div>
    </div>
  );
}
