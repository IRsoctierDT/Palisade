import {
  FileText,
  FolderGit2,
  LayoutDashboard,
  ShieldCheck,
  Terminal,
  X,
} from 'lucide-react';
import { getControlColor, SECTION_COLORS } from '../data/colorMap';
import type { HardeningStep, NavSection, StepStatus } from '../types/palisade';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection, stepId?: string) => void;
  steps: HardeningStep[];
  statuses: Record<string, StepStatus>;
  selectedStepId: string;
  findingsCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: {
  id: NavSection;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'overview', label: 'Command Dashboard', icon: LayoutDashboard },
  { id: 'hardening', label: 'AWS Hardening', icon: ShieldCheck },
  { id: 'logs', label: 'Log Analysis Lab', icon: Terminal },
  { id: 'incident', label: 'Incident Report', icon: FileText },
  { id: 'repository', label: 'Repo & Scripts', icon: FolderGit2 },
];

function PalisadeEmblem() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0 text-blue-400"
    >
      <path
        d="M4 5.5L12 2.5L20 5.5V12.2C20 16.9 16.6 20.4 12 21.75C7.4 20.4 4 16.9 4 12.2V5.5Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M8.5 7.5V16.2M12 6.2V17.5M15.5 7.5V16.2"
        stroke="#34D399"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M7 11.2H17"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Sidebar({
  activeSection,
  onSelectSection,
  steps,
  statuses,
  selectedStepId,
  findingsCount,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const verifiedCount = steps.filter((s) => statuses[s.id] === 'verified').length;

  const navContent = (
    <div className="flex h-full flex-col bg-slate-950 text-slate-100 border-r border-slate-800">
      <div className="flex h-16 items-center justify-between px-6 border-b border-slate-800/90">
        <button
          type="button"
          onClick={() => {
            onSelectSection('overview');
            onCloseMobile();
          }}
          className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 rounded"
        >
          <PalisadeEmblem />
          <span className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0">
            Palisade
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-2 text-slate-400 hover:text-white rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="flex-1 px-3 py-5 overflow-y-auto space-y-6">
        {/* Primary Sections with Mapped Section Colors */}
        <nav className="space-y-1" aria-label="Workspace navigation">
          <div className="px-3 pb-1.5 text-[11px] font-medium text-slate-400">
            Workspaces
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            const theme = SECTION_COLORS[item.id];

            let counterText: string | null = null;
            if (item.id === 'hardening') {
              counterText = `${verifiedCount}/${steps.length}`;
            } else if (item.id === 'logs') {
              counterText = `${findingsCount}`;
            }

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectSection(item.id);
                  onCloseMobile();
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
                  isActive
                    ? theme.navActiveBg
                    : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? theme.navIconActive : theme.navIconIdle
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {counterText !== null && (
                  <span
                    className={`font-mono text-xs tabular-nums shrink-0 ${
                      isActive ? 'text-white/90' : 'text-slate-400'
                    }`}
                  >
                    {counterText}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Quick Control Color Map Rail */}
        <div className="space-y-1.5 pt-4 border-t border-slate-800/90">
          <div className="px-3 flex items-center justify-between text-[11px] font-medium text-slate-400">
            <span>Control Color Map</span>
            <span className="font-mono tabular-nums text-slate-500">7 AWS</span>
          </div>
          <div className="space-y-0.5">
            {steps.map((step) => {
              const color = getControlColor(step.id);
              const isSelected = activeSection === 'hardening' && selectedStepId === step.id;
              const status = statuses[step.id] || 'pending';

              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => {
                    onSelectSection('hardening', step.id);
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded text-xs transition-colors text-left ${
                    isSelected
                      ? 'bg-slate-800 text-white font-medium'
                      : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-2 w-2 rounded-xs shrink-0"
                      style={{ backgroundColor: color.hex }}
                      aria-hidden="true"
                    />
                    <span className="font-mono text-[11px] tabular-nums text-slate-500 shrink-0">
                      {step.number}
                    </span>
                    <span className="truncate">{step.shortTitle}</span>
                  </span>
                  <span
                    className={`text-[10px] font-mono shrink-0 ${
                      status === 'verified'
                        ? 'text-emerald-400'
                        : status === 'in_progress'
                          ? 'text-amber-400'
                          : 'text-slate-500'
                    }`}
                  >
                    {status === 'verified' ? 'OK' : status === 'in_progress' ? 'WIP' : '--'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Multi-Segment Control Progress Bar */}
      <div className="p-4 border-t border-slate-800/90 bg-slate-900/50">
        <div className="space-y-2 text-xs">
          <div className="flex items-center justify-between text-slate-300">
            <span>Baseline Coverage</span>
            <span className="font-mono tabular-nums font-semibold text-white">
              {Math.round((verifiedCount / Math.max(steps.length, 1)) * 100)}%
            </span>
          </div>
          <div className="grid grid-cols-7 gap-1 h-2" aria-label="Per-control verification progress">
            {steps.map((step) => {
              const color = getControlColor(step.id);
              const st = statuses[step.id] || 'pending';
              return (
                <div
                  key={step.id}
                  title={`${step.number} ${step.shortTitle}: ${st}`}
                  className="rounded-xs transition-opacity"
                  style={{
                    backgroundColor: color.hex,
                    opacity: st === 'verified' ? 1 : st === 'in_progress' ? 0.45 : 0.16,
                  }}
                />
              );
            })}
          </div>
          <p className="text-[11px] text-slate-400">
            CIS AWS Foundations v3.0 · Free Tier
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 w-72 max-w-[85vw] shadow-2xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
