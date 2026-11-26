import {
  FileText,
  FolderGit2,
  LayoutDashboard,
  ShieldCheck,
  Terminal,
  X,
} from 'lucide-react';
import type { NavSection } from '../types/palisade';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  verifiedCount: number;
  totalSteps: number;
  findingsCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: {
  id: NavSection;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'overview', label: 'Audit Overview', icon: LayoutDashboard },
  { id: 'hardening', label: 'AWS Hardening Guide', icon: ShieldCheck },
  { id: 'logs', label: 'Log Analysis Lab', icon: Terminal },
  { id: 'incident', label: 'Incident Report', icon: FileText },
  { id: 'repository', label: 'Repository & Scripts', icon: FolderGit2 },
];

function PalisadeEmblem() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0 text-slate-900"
    >
      <path
        d="M4 5.5L12 2.5L20 5.5V12.2C20 16.9 16.6 20.4 12 21.75C7.4 20.4 4 16.9 4 12.2V5.5Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M8.5 7.5V16.2M12 6.2V17.5M15.5 7.5V16.2"
        stroke="currentColor"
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
  verifiedCount,
  totalSteps,
  findingsCount,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const navContent = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200">
      <div className="flex h-16 items-center justify-between px-6 border-b border-slate-200">
        <button
          type="button"
          onClick={() => {
            onSelectSection('overview');
            onCloseMobile();
          }}
          className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
        >
          <PalisadeEmblem />
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            Palisade
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-2 text-slate-500 hover:text-slate-900 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Workspace navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;

          let counterText: string | null = null;
          if (item.id === 'hardening') {
            counterText = `${verifiedCount}/${totalSteps}`;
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
              className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                isActive
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-slate-200' : 'text-slate-400'}`} />
                <span className="truncate">{item.label}</span>
              </span>
              {counterText !== null && (
                <span
                  className={`font-mono text-xs tabular-nums shrink-0 ${
                    isActive ? 'text-slate-300' : 'text-slate-400'
                  }`}
                >
                  {counterText}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-200">
        <div className="space-y-1.5 text-xs text-slate-500">
          <div className="flex items-center justify-between">
            <span>Baseline Controls</span>
            <span className="font-mono tabular-nums font-medium text-slate-900">
              {verifiedCount} of {totalSteps}
            </span>
          </div>
          <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-slate-900 transition-all duration-200"
              style={{ width: `${Math.round((verifiedCount / Math.max(totalSteps, 1)) * 100)}%` }}
            />
          </div>
          <p className="pt-1 text-[11px] text-slate-500">
            CIS AWS Foundations v3.0 · Free Tier
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {navContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 w-72 max-w-[85vw] shadow-xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
