/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { HARDENING_STEPS } from './data/hardeningSteps';
import { analyzeCloudTrailLogs, SAMPLE_CLOUDTRAIL_EVENTS } from './data/sampleLogs';
import {
  buildHardeningGuideMarkdown,
  buildIncidentReportMarkdown,
  DEFAULT_INCIDENT_META,
  getRepositoryFiles,
} from './data/repoFiles';
import type {
  CloudTrailEvent,
  IncidentReportMeta,
  NavSection,
  StepStatus,
} from './types/palisade';
import { buildZipBlob, triggerFileDownload } from './utils/zipBuilder';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { OverviewView } from './components/OverviewView';
import { HardeningGuideView } from './components/HardeningGuideView';
import { LogAnalysisView } from './components/LogAnalysisView';
import { IncidentReportView } from './components/IncidentReportView';
import { RepositoryView } from './components/RepositoryView';

const STORAGE_KEYS = {
  statuses: 'palisade_step_statuses_v1',
  notes: 'palisade_step_notes_v1',
  meta: 'palisade_incident_meta_v1',
};

function getInitialStatuses(): Record<string, StepStatus> {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.statuses);
    if (saved) return JSON.parse(saved) as Record<string, StepStatus>;
  } catch {
    // Ignore storage errors
  }
  const initial: Record<string, StepStatus> = {};
  HARDENING_STEPS.forEach((step) => {
    initial[step.id] = 'verified';
  });
  return initial;
}

function getInitialNotes(): Record<string, string> {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.notes);
    if (saved) return JSON.parse(saved) as Record<string, string>;
  } catch {
    // Ignore storage errors
  }
  const initial: Record<string, string> = {};
  HARDENING_STEPS.forEach((step) => {
    initial[step.id] = step.defaultDecisionNote;
  });
  return initial;
}

