import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileCode2,
  FileText,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import { getControlColor, getServiceStyle, SEVERITY_STYLES } from '../data/colorMap';
import type {
  HardeningStep,
  IncidentReportMeta,
  LogAnalysisResult,
  StepStatus,
} from '../types/palisade';

interface IncidentReportViewProps {
  meta: IncidentReportMeta;
  onUpdateMeta: (next: IncidentReportMeta) => void;
  analysis: LogAnalysisResult;
  steps: HardeningStep[];
  statuses: Record<string, StepStatus>;
  markdownOutput: string;
  onDownloadMarkdown: () => void;
}

export function IncidentReportView({
  meta,
  onUpdateMeta,
  analysis,
  steps,
  statuses,
  markdownOutput,
  onDownloadMarkdown,
}: IncidentReportViewProps) {
  const [viewMode, setViewMode] = useState<'formatted' | 'markdown'>('formatted');
  const [editingMeta, setEditingMeta] = useState(false);
  const [copied, setCopied] = useState(false);

  const chronologicalFindings = [...analysis.findings].sort((a, b) =>
    a.eventTime.localeCompare(b.eventTime)
  );

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(markdownOutput);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="no-print flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <div className="text-xs font-semibold text-rose-700">
            NIST SP 800-61r2 Incident Assessment · Template Parity: templates/incident_report.md.j2
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900">
            Security Incident Report — {meta.incidentId}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div
            className="inline-flex items-center p-1 bg-slate-200/70 rounded-md"
            role="tablist"
            aria-label="Report view format"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'formatted'}
              onClick={() => setViewMode('formatted')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                viewMode === 'formatted'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Formatted Report</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'markdown'}
              onClick={() => setViewMode('markdown')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                viewMode === 'markdown'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileCode2 className="h-3.5 w-3.5" />
              <span>Raw Markdown</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setEditingMeta((v) => !v)}
            className="px-3.5 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap"
          >
            {editingMeta ? 'Done Editing' : 'Edit Metadata'}
          </button>

          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-700" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-slate-500" />
                <span>Copy MD</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap"
          >
            <Printer className="h-3.5 w-3.5 text-slate-500" />
            <span>Print / PDF</span>
          </button>

          <button
            type="button"
            onClick={onDownloadMarkdown}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-md transition-colors whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download .md</span>
          </button>
        </div>
      </div>

      {/* Editable Report Metadata Panel */}
      {editingMeta && (
        <div className="no-print bg-white border border-rose-300 rounded-lg p-5 space-y-4">
          <div className="text-sm font-semibold text-slate-900">
            Customize Report Metadata &amp; Narrative (Synced to Repository Export)
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <label className="space-y-1 text-xs">
              <span className="font-medium text-slate-600">Incident ID</span>
              <input
                type="text"
                value={meta.incidentId}
                onChange={(e) => onUpdateMeta({ ...meta, incidentId: e.target.value })}
                className="w-full px-3 py-2 font-mono text-xs bg-slate-50 border border-slate-300 rounded-md focus:bg-white focus:border-rose-600 focus:outline-none"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-medium text-slate-600">AWS Account ID</span>
              <input
                type="text"
                value={meta.accountId}
                onChange={(e) => onUpdateMeta({ ...meta, accountId: e.target.value })}
                className="w-full px-3 py-2 font-mono text-xs bg-slate-50 border border-slate-300 rounded-md focus:bg-white focus:border-rose-600 focus:outline-none"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-medium text-slate-600">Lead Analyst</span>
              <input
                type="text"
                value={meta.analyst}
                onChange={(e) => onUpdateMeta({ ...meta, analyst: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-md focus:bg-white focus:border-rose-600 focus:outline-none"
              />
            </label>
            <label className="space-y-1 text-xs">
              <span className="font-medium text-slate-600">Containment Status</span>
              <input
                type="text"
                value={meta.status}
                onChange={(e) => onUpdateMeta({ ...meta, status: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-md focus:bg-white focus:border-rose-600 focus:outline-none"
              />
            </label>
          </div>

          <label className="block space-y-1 text-xs">
            <span className="font-medium text-slate-600">Executive Summary</span>
            <textarea
              rows={3}
              value={meta.executiveSummary}
              onChange={(e) => onUpdateMeta({ ...meta, executiveSummary: e.target.value })}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-md focus:bg-white focus:border-rose-600 focus:outline-none leading-relaxed"
            />
          </label>

          <label className="block space-y-1 text-xs">
            <span className="font-medium text-slate-600">Root Cause Analysis</span>
            <textarea
              rows={2}
              value={meta.rootCauseSummary}
              onChange={(e) => onUpdateMeta({ ...meta, rootCauseSummary: e.target.value })}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-md focus:bg-white focus:border-rose-600 focus:outline-none leading-relaxed"
            />
          </label>

          <label className="block space-y-1 text-xs">
            <span className="font-medium text-slate-600">Lessons Learned &amp; Hardening Proof</span>
            <textarea
              rows={2}
              value={meta.lessonsLearned}
              onChange={(e) => onUpdateMeta({ ...meta, lessonsLearned: e.target.value })}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-md focus:bg-white focus:border-rose-600 focus:outline-none leading-relaxed"
            />
          </label>
        </div>
      )}

      {viewMode === 'markdown' ? (
        <div className="bg-slate-950 rounded-lg border border-slate-800 overflow-hidden">
          <div className="px-4 py-2.5 border-b border-slate-800 flex items-center justify-between text-xs font-mono text-rose-300">
            <span>docs/incident_report_sample.md</span>
            <span>{markdownOutput.split('\n').length} lines</span>
          </div>
          <pre className="p-5 text-xs font-mono text-slate-100 overflow-x-auto leading-relaxed">
            {markdownOutput}
          </pre>
        </div>
      ) : (
        <article className="bg-white border border-slate-200 border-t-[3px] border-t-rose-600 rounded-lg divide-y divide-slate-200">
          {/* Document Masthead */}
          <div className="p-6 sm:p-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-rose-700">
                  Project Palisade · Formal Cloud Security Incident Assessment
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                  {meta.incidentId}: {meta.title}
                </h2>
              </div>
              <div className="text-right shrink-0">
                <div className="text-xs font-semibold text-rose-700">
                  Severity: {meta.severity}
                </div>
                <div className="text-xs text-emerald-700 font-semibold mt-0.5">
                  Status: {meta.status}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-slate-100 text-xs">
              <div className="p-3 rounded-md bg-slate-50 border border-slate-200">
                <div className="text-slate-500">AWS Account ID</div>
                <div className="mt-0.5 font-mono font-semibold text-slate-900 tabular-nums">
                  {meta.accountId}
                </div>
              </div>
              <div className="p-3 rounded-md bg-blue-50/60 border border-blue-200">
                <div className="text-blue-700 font-medium">Lead Analyst</div>
                <div className="mt-0.5 font-semibold text-slate-900">{meta.analyst}</div>
              </div>
              <div className="p-3 rounded-md bg-amber-50/60 border border-amber-200">
                <div className="text-amber-800 font-medium">Telemetry Window</div>
                <div className="mt-0.5 font-mono text-slate-900 tabular-nums">
                  {analysis.timeWindowStart.slice(0, 10)} · {analysis.totalEventsAnalyzed} events
                </div>
              </div>
              <div className="p-3 rounded-md bg-rose-50/60 border border-rose-200">
                <div className="text-rose-700 font-medium">Findings Summary</div>
                <div className="mt-0.5 font-mono text-slate-900 tabular-nums font-semibold">
                  {analysis.severityBreakdown.Critical} Crit · {analysis.severityBreakdown.High} High ·{' '}
                  {analysis.severityBreakdown.Medium} Med
                </div>
              </div>
            </div>
          </div>

          {/* 01. Executive Summary & Root Cause */}
          <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="p-5 rounded-lg bg-rose-50/40 border border-rose-200/80 space-y-2">
              <h3 className="font-display text-base font-semibold text-rose-950">
                01. Executive Summary
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed">{meta.executiveSummary}</p>
            </section>

            <section className="p-5 rounded-lg bg-amber-50/40 border border-amber-200/80 space-y-2">
              <h3 className="font-display text-base font-semibold text-amber-950">
                02. Root Cause Analysis
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed">{meta.rootCauseSummary}</p>
            </section>
          </div>

          {/* 03. Chronological Detection Timeline */}
          <section className="p-6 sm:p-8 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-base font-semibold text-slate-900">
                03. Chronological Telemetry Timeline
              </h3>
              <span className="font-mono text-xs tabular-nums text-slate-500">
                {analysis.timeWindowStart} → {analysis.timeWindowEnd}
              </span>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-md">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                    <th className="py-2.5 pl-4 pr-2">UTC Time</th>
                    <th className="py-2.5 px-2">Severity</th>
                    <th className="py-2.5 px-2">Service</th>
                    <th className="py-2.5 px-2">Rule / Action</th>
                    <th className="py-2.5 px-2">Principal</th>
                    <th className="py-2.5 px-2">Source IP</th>
                    <th className="py-2.5 pl-2 pr-4 text-right">MITRE</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {chronologicalFindings.map((f) => {
                    const sevStyle = SEVERITY_STYLES[f.severity];
                    const svcStyle = getServiceStyle(f.eventSource);
                    return (
                      <tr key={`${f.eventId}-${f.ruleId}`}>
                        <td className="py-2.5 pl-4 pr-2 font-mono tabular-nums text-slate-600 whitespace-nowrap">
                          {f.eventTime.replace('2026-04-12T', '').replace('Z', 'Z')}
                        </td>
                        <td className={`py-2.5 px-2 whitespace-nowrap font-semibold ${sevStyle.text}`}>
                          {f.severity}
                        </td>
                        <td className={`py-2.5 px-2 whitespace-nowrap font-semibold ${svcStyle.text}`}>
                          {svcStyle.label}
                        </td>
                        <td className="py-2.5 px-2 font-mono text-slate-900 whitespace-nowrap">
                          {f.ruleId} · {f.eventName}
                        </td>
                        <td className="py-2.5 px-2 font-mono text-slate-700 max-w-[180px] truncate">
                          {f.principal.replace('arn:aws:iam::482910479312:', '')}
                        </td>
                        <td className="py-2.5 px-2 font-mono tabular-nums text-slate-700 whitespace-nowrap">
                          {f.sourceIp}
                        </td>
                        <td className="py-2.5 pl-2 pr-4 text-right font-mono text-violet-700 whitespace-nowrap">
                          {f.mitreTechnique}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* 04 & 05. Indicators of Compromise */}
          <section className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <h3 className="font-display text-base font-semibold text-rose-900">
                04. Indicators of Compromise (Source IPs)
              </h3>
              <ul className="divide-y divide-slate-100 border-t border-b border-slate-200 text-xs">
                {analysis.topSourceIps.map((item) => (
                  <li key={item.ip} className="py-2.5 flex items-center justify-between">
                    <span className="font-mono font-semibold text-rose-700 tabular-nums">
                      {item.ip}
                    </span>
                    <span className="font-mono text-slate-600 tabular-nums">
                      {item.count} correlated findings
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="font-display text-base font-semibold text-violet-900">
                05. Affected AWS Principals
              </h3>
              <ul className="divide-y divide-slate-100 border-t border-b border-slate-200 text-xs">
                {analysis.affectedPrincipals.map((item) => (
                  <li key={item.principal} className="py-2.5 flex items-center justify-between gap-4">
                    <span className="font-mono text-violet-800 truncate">{item.principal}</span>
                    <span className="font-mono text-slate-600 tabular-nums shrink-0">
                      {item.count} findings
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* 06. Color-Mapped Hardening Verification */}
          <section className="p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <h3 className="font-display text-base font-semibold text-slate-900">
                06. Palisade Hardening Verification &amp; Lessons Learned
              </h3>
            </div>

            <p className="text-sm text-slate-700 leading-relaxed max-w-3xl">
              {meta.lessonsLearned}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
              {steps.map((s) => {
                const verified = statuses[s.id] === 'verified';
                const color = getControlColor(s.id);
                return (
                  <div
                    key={s.id}
                    className={`flex items-center justify-between gap-2 p-3 rounded-md border ${color.bgSoft} ${color.border} text-xs`}
                  >
                    <span className="text-slate-900 font-medium truncate">
                      <span className={`font-mono font-bold mr-1.5 ${color.text}`}>{s.number}</span>
                      {s.shortTitle}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-semibold shrink-0 ${
                        verified ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {verified && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}
                      <span>{verified ? 'Verified' : 'In Review'}</span>
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        </article>
      )}
    </div>
  );
}
