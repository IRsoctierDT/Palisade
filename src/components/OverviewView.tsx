import { useMemo, useState } from 'react';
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
import {
  getControlColor,
  getServiceStyle,
  SECTION_COLORS,
  SEVERITY_STYLES,
} from '../data/colorMap';
import type {
  CloudTrailEvent,
  HardeningStep,
  LogAnalysisResult,
  NavSection,
  StepStatus,
} from '../types/palisade';

interface OverviewViewProps {
  steps: HardeningStep[];
  statuses: Record<string, StepStatus>;
  onCycleStepStatus: (stepId: string) => void;
  events: CloudTrailEvent[];
  analysis: LogAnalysisResult;
  accountId: string;
  incidentId: string;
  onNavigate: (section: NavSection, stepId?: string) => void;
  onDownloadRepoZip: () => void;
}

function classifyEventOutcome(evt: CloudTrailEvent): {
  category: 'adversary' | 'blocked' | 'containment' | 'normal';
  label: string;
  hex: string;
  barClass: string;
  textClass: string;
} {
  if (
    evt.errorCode === 'AccessDenied' ||
    evt.errorCode === 'Client.UnauthorizedOperation' ||
    evt.errorMessage === 'Failed authentication'
  ) {
    return {
      category: 'blocked',
      label: 'Blocked by Guardrail',
      hex: '#D97706',
      barClass: 'bg-amber-500 hover:bg-amber-600',
      textClass: 'text-amber-800',
    };
  }
  if (
    ['TerminateInstances', 'UpdateAccessKey', 'DetachUserPolicy', 'DeleteLoginProfile', 'PutAccountPublicAccessBlock'].includes(
      evt.eventName
    )
  ) {
    return {
      category: 'containment',
      label: 'Containment Action',
      hex: '#2563EB',
      barClass: 'bg-blue-600 hover:bg-blue-700',
      textClass: 'text-blue-700',
    };
  }
  if (
    ['CreateAccessKey', 'AttachUserPolicy', 'RunInstances', 'StopLogging', 'PutBucketPolicy'].includes(
      evt.eventName
    ) ||
    (evt.eventName === 'ConsoleLogin' && evt.additionalEventData?.MFAUsed === 'No')
  ) {
    return {
      category: 'adversary',
      label: 'Threat Activity',
      hex: '#E11D48',
      barClass: 'bg-rose-600 hover:bg-rose-700',
      textClass: 'text-rose-700',
    };
  }
  return {
    category: 'normal',
    label: 'Authorized Audit',
    hex: '#059669',
    barClass: 'bg-emerald-500 hover:bg-emerald-600',
    textClass: 'text-emerald-700',
  };
}