function getInitialMeta(): IncidentReportMeta {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.meta);
    if (saved) return JSON.parse(saved) as IncidentReportMeta;
  } catch {
    // Ignore storage errors
  }
  return DEFAULT_INCIDENT_META;
}

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [selectedStepId, setSelectedStepId] = useState<string>(HARDENING_STEPS[0].id);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [statuses, setStatuses] = useState<Record<string, StepStatus>>(getInitialStatuses);
  const [notes, setNotes] = useState<Record<string, string>>(getInitialNotes);
  const [incidentMeta, setIncidentMeta] = useState<IncidentReportMeta>(getInitialMeta);

  const [events, setEvents] = useState<CloudTrailEvent[]>(SAMPLE_CLOUDTRAIL_EVENTS);
  const [isCustomDataset, setIsCustomDataset] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.statuses, JSON.stringify(statuses));
    } catch {
      // Ignore quota errors
    }
  }, [statuses]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.notes, JSON.stringify(notes));
    } catch {
      // Ignore quota errors
    }
  }, [notes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.meta, JSON.stringify(incidentMeta));
    } catch {
      // Ignore quota errors
    }
  }, [incidentMeta]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const analysis = useMemo(() => analyzeCloudTrailLogs(events), [events]);

  const hardeningMarkdown = useMemo(
    () => buildHardeningGuideMarkdown(HARDENING_STEPS, statuses, notes, incidentMeta.accountId),
    [statuses, notes, incidentMeta.accountId]
  );

  const incidentMarkdown = useMemo(
    () => buildIncidentReportMarkdown(incidentMeta, analysis, HARDENING_STEPS, statuses),
    [incidentMeta, analysis, statuses]
  );

  const repoFiles = useMemo(
    () =>
      getRepositoryFiles(
        HARDENING_STEPS,
        statuses,
        notes,
        events,
        analysis,
        incidentMeta
      ),
    [statuses, notes, events, analysis, incidentMeta]
  );

  const handleCycleStepStatus = (stepId: string) => {
    setStatuses((prev) => {
      const current = prev[stepId] || 'pending';
      const next: StepStatus =
        current === 'verified'
          ? 'in_progress'
          : current === 'in_progress'
            ? 'pending'
            : 'verified';
      return { ...prev, [stepId]: next };
    });
  };

  const handleDownloadRepoZip = () => {
    const zipBlob = buildZipBlob(
      repoFiles.map((f) => ({ path: f.path, content: f.content }))
    );
    triggerFileDownload(zipBlob, 'palisade-aws-audit-repo.zip');
    showToast('Downloaded palisade-aws-audit-repo.zip (11 files)');
  };

  const handleDownloadGuideMarkdown = () => {
    const blob = new Blob([hardeningMarkdown], { type: 'text/markdown;charset=utf-8' });
    triggerFileDownload(blob, 'aws_hardening_guide.md');
    showToast('Downloaded aws_hardening_guide.md');
  };

  const handleDownloadIncidentMarkdown = () => {
    const blob = new Blob([incidentMarkdown], { type: 'text/markdown;charset=utf-8' });
    triggerFileDownload(blob, `${incidentMeta.incidentId.toLowerCase()}_incident_report.md`);
    showToast(`Downloaded ${incidentMeta.incidentId} Markdown report`);
  };

  const handleDownloadFindingsJson = () => {
    const payload = {
      generated_at_utc: analysis.generatedAtUtc,
      dataset_summary: {
        total_events_analyzed: analysis.totalEventsAnalyzed,
        total_findings: analysis.totalFindings,
        time_window_start: analysis.timeWindowStart,
        time_window_end: analysis.timeWindowEnd,
        unique_source_ips: analysis.uniqueSourceIps,
        severity_breakdown: analysis.severityBreakdown,
        mitre_techniques: analysis.mitreTechniques,
      },
      findings: analysis.findings,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    triggerFileDownload(blob, 'palisade_analysis_findings.json');
    showToast('Downloaded palisade_analysis_findings.json');
  };

  const handleNavigate = (section: NavSection, stepId?: string) => {
    setActiveSection(section);
    if (stepId) {
      setSelectedStepId(stepId);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeSubLabel = useMemo(() => {
    if (activeSection === 'hardening') {
      const current = HARDENING_STEPS.find((s) => s.id === selectedStepId);
      return current ? `Step ${current.number}: ${current.shortTitle}` : undefined;
    }
    if (activeSection === 'incident') {
      return incidentMeta.incidentId;
    }
    if (activeSection === 'logs') {
      return isCustomDataset ? 'Custom Dataset' : 'sample_cloudtrail_logs.json';
    }
    return undefined;
  }, [activeSection, selectedStepId, incidentMeta.incidentId, isCustomDataset]);

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-900">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={handleNavigate}
        steps={HARDENING_STEPS}
        statuses={statuses}
        selectedStepId={selectedStepId}
        findingsCount={analysis.totalFindings}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="lg:pl-64 flex flex-col min-h-screen">
        <TopBar
          activeSection={activeSection}
          activeSubLabel={activeSubLabel}
          onOpenMobile={() => setMobileMenuOpen(true)}
          onDownloadRepoZip={handleDownloadRepoZip}
        />

        <main className="flex-1 w-full max-w-[1320px] mx-auto px-4 sm:px-8 py-7">
          {activeSection === 'overview' && (
            <OverviewView
              steps={HARDENING_STEPS}
              statuses={statuses}
              onCycleStepStatus={handleCycleStepStatus}
              events={events}
              analysis={analysis}
              accountId={incidentMeta.accountId}
              incidentId={incidentMeta.incidentId}
              onNavigate={handleNavigate}
              onDownloadRepoZip={handleDownloadRepoZip}
            />
          )}

          {activeSection === 'hardening' && (
            <HardeningGuideView
              steps={HARDENING_STEPS}
              selectedStepId={selectedStepId}
              onSelectStep={setSelectedStepId}
              statuses={statuses}
              onUpdateStatus={(stepId, st) =>
                setStatuses((prev) => ({ ...prev, [stepId]: st }))
              }
              notes={notes}
              onUpdateNote={(stepId, val) =>
                setNotes((prev) => ({ ...prev, [stepId]: val }))
              }
              onExportGuideMarkdown={handleDownloadGuideMarkdown}
            />
          )}

          {activeSection === 'logs' && (
            <LogAnalysisView
              events={events}
              analysis={analysis}
              isCustomDataset={isCustomDataset}
              onReplaceEvents={(nextEvents, custom) => {
                setEvents(nextEvents);
                setIsCustomDataset(custom);
                showToast(`Analyzed ${nextEvents.length} CloudTrail events`);
              }}
              onResetSampleDataset={() => {
                setEvents(SAMPLE_CLOUDTRAIL_EVENTS);
                setIsCustomDataset(false);
                showToast('Restored built-in 20-event sample dataset');
              }}
              onGoToIncidentReport={() => handleNavigate('incident')}
              onDownloadFindingsJson={handleDownloadFindingsJson}
            />
          )}

          {activeSection === 'incident' && (
            <IncidentReportView
              meta={incidentMeta}
              onUpdateMeta={setIncidentMeta}
              analysis={analysis}
              steps={HARDENING_STEPS}
              statuses={statuses}
              markdownOutput={incidentMarkdown}
              onDownloadMarkdown={handleDownloadIncidentMarkdown}
            />
          )}

          {activeSection === 'repository' && (
            <RepositoryView
              files={repoFiles}
              onDownloadRepoZip={handleDownloadRepoZip}
            />
          )}
        </main>

        <footer className="no-print border-t border-slate-200 bg-white mt-auto">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
            <span>Palisade · AWS Cloud Hardening &amp; Incident Response Dashboard</span>
            <span>CIS AWS Foundations Benchmark v3.0 · NIST SP 800-61r2</span>
          </div>
        </footer>
      </div>

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-xs font-medium px-4 py-2.5 rounded-md shadow-lg border border-slate-700"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
