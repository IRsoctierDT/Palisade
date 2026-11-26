import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Download,
  FileJson,
  Play,
  RotateCcw,
  Search,
  ShieldAlert,
  Upload,
  X,
} from 'lucide-react';
import type {
  CloudTrailEvent,
  LogAnalysisResult,
  SecurityFinding,
  Severity,
} from '../types/palisade';
import { parseUploadedCloudTrailText } from '../data/sampleLogs';

interface LogAnalysisViewProps {
  events: CloudTrailEvent[];
  analysis: LogAnalysisResult;
  isCustomDataset: boolean;
  onReplaceEvents: (events: CloudTrailEvent[], custom: boolean) => void;
  onResetSampleDataset: () => void;
  onGoToIncidentReport: () => void;
  onDownloadFindingsJson: () => void;
}

const SEVERITY_FILTERS: ('All' | Severity)[] = ['All', 'Critical', 'High', 'Medium'];

export function LogAnalysisView({
  events,
  analysis,
  isCustomDataset,
  onReplaceEvents,
  onResetSampleDataset,
  onGoToIncidentReport,
  onDownloadFindingsJson,
}: LogAnalysisViewProps) {
  const [severityFilter, setSeverityFilter] = useState<'All' | Severity>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFinding, setSelectedFinding] = useState<SecurityFinding | null>(
    analysis.findings[0] || null
  );
  const [showCliModal, setShowCliModal] = useState(false);
  const [showUploadPanel, setShowUploadPanel] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);

  const filteredFindings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return analysis.findings.filter((f) => {
      if (severityFilter !== 'All' && f.severity !== severityFilter) {
        return false;
      }
      if (!q) return true;
      return (
        f.ruleId.toLowerCase().includes(q) ||
        f.title.toLowerCase().includes(q) ||
        f.eventName.toLowerCase().includes(q) ||
        f.principal.toLowerCase().includes(q) ||
        f.sourceIp.toLowerCase().includes(q) ||
        f.mitreTechnique.toLowerCase().includes(q)
      );
    });
  }, [analysis.findings, severityFilter, searchQuery]);

  const activeFinding =
    selectedFinding &&
    filteredFindings.some(
      (f) => f.eventId === selectedFinding.eventId && f.ruleId === selectedFinding.ruleId
    )
      ? selectedFinding
      : filteredFindings[0] || null;

  const handleParsePaste = () => {
    setUploadError(null);
    try {
      const parsed = parseUploadedCloudTrailText(pasteText);
      onReplaceEvents(parsed, true);
      setShowUploadPanel(false);
      setPasteText('');
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Unable to parse CloudTrail JSON.');
    }
  };

  const handleFileUpload = (file: File | undefined) => {
    if (!file) return;
    setUploadError(null);
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result || '');
        const parsed = parseUploadedCloudTrailText(text);
        onReplaceEvents(parsed, true);
        setShowUploadPanel(false);
      } catch (err) {
        setUploadError(err instanceof Error ? err.message : 'Invalid CloudTrail log file.');
      }
    };
    reader.readAsText(file);
  };

  const cliOutputPreview = `$ python3 scripts/analyze_logs.py --input data/sample_cloudtrail_logs.json --output output/analysis_findings.json

Palisade Analysis Complete: ${analysis.totalEventsAnalyzed} events inspected.
Time Window: ${analysis.timeWindowStart} -> ${analysis.timeWindowEnd}
Findings: ${analysis.totalFindings} total (Critical: ${analysis.severityBreakdown.Critical}, High: ${analysis.severityBreakdown.High}, Medium: ${analysis.severityBreakdown.Medium})
MITRE ATT&CK Techniques: ${analysis.mitreTechniques.join(', ') || 'None'}
Top Source IPs: ${analysis.topSourceIps.map((i) => `${i.ip} (${i.count})`).join(', ')}
Structured output written to: output/analysis_findings.json`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <div className="text-xs font-medium text-slate-500">
            Engine Parity: scripts/analyze_logs.py · {isCustomDataset ? 'Custom Uploaded Dataset' : 'data/sample_cloudtrail_logs.json'}
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900">
            CloudTrail Log Analysis Lab
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowUploadPanel((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap"
          >
            <Upload className="h-3.5 w-3.5 text-slate-500" />
            <span>Load Custom JSON</span>
          </button>

          {isCustomDataset && (
            <button
              type="button"
              onClick={onResetSampleDataset}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Sample</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowCliModal((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors whitespace-nowrap"
          >
            <Play className="h-3.5 w-3.5 text-slate-600" />
            <span>CLI Output</span>
          </button>

          <button
            type="button"
            onClick={onDownloadFindingsJson}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export Findings JSON</span>
          </button>
        </div>
      </div>

      {/* Optional Custom Upload / Paste Drawer */}
      {showUploadPanel && (
        <div className="bg-white border border-slate-300 rounded-lg p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-sm font-semibold text-slate-900">
                Ingest Custom AWS CloudTrail JSON or JSONL
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Accepts standard CloudTrail exports (&#123;&quot;Records&quot;: [...]&#125;), JSON arrays, or newline-delimited JSON.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowUploadPanel(false)}
              aria-label="Close upload panel"
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-800 bg-slate-50 border border-slate-300 hover:bg-slate-100 rounded-md cursor-pointer">
              <FileJson className="h-4 w-4 text-slate-600" />
              <span>Choose .json / .jsonl file</span>
              <input
                type="file"
                accept=".json,.jsonl,.txt"
                className="sr-only"
                onChange={(e) => handleFileUpload(e.target.files?.[0])}
              />
            </label>
            <span className="text-xs text-slate-500">or paste raw CloudTrail JSON below</span>
          </div>

          <textarea
            rows={5}
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
            placeholder='{"Records": [{"eventTime": "2026-04-12T10:00:00Z", "eventName": "StopLogging", ...}]}'
            className="w-full font-mono text-xs bg-slate-50 border border-slate-300 rounded-md p-3 focus:bg-white focus:border-blue-600 focus:outline-none"
          />

          {uploadError && (
            <div className="flex items-center gap-2 text-xs text-red-700 font-medium">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{uploadError}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowUploadPanel(false)}
              className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleParsePaste}
              disabled={!pasteText.trim()}
              className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md disabled:opacity-40"
            >
              Run Palisade Analyzer
            </button>
          </div>
        </div>
      )}

      {/* Optional CLI Execution Preview */}
      {showCliModal && (
        <div className="bg-slate-900 text-slate-100 rounded-lg p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-300">
              scripts/analyze_logs.py — Execution Summary
            </span>
            <button
              type="button"
              onClick={() => setShowCliModal(false)}
              className="text-xs text-slate-400 hover:text-white"
            >
              Dismiss
            </button>
          </div>
          <pre className="text-xs font-mono text-slate-200 overflow-x-auto leading-relaxed">
            {cliOutputPreview}
          </pre>
        </div>
      )}

      {/* Telemetry Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 border border-slate-200 rounded-lg bg-white divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        <div className="p-4">
          <div className="text-xs text-slate-500">Events Inspected</div>
          <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-slate-900">
            {events.length}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-slate-500">Critical Findings</div>
          <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-red-700">
            {analysis.severityBreakdown.Critical}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-slate-500">High Findings</div>
          <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-amber-700">
            {analysis.severityBreakdown.High}
          </div>
        </div>
        <div className="p-4">
          <div className="text-xs text-slate-500">Medium / Guardrail Hits</div>
          <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-slate-800">
            {analysis.severityBreakdown.Medium}
          </div>
        </div>
        <div className="p-4 col-span-2 lg:col-span-1">
          <div className="text-xs text-slate-500">MITRE Techniques</div>
          <div className="mt-1 font-mono text-xl font-semibold tabular-nums text-slate-900">
            {analysis.mitreTechniques.length}
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-md self-start" role="tablist" aria-label="Filter findings by severity">
          {SEVERITY_FILTERS.map((sev) => {
            const active = severityFilter === sev;
            return (
              <button
                key={sev}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSeverityFilter(sev)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {sev}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search rule, event, IP, or principal..."
            aria-label="Search CloudTrail findings"
            className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-300 rounded-md focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
        </div>
      </div>

      {/* Findings Table + Raw Event Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700">
              Correlated Detection Findings
            </span>
            <span className="font-mono text-xs tabular-nums text-slate-500">
              Showing {filteredFindings.length} of {analysis.totalFindings}
            </span>
          </div>

          {filteredFindings.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <p className="text-sm font-medium text-slate-900">No matching findings</p>
              <p className="text-xs text-slate-500">
                Try clearing your severity filter or search query to inspect all analyzed events.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                    <th className="py-2.5 pl-4 pr-2">Severity</th>
                    <th className="py-2.5 px-2">Rule / Event</th>
                    <th className="py-2.5 px-2">Source IP</th>
                    <th className="py-2.5 pl-2 pr-4 text-right">Time (UTC)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredFindings.map((finding) => {
                    const isSelected =
                      activeFinding &&
                      activeFinding.eventId === finding.eventId &&
                      activeFinding.ruleId === finding.ruleId;

                    const sevColor =
                      finding.severity === 'Critical'
                        ? 'text-red-700 font-semibold'
                        : finding.severity === 'High'
                          ? 'text-amber-700 font-semibold'
                          : 'text-slate-700 font-medium';

                    return (
                      <tr
                        key={`${finding.eventId}-${finding.ruleId}`}
                        onClick={() => setSelectedFinding(finding)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className={`py-3 pl-4 pr-2 whitespace-nowrap ${sevColor}`}>
                          {finding.severity}
                        </td>
                        <td className="py-3 px-2">
                          <div className="font-medium text-slate-900">
                            <span className="font-mono text-slate-600">{finding.ruleId}</span> ·{' '}
                            {finding.eventName}
                          </div>
                          <div className="text-[11px] text-slate-500 truncate max-w-[260px]">
                            {finding.principal.replace('arn:aws:iam::482910479312:', '')} ·{' '}
                            {finding.mitreTechnique}
                          </div>
                        </td>
                        <td className="py-3 px-2 font-mono tabular-nums text-slate-700 whitespace-nowrap">
                          {finding.sourceIp}
                        </td>
                        <td className="py-3 pl-2 pr-4 text-right font-mono tabular-nums text-slate-500 whitespace-nowrap">
                          {finding.eventTime.replace('2026-04-12T', '').replace('Z', '')}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Raw Event & Containment Inspector */}
        <div className="xl:col-span-5 bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700">Event &amp; Rule Inspector</span>
            {activeFinding && (
              <span className="font-mono text-xs text-slate-500">{activeFinding.eventId}</span>
            )}
          </div>

          {activeFinding ? (
            <div className="p-5 space-y-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs">
                  <ShieldAlert
                    className={`h-4 w-4 shrink-0 ${
                      activeFinding.severity === 'Critical'
                        ? 'text-red-700'
                        : activeFinding.severity === 'High'
                          ? 'text-amber-700'
                          : 'text-slate-600'
                    }`}
                  />
                  <span className="font-semibold text-slate-900">
                    {activeFinding.ruleId} · {activeFinding.severity}
                  </span>
                  <span className="text-slate-400">·</span>
                  <span className="font-mono text-slate-600">{activeFinding.mitreTechnique}</span>
                  <span className="text-slate-400">·</span>
                  <span className="text-slate-600">{activeFinding.cisControl}</span>
                </div>
                <h3 className="font-display text-base font-semibold text-slate-900">
                  {activeFinding.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">{activeFinding.summary}</p>
              </div>

              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-md space-y-1">
                <div className="text-[11px] font-semibold text-slate-700">
                  Recommended Containment Action
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {activeFinding.recommendedAction}
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-slate-600">
                  Raw CloudTrail JSON Payload
                </div>
                <pre className="text-[11px] font-mono bg-slate-900 text-slate-100 rounded-md p-3.5 overflow-x-auto max-h-80 leading-relaxed">
                  {JSON.stringify(activeFinding.rawEvent, null, 2)}
                </pre>
              </div>

              <div className="pt-2 border-t border-slate-100 flex justify-end">
                <button
                  type="button"
                  onClick={onGoToIncidentReport}
                  className="text-xs font-semibold text-blue-700 hover:underline"
                >
                  Open Correlated Incident Report →
                </button>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-slate-500">
              Select a finding from the table to inspect the raw CloudTrail event payload.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