export function OverviewView({
  steps,
  statuses,
  onCycleStepStatus,
  events,
  analysis,
  accountId,
  incidentId,
  onNavigate,
  onDownloadRepoZip,
}: OverviewViewProps) {
  const [selectedTimelineId, setSelectedTimelineId] = useState<string>(
    events[7]?.eventID || events[0]?.eventID || ''
  );

  const verifiedCount = steps.filter((s) => statuses[s.id] === 'verified').length;
  const inProgressCount = steps.filter((s) => statuses[s.id] === 'in_progress').length;
  const coveragePct = Math.round((verifiedCount / Math.max(steps.length, 1)) * 100);

  const serviceBreakdown = useMemo(() => {
    const counts = new Map<string, number>();
    for (const evt of events) {
      counts.set(evt.eventSource, (counts.get(evt.eventSource) || 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([source, count]) => ({
        source,
        count,
        style: getServiceStyle(source),
      }))
      .sort((a, b) => b.count - a.count);
  }, [events]);

  const maxServiceCount = Math.max(1, ...serviceBreakdown.map((s) => s.count));

  const selectedEvent =
    events.find((e) => e.eventID === selectedTimelineId) || events[0] || null;
  const selectedOutcome = selectedEvent ? classifyEventOutcome(selectedEvent) : null;

  // Segmented 7-Control Donut Math
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const gapPx = 5;
  const segLength = circumference / steps.length - gapPx;

  const totalSev = Math.max(
    1,
    analysis.severityBreakdown.Critical +
      analysis.severityBreakdown.High +
      analysis.severityBreakdown.Medium
  );

  return (
    <div className="space-y-6">
      {/* Compact Command Header */}
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white border border-slate-200 border-t-[3px] border-t-blue-600 rounded-lg p-5 sm:p-6">
        <div className="space-y-1.5">
          <div className="text-xs font-medium text-blue-700">
            Palisade Security Operations · AWS Account {accountId} · Incident {incidentId}
          </div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Cloud Hardening &amp; Threat Telemetry Dashboard
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Monitor all 7 color-mapped AWS baseline controls, inspect CloudTrail intrusion telemetry
            by service and severity, and export the complete Python audit repository.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('hardening')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-md transition-colors whitespace-nowrap"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>Hardening Playbook</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('logs')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-md transition-colors whitespace-nowrap"
          >
            <Terminal className="h-4 w-4" />
            <span>Log Analysis Lab</span>
          </button>
          <button
            type="button"
            onClick={onDownloadRepoZip}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 rounded-md transition-colors whitespace-nowrap"
          >
            <Download className="h-4 w-4" />
            <span>Export Python Repo</span>
          </button>
        </div>
      </section>

      {/* 4-Column Color-Mapped KPI Cards */}
      <section aria-label="Dashboard KPIs" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('hardening')}
          className="text-left bg-white border border-slate-200 border-t-[3px] border-t-emerald-600 hover:border-emerald-300 rounded-lg p-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-800">AWS Hardening Baseline</span>
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-bold tabular-nums text-slate-900">
              {verifiedCount}/{steps.length}
            </span>
            <span className="font-mono text-xs font-semibold text-emerald-700 tabular-nums">
              {coveragePct}% verified
            </span>
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            {inProgressCount > 0 ? `${inProgressCount} in progress` : 'All 7 CIS v3.0 controls active'}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('logs')}
          className="text-left bg-white border border-slate-200 border-t-[3px] border-t-amber-500 hover:border-amber-300 rounded-lg p-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-amber-800">CloudTrail Telemetry</span>
            <Terminal className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-bold tabular-nums text-slate-900">
              {analysis.totalEventsAnalyzed}
            </span>
            <span className="font-mono text-xs font-medium text-amber-800 tabular-nums">
              {serviceBreakdown.length} AWS services
            </span>
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            {analysis.uniqueSourceIps} unique IPs · 7 Python rules
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('incident')}
          className="text-left bg-white border border-slate-200 border-t-[3px] border-t-rose-600 hover:border-rose-300 rounded-lg p-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-rose-800">Incident Findings</span>
            <ShieldAlert className="h-4 w-4 text-rose-600" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-bold tabular-nums text-slate-900">
              {analysis.totalFindings}
            </span>
            <span className="font-mono text-xs font-semibold text-rose-700 tabular-nums">
              {analysis.severityBreakdown.Critical} Critical · {analysis.severityBreakdown.High} High
            </span>
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            {analysis.mitreTechniques.length} MITRE ATT&amp;CK techniques mapped
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('repository')}
          className="text-left bg-white border border-slate-200 border-t-[3px] border-t-indigo-600 hover:border-indigo-300 rounded-lg p-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-indigo-800">Python Audit Repo</span>
            <FolderGit2 className="h-4 w-4 text-indigo-600" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-bold tabular-nums text-slate-900">
              11 Files
            </span>
            <span className="font-mono text-xs font-medium text-indigo-700">
              Python + Jinja2
            </span>
          </div>
          <div className="mt-1.5 text-xs text-slate-500">
            Scripts, templates, IAM policies &amp; docs
          </div>
        </button>
      </section>

      {/* Primary Visual Dashboard Row: 7-Control Color Matrix + Telemetry Breakdown Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        {/* 7-Control Interactive Color Matrix with Segmented Donut */}
        <section className="xl:col-span-7 bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                AWS Control Posture Matrix (Color-Mapped)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Each control carries a dedicated domain color. Click status to cycle or select a control to inspect before/after configs.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('hardening')}
              className="text-xs font-semibold text-emerald-700 hover:underline whitespace-nowrap"
            >
              Open full guide →
            </button>
          </div>

          <div className="p-5 grid grid-cols-1 md:grid-cols-12 gap-6 items-center flex-1">
            {/* Multi-Color Segmented Control Ring */}
            <div className="md:col-span-4 flex flex-col items-center justify-center space-y-3">
              <div className="relative w-36 h-36 flex items-center justify-center">
                <svg
                  viewBox="0 0 144 144"
                  className="w-full h-full -rotate-90"
                  aria-label={`${coveragePct}% of AWS hardening controls verified`}
                >
                  <circle
                    cx="72"
                    cy="72"
                    r={radius}
                    fill="none"
                    stroke="#F1F5F9"
                    strokeWidth="12"
                  />
                  {steps.map((step, idx) => {
                    const color = getControlColor(step.id);
                    const st = statuses[step.id] || 'pending';
                    const dashOffset = -(idx * (circumference / steps.length));
                    return (
                      <circle
                        key={step.id}
                        cx="72"
                        cy="72"
                        r={radius}
                        fill="none"
                        stroke={color.hex}
                        strokeOpacity={st === 'verified' ? 1 : st === 'in_progress' ? 0.45 : 0.15}
                        strokeWidth="12"
                        strokeLinecap="butt"
                        strokeDasharray={`${segLength} ${circumference - segLength}`}
                        strokeDashoffset={dashOffset}
                        className="cursor-pointer transition-opacity duration-200"
                        onClick={() => onNavigate('hardening', step.id)}
                      >
                        <title>{`Step ${step.number}: ${step.shortTitle} (${st})`}</title>
                      </circle>
                    );
                  })}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                  <span className="font-mono text-2xl font-bold tabular-nums text-slate-900">
                    {coveragePct}%
                  </span>
                  <span className="text-[11px] font-medium text-slate-500">Hardened</span>
                </div>
              </div>
              <div className="text-center text-xs text-slate-500">
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {verifiedCount}
                </span>{' '}
                verified ·{' '}
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {steps.length - verifiedCount}
                </span>{' '}
                open
              </div>
            </div>

            {/* Interactive Color-Coded Control Rows */}
            <div className="md:col-span-8 divide-y divide-slate-100 border-t md:border-t-0 md:border-l border-slate-200 md:pl-5">
              {steps.map((step) => {
                const color = getControlColor(step.id);
                const st = statuses[step.id] || 'pending';
                return (
                  <div
                    key={step.id}
                    className="py-2.5 flex items-center justify-between gap-3 group"
                  >
                    <button
                      type="button"
                      onClick={() => onNavigate('hardening', step.id)}
                      className="flex items-center gap-3 min-w-0 text-left flex-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
                    >
                      <span
                        className={`w-7 h-7 rounded-md font-mono text-xs font-bold tabular-nums flex items-center justify-center shrink-0 ${color.bgSoft} ${color.text} border ${color.border}`}
                      >
                        {step.number}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-slate-900 group-hover:text-blue-700 truncate transition-colors">
                          {step.shortTitle}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          <span className={`font-medium ${color.text}`}>{step.category}</span> ·{' '}
                          <span className="font-mono">{step.cisControl}</span>
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onCycleStepStatus(step.id)}
                      title="Click to cycle control status"
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 border ${
                        st === 'verified'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                          : st === 'in_progress'
                            ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                            : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {st === 'verified' ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      ) : st === 'in_progress' ? (
                        <Clock className="h-3.5 w-3.5 text-amber-600" />
                      ) : null}
                      <span>
                        {st === 'verified'
                          ? 'Verified'
                          : st === 'in_progress'
                            ? 'In Progress'
                            : 'Pending'}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right Column Charts: Severity Distribution + AWS Service Activity */}
        <section className="xl:col-span-5 bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col divide-y divide-slate-200">
          {/* Finding Severity Stacked Distribution */}
          <div className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Detection Severity Mix
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Triggered across {analysis.totalEventsAnalyzed} CloudTrail events
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('logs')}
                className="text-xs font-semibold text-amber-700 hover:underline whitespace-nowrap"
              >
                Inspect findings →
              </button>
            </div>

            {/* Stacked Horizontal Bar */}
            <div className="h-3.5 w-full rounded-md overflow-hidden flex bg-slate-100">
              {(['Critical', 'High', 'Medium'] as const).map((sev) => {
                const count = analysis.severityBreakdown[sev];
                if (count === 0) return null;
                const widthPct = (count / totalSev) * 100;
                return (
                  <div
                    key={sev}
                    style={{ width: `${widthPct}%` }}
                    className={`${SEVERITY_STYLES[sev].barBg} transition-all duration-300`}
                    title={`${sev}: ${count}`}
                  />
                );
              })}
            </div>

            <div className="grid grid-cols-3 gap-3 text-xs">
              {(['Critical', 'High', 'Medium'] as const).map((sev) => {
                const style = SEVERITY_STYLES[sev];
                const count = analysis.severityBreakdown[sev];
                return (
                  <div
                    key={sev}
                    className={`p-2.5 rounded-md border ${style.bgSoft} ${style.border}`}
                  >
                    <div className={`font-semibold ${style.text}`}>{sev}</div>
                    <div className="mt-0.5 font-mono text-lg font-bold tabular-nums text-slate-900">
                      {count}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* AWS Service Breakdown Bar Chart */}
          <div className="p-5 space-y-3.5 flex-1">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-slate-900">
                Telemetry Volume by AWS Service
              </h3>
              <span className="font-mono text-[11px] tabular-nums text-slate-500">
                {events.length} total API calls
              </span>
            </div>

            <div className="space-y-2.5">
              {serviceBreakdown.map((item) => {
                const pct = Math.round((item.count / maxServiceCount) * 100);
                return (
                  <div key={item.source} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className={`font-semibold ${item.style.text}`}>
                        {item.style.label}
                        <span className="font-normal text-slate-400 ml-1.5 font-mono text-[11px]">
                          {item.source}
                        </span>
                      </span>
                      <span className="font-mono tabular-nums font-semibold text-slate-800">
                        {item.count}
                      </span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-xs overflow-hidden">
                      <div
                        className={`h-full rounded-xs ${item.style.barBg}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* Interactive Chronological CloudTrail Event Stream Strip */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Chronological Intrusion &amp; Containment Telemetry Stream
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Select any bar in the 20-event CloudTrail sequence to inspect attack progression and defensive guardrail hits.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500" aria-hidden="true" />
              Authorized
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-rose-600" aria-hidden="true" />
              Threat Activity
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-amber-500" aria-hidden="true" />
              Guardrail Blocked
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-blue-600" aria-hidden="true" />
              Containment
            </span>
          </div>
        </div>

        <div className="p-5 space-y-4">
          <div
            className="grid gap-1.5 items-end h-20"
            style={{ gridTemplateColumns: `repeat(${Math.max(events.length, 1)}, minmax(0, 1fr))` }}
            role="listbox"
            aria-label="CloudTrail chronological events"
          >
            {events.map((evt) => {
              const outcome = classifyEventOutcome(evt);
              const isSelected = selectedEvent?.eventID === evt.eventID;
              const barHeight =
                outcome.category === 'adversary'
                  ? 'h-20'
                  : outcome.category === 'blocked'
                    ? 'h-16'
                    : outcome.category === 'containment'
                      ? 'h-14'
                      : 'h-9';

              return (
                <button
                  key={evt.eventID}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => setSelectedTimelineId(evt.eventID)}
                  title={`${evt.eventTime} · ${evt.eventName} (${outcome.label})`}
                  className={`w-full rounded-t-sm transition-all ${barHeight} ${outcome.barClass} ${
                    isSelected
                      ? 'ring-2 ring-slate-900 ring-offset-2 opacity-100'
                      : 'opacity-80 hover:opacity-100'
                  }`}
                />
              );
            })}
          </div>

          {selectedEvent && selectedOutcome && (
            <div className="pt-4 border-t border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className={`font-semibold ${selectedOutcome.textClass}`}>
                    {selectedOutcome.label}
                  </span>
                  <span className="text-slate-300">·</span>
                  <span className="font-mono tabular-nums text-slate-600">
                    {selectedEvent.eventTime}
                  </span>
                  <span className="text-slate-300">·</span>
                  <span className="font-mono text-slate-600">{selectedEvent.eventID}</span>
                  <span className="text-slate-300">·</span>
                  <span className={`font-semibold ${getServiceStyle(selectedEvent.eventSource).text}`}>
                    {getServiceStyle(selectedEvent.eventSource).label}
                  </span>
                </div>
                <div className="text-sm font-semibold text-slate-900 font-mono">
                  {selectedEvent.eventName}
                  <span className="font-sans font-normal text-slate-600 ml-2">
                    by {selectedEvent.userIdentity.userName || selectedEvent.userIdentity.type} from{' '}
                    <span className="font-mono tabular-nums">{selectedEvent.sourceIPAddress}</span>
                    {selectedEvent.errorCode ? ` — ${selectedEvent.errorCode}` : ''}
                  </span>
                </div>
                {selectedEvent.errorMessage && (
                  <div className="text-xs text-amber-800">{selectedEvent.errorMessage}</div>
                )}
              </div>

              <button
                type="button"
                onClick={() => onNavigate('logs')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline whitespace-nowrap shrink-0"
              >
                <span>Inspect full JSON in Log Lab</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Bottom 3-Column Color-Coded Deliverable Cards */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <button
          type="button"
          onClick={() => onNavigate('hardening')}
          className={`group text-left bg-white border border-slate-200 border-t-[3px] ${SECTION_COLORS.hardening.topAccent} hover:border-emerald-300 rounded-lg p-5 transition-colors flex flex-col justify-between`}
        >
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-emerald-700">
              <span>01 · AWS Hardening Docs</span>
              <ShieldCheck className="h-4 w-4" />
            </div>
            <h3 className="mt-2 font-display text-base font-semibold text-slate-900">
              Before/After Hardening Guide
            </h3>
            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
              Interactive console captures, CLI checks, and IAM JSON policies for all 7 controls.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-medium text-emerald-700">
            <span className="font-mono tabular-nums">{verifiedCount}/{steps.length} verified</span>
            <span>Open guide →</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('incident')}
          className={`group text-left bg-white border border-slate-200 border-t-[3px] ${SECTION_COLORS.incident.topAccent} hover:border-rose-300 rounded-lg p-5 transition-colors flex flex-col justify-between`}
        >
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-rose-700">
              <span>02 · Formal Incident Report</span>
              <FileText className="h-4 w-4" />
            </div>
            <h3 className="mt-2 font-display text-base font-semibold text-slate-900">
              Incident Assessment ({incidentId})
            </h3>
            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
              NIST-aligned report with correlated IoCs, root cause analysis, and PDF/Markdown export.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-medium text-rose-700">
            <span className="font-mono tabular-nums">{analysis.totalFindings} correlated findings</span>
            <span>Open report →</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('repository')}
          className={`group text-left bg-white border border-slate-200 border-t-[3px] ${SECTION_COLORS.repository.topAccent} hover:border-indigo-300 rounded-lg p-5 transition-colors flex flex-col justify-between`}
        >
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-indigo-700">
              <span>03 · Python Repository</span>
              <FolderGit2 className="h-4 w-4" />
            </div>
            <h3 className="mt-2 font-display text-base font-semibold text-slate-900">
              Scripts, Templates &amp; README
            </h3>
            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
              Browse analyze_logs.py, generate_report.py, Jinja2 templates, and policies or export ZIP.
            </p>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-medium text-indigo-700">
            <span className="font-mono tabular-nums">11 synced files</span>
            <span>Browse repo →</span>
          </div>
        </button>
      </section>
    </div>
  );
}
