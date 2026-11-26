import { Download, Menu } from 'lucide-react';
import { SECTION_COLORS } from '../data/colorMap';
import type { NavSection } from '../types/palisade';

interface TopBarProps {
  activeSection: NavSection;
  activeSubLabel?: string;
  onOpenMobile: () => void;
  onDownloadRepoZip: () => void;
}

const SECTION_LABELS: Record<NavSection, string> = {
  overview: 'Command Dashboard',
  hardening: 'AWS Hardening',
  logs: 'Log Analysis Lab',
  incident: 'Incident Report',
  repository: 'Repo & Scripts',
};

export function TopBar({
  activeSection,
  activeSubLabel,
  onOpenMobile,
  onDownloadRepoZip,
}: TopBarProps) {
  const sectionTheme = SECTION_COLORS[activeSection];

  return (
    <header
      className={`sticky top-0 z-20 flex h-16 items-center justify-between gap-8 bg-white/95 backdrop-blur-xs border-b border-slate-200 border-t-2 ${sectionTheme.topAccent} px-4 sm:px-8`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <Menu className="h-5 w-5" />
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
          <span className="text-slate-500 whitespace-nowrap shrink-0">Palisade</span>
          <span className="text-slate-300" aria-hidden="true">/</span>
          <span className={`font-semibold whitespace-nowrap shrink-0 ${sectionTheme.text}`}>
            {SECTION_LABELS[activeSection]}
          </span>
          {activeSubLabel && (
            <>
              <span className="hidden sm:inline text-slate-300" aria-hidden="true">/</span>
              <span className="hidden sm:inline text-slate-600 truncate max-w-[280px]">
                {activeSubLabel}
              </span>
            </>
          )}
        </nav>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onDownloadRepoZip}
          className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white ${sectionTheme.bgSolid} ${sectionTheme.bgHover} rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2`}
        >
          <Download className="h-3.5 w-3.5" />
          <span>Export Repo (.zip)</span>
        </button>
      </div>
    </header>
  );
}
