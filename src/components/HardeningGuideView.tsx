import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Download,
  Terminal,
} from 'lucide-react';
import { getControlColor } from '../data/colorMap';
import type { HardeningStep, StepStatus } from '../types/palisade';
import { BeforeAfterConfigMockup } from './BeforeAfterConfigMockup';

interface HardeningGuideViewProps {
  steps: HardeningStep[];
  selectedStepId: string;
  onSelectStep: (stepId: string) => void;
  statuses: Record<string, StepStatus>;
  onUpdateStatus: (stepId: string, status: StepStatus) => void;
  notes: Record<string, string>;
  onUpdateNote: (stepId: string, note: string) => void;
  onExportGuideMarkdown: () => void;
}

export function HardeningGuideView({
  steps,
  selectedStepId,
  onSelectStep,
  statuses,
  onUpdateStatus,
  notes,
  onUpdateNote,
  onExportGuideMarkdown,
}: HardeningGuideViewProps) {
  const [copiedBlock, setCopiedBlock] = useState<string | null>(null);

  const currentIndex = Math.max(
    0,
    steps.findIndex((s) => s.id === selectedStepId)
  );
  const step = steps[currentIndex] || steps[0];
  const currentStatus = statuses[step.id] || 'pending';
  const currentNote = notes[step.id] ?? step.defaultDecisionNote;
  const activeColor = getControlColor(step.id);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedBlock(id);
      setTimeout(() => setCopiedBlock(null), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <div className="text-xs font-semibold text-emerald-700">
            CIS AWS Foundations Benchmark v3.0 · 7 Color-Mapped Defensive Controls
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900">
            AWS Account Hardening Playbook
          </h1>
        </div>
        <button
          type="button"
          onClick={onExportGuideMarkdown}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 rounded-md transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Download Guide (.md)</span>
        </button>
      </div>

      {/* Main 2-column Step Rail + Step Detail */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Color-Mapped Step Selector Rail */}
        <aside className="xl:col-span-4 bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700">Hardening Controls</span>
            <span className="font-mono text-xs tabular-nums text-emerald-700 font-semibold">
              {steps.filter((s) => statuses[s.id] === 'verified').length}/{steps.length} Verified
            </span>
          </div>
          <div className="divide-y divide-slate-100">
            {steps.map((item) => {
              const isSelected = item.id === step.id;
              const st = statuses[item.id] || 'pending';
              const itemColor = getControlColor(item.id);

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectStep(item.id)}
                  className={`w-full text-left px-4 py-3.5 flex items-start justify-between gap-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 ${
                    isSelected ? `${itemColor.bgSolid} text-white` : 'hover:bg-slate-50 text-slate-900'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span
                      className={`w-6 h-6 rounded font-mono text-xs font-bold tabular-nums flex items-center justify-center shrink-0 mt-0.5 ${
                        isSelected
                          ? 'bg-white/20 text-white'
                          : `${itemColor.bgSoft} ${itemColor.text} border ${itemColor.border}`
                      }`}
                    >
                      {item.number}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{item.shortTitle}</div>
                      <div
                        className={`text-xs mt-0.5 truncate ${
                          isSelected ? 'text-white/80' : 'text-slate-500'
                        }`}
                      >
                        <span className={isSelected ? 'text-white/95 font-medium' : `${itemColor.text} font-medium`}>
                          {item.category}
                        </span>{' '}
                        · {item.cisControl}
                      </div>
                    </div>
                  </div>
                  <div className="shrink-0 mt-1">
                    {st === 'verified' ? (
                      <CheckCircle2
                        className={`h-4 w-4 ${isSelected ? 'text-white' : 'text-emerald-600'}`}
                        aria-label="Verified"
                      />
                    ) : st === 'in_progress' ? (
                      <Clock
                        className={`h-4 w-4 ${isSelected ? 'text-white/90' : 'text-amber-600'}`}
                        aria-label="In Progress"
                      />
                    ) : (
                      <span
                        className={`block h-4 w-4 rounded-full border ${
                          isSelected ? 'border-white/50' : 'border-slate-300'
                        }`}
                        aria-label="Pending"
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Active Step Content with Control-Mapped Top Accent */}
        <article className="xl:col-span-8 space-y-6">
          <div className={`bg-white border border-slate-200 border-t-[3px] ${activeColor.topAccent} rounded-lg p-6 space-y-5`}>
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-200">
              <div className="space-y-1.5">
                <div className={`text-xs font-semibold ${activeColor.text}`}>
                  Step {step.number} of 07 · {step.category} · {step.cisControl}
                </div>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  {step.title}
                </h2>
              </div>

              <div
                className="inline-flex items-center p-1 bg-slate-100 rounded-md shrink-0 self-start"
                role="group"
                aria-label="Control verification status"
              >
                {(['pending', 'in_progress', 'verified'] as StepStatus[]).map((statusOption) => {
                  const active = currentStatus === statusOption;
                  const label =
                    statusOption === 'verified'
                      ? 'Verified'
                      : statusOption === 'in_progress'
                        ? 'In Progress'
                        : 'Pending';
                  return (
                    <button
                      key={statusOption}
                      type="button"
                      onClick={() => onUpdateStatus(step.id, statusOption)}
                      className={`px-2.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                        active
                          ? statusOption === 'verified'
                            ? 'bg-emerald-600 text-white'
                            : statusOption === 'in_progress'
                              ? 'bg-amber-600 text-white'
                              : 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Why This Control Matters */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className={`p-4 rounded-md border ${activeColor.bgSoft} ${activeColor.border} space-y-1.5`}>
                <h3 className={`font-display text-sm font-semibold ${activeColor.textStrong}`}>
                  Why This Control Matters
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {step.whyItMatters}
                </p>
              </div>
              <div className="p-4 rounded-md border border-slate-200 bg-slate-50/70 space-y-1.5">
                <h3 className="font-display text-sm font-semibold text-slate-900">
                  Attack Vector Neutralized
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {step.attackPrevented}
                </p>
                <div className="pt-1.5 text-xs text-slate-500">
                  Primary Exposure: <span className="text-rose-700 font-medium">{step.riskSummary}</span>
                </div>
              </div>
            </div>

            {/* Step-by-Step Procedure */}
            <div className="pt-4 border-t border-slate-200 space-y-3">
              <h3 className="font-display text-sm font-semibold text-slate-900">
                Step-by-Step Implementation Procedure
              </h3>
              <ol className="space-y-2.5">
                {step.procedure.map((instruction, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm text-slate-700 leading-relaxed">
                    <span
                      className={`font-mono text-xs tabular-nums font-bold mt-0.5 w-6 h-6 rounded flex items-center justify-center shrink-0 ${activeColor.bgSoft} ${activeColor.text}`}
                    >
                      {idx + 1}
                    </span>
                    <span className="pt-0.5">{instruction}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Before / After Configuration Visual Capture */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-slate-900">
                Before &amp; After Configuration Evidence
              </h3>
              <span className="text-xs text-slate-500">
                Inspect default exposed vs. Palisade hardened state
              </span>
            </div>
            <BeforeAfterConfigMockup snapshot={step.snapshot} />
          </div>

          {/* CLI Verification & Optional IAM JSON Policy */}
          <div className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200 overflow-hidden">
            <div className="p-5 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Terminal className={`h-4 w-4 ${activeColor.iconText}`} />
                  <h3 className="font-display text-sm font-semibold text-slate-900">
                    AWS CLI Verification Command &amp; Expected Output
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(`cli-${step.id}`, step.verificationCli)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-200 rounded hover:bg-slate-50 transition-colors"
                >
                  {copiedBlock === `cli-${step.id}` ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-700" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy CLI</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="text-xs font-mono bg-slate-950 text-slate-100 rounded-md p-3.5 overflow-x-auto leading-relaxed">
                {step.verificationCli}
              </pre>
              <div>
                <div className="text-[11px] font-medium text-slate-500 mb-1.5">
                  Verified Audit Output
                </div>
                <pre className="text-xs font-mono bg-emerald-50/60 text-emerald-950 border border-emerald-200 rounded-md p-3.5 overflow-x-auto leading-relaxed">
                  {step.verificationOutput}
                </pre>
              </div>
            </div>

            {step.policySnippet && (
              <div className="p-5 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-sm font-semibold text-slate-900">
                      Policy-as-Code Guardrail ({step.policySnippetTitle})
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Version-controlled JSON artifact bundled in the Palisade repository
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(`pol-${step.id}`, step.policySnippet || '')}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-200 rounded hover:bg-slate-50 transition-colors"
                  >
                    {copiedBlock === `pol-${step.id}` ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-700" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy JSON</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="text-xs font-mono bg-slate-950 text-slate-100 rounded-md p-3.5 overflow-x-auto leading-relaxed">
                  {step.policySnippet}
                </pre>
              </div>
            )}

            <div className="p-5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor={`decision-note-${step.id}`}
                  className="font-display text-sm font-semibold text-slate-900"
                >
                  Practitioner Decision Log &amp; Audit Notes
                </label>
                <span className="text-xs text-slate-500">Synced live to exported docs/aws_hardening_guide.md</span>
              </div>
              <textarea
                id={`decision-note-${step.id}`}
                rows={3}
                value={currentNote}
                onChange={(e) => onUpdateNote(step.id, e.target.value)}
                className="w-full text-sm text-slate-800 bg-slate-50 border border-slate-300 rounded-md p-3 focus:bg-white focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 leading-relaxed"
                placeholder="Document your implementation decisions, AWS account exceptions, or verification notes..."
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => onSelectStep(steps[currentIndex - 1].id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Previous Step</span>
            </button>

            <span className="font-mono text-xs tabular-nums text-slate-500">
              Step {currentIndex + 1} of {steps.length}
            </span>

            <button
              type="button"
              disabled={currentIndex === steps.length - 1}
              onClick={() => onSelectStep(steps[currentIndex + 1].id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white ${activeColor.bgSolid} ${activeColor.bgHover} rounded-md disabled:opacity-40 disabled:cursor-not-allowed transition-colors`}
            >
              <span>Next Step</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </article>
      </div>
    </div>
  );
}
