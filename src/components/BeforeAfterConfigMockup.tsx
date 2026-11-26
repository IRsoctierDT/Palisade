import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Columns2, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { BeforeAfterSnapshot, ConfigFieldItem } from '../types/palisade';

interface BeforeAfterConfigMockupProps {
  snapshot: BeforeAfterSnapshot;
}

type ViewMode = 'side-by-side' | 'before' | 'after';

function ConfigRow({ item }: { item: ConfigFieldItem }) {
  const isExposed = item.status === 'exposed';
  const isHardened = item.status === 'hardened';

  return (
    <div className="py-2.5 px-3.5 border-b border-slate-100 last:border-b-0 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1.5">
      <div className="min-w-0">
        <div className="text-xs font-medium text-slate-700">{item.label}</div>
        {item.detail && (
          <div className="text-[11px] text-slate-500 mt-0.5">{item.detail}</div>
        )}
      </div>
      <div className="flex items-center gap-1.5 sm:text-right shrink-0">
        {isExposed && (
          <AlertTriangle className="h-3.5 w-3.5 text-red-600 shrink-0" aria-hidden="true" />
        )}
        {isHardened && (
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
        )}
        <span
          className={`font-mono text-xs tabular-nums ${
            isExposed
              ? 'text-red-700 font-medium'
              : isHardened
                ? 'text-emerald-800 font-medium'
                : 'text-slate-600'
          }`}
        >
          {item.value}
        </span>
      </div>
    </div>
  );
}

export function BeforeAfterConfigMockup({ snapshot }: BeforeAfterConfigMockupProps) {
  const [mode, setMode] = useState<ViewMode>('side-by-side');

  return (
    <div className="border border-slate-200 rounded-lg bg-white overflow-hidden">
      {/* Simulated AWS Console Chrome Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-slate-900 text-slate-100">
        <div className="min-w-0">
          <div className="text-xs font-mono text-slate-300 truncate">
            {snapshot.consolePath}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            {snapshot.serviceName} · Region: {snapshot.awsRegion} · Configuration Capture
          </div>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-800 rounded-md shrink-0" role="tablist" aria-label="Configuration comparison view">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'side-by-side'}
            onClick={() => setMode('side-by-side')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
              mode === 'side-by-side'
                ? 'bg-white text-slate-900'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Columns2 className="h-3.5 w-3.5" />
            <span>Side by Side</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'before'}
            onClick={() => setMode('before')}
            className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
              mode === 'before'
                ? 'bg-white text-slate-900'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Before
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'after'}
            onClick={() => setMode('after')}
            className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap ${
              mode === 'after'
                ? 'bg-white text-slate-900'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            After
          </button>
        </div>
      </div>

      {/* Capture Panels */}
      <div
        className={`grid divide-y lg:divide-y-0 ${
          mode === 'side-by-side' ? 'lg:grid-cols-2 lg:divide-x divide-slate-200' : 'grid-cols-1'
        }`}
      >
        {(mode === 'side-by-side' || mode === 'before') && (
          <div className="flex flex-col">
            <div className="px-4 py-3 bg-red-50/70 border-b border-slate-200 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-red-800">
                <ShieldAlert className="h-4 w-4 text-red-700 shrink-0" />
                <span>Before Hardening — Default / Exposed State</span>
              </div>
              <span className="font-mono text-[11px] text-red-700">Non-Compliant</span>
            </div>

            <div className="px-4 py-2.5 text-xs text-slate-600 bg-slate-50/60 border-b border-slate-100">
              {snapshot.beforeSummary}
            </div>

            <div className="flex-1 bg-white">
              {snapshot.beforeFields.map((field) => (
                <ConfigRow key={field.label} item={field} />
              ))}
            </div>

            {snapshot.beforeCode && (
              <div className="border-t border-slate-200 bg-slate-50 p-3.5">
                <div className="text-[11px] font-medium text-slate-600 mb-1.5">
                  {snapshot.beforeCodeLabel || 'Before Policy / Output'}
                </div>
                <pre className="text-[11px] font-mono text-red-900 bg-white border border-slate-200 rounded p-2.5 overflow-x-auto leading-relaxed">
                  {snapshot.beforeCode}
                </pre>
              </div>
            )}
          </div>
        )}

        {(mode === 'side-by-side' || mode === 'after') && (
          <div className="flex flex-col">
            <div className="px-4 py-3 bg-emerald-50/70 border-b border-slate-200 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-900">
                <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0" />
                <span>After Hardening — Palisade Verified State</span>
              </div>
              <span className="font-mono text-[11px] text-emerald-800">Compliant</span>
            </div>

            <div className="px-4 py-2.5 text-xs text-slate-600 bg-slate-50/60 border-b border-slate-100">
              {snapshot.afterSummary}
            </div>

            <div className="flex-1 bg-white">
              {snapshot.afterFields.map((field) => (
                <ConfigRow key={field.label} item={field} />
              ))}
            </div>

            {snapshot.afterCode && (
              <div className="border-t border-slate-200 bg-slate-50 p-3.5">
                <div className="text-[11px] font-medium text-slate-600 mb-1.5">
                  {snapshot.afterCodeLabel || 'After Policy / Output'}
                </div>
                <pre className="text-[11px] font-mono text-emerald-950 bg-white border border-slate-200 rounded p-2.5 overflow-x-auto leading-relaxed">
                  {snapshot.afterCode}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
