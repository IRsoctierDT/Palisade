import { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileCode2,
  FileJson,
  FileText,
  Folder,
  FolderArchive,
} from 'lucide-react';
import type { RepoFileEntry } from '../types/palisade';
import { triggerFileDownload } from '../utils/zipBuilder';

interface RepositoryViewProps {
  files: RepoFileEntry[];
  onDownloadRepoZip: () => void;
}

const FOLDER_ORDER = ['root', 'scripts', 'templates', 'policies', 'data', 'docs'];

const FOLDER_META: Record<
  string,
  { label: string; folderText: string; activeBg: string; topAccent: string }
> = {
  root: {
    label: 'palisade/',
    folderText: 'text-slate-700',
    activeBg: 'bg-slate-900 text-white',
    topAccent: 'border-t-slate-700',
  },
  scripts: {
    label: 'palisade/scripts/',
    folderText: 'text-blue-700',
    activeBg: 'bg-blue-600 text-white',
    topAccent: 'border-t-blue-600',
  },
  templates: {
    label: 'palisade/templates/',
    folderText: 'text-amber-700',
    activeBg: 'bg-amber-600 text-white',
    topAccent: 'border-t-amber-500',
  },
  policies: {
    label: 'palisade/policies/',
    folderText: 'text-emerald-700',
    activeBg: 'bg-emerald-600 text-white',
    topAccent: 'border-t-emerald-600',
  },
  data: {
    label: 'palisade/data/',
    folderText: 'text-rose-700',
    activeBg: 'bg-rose-600 text-white',
    topAccent: 'border-t-rose-600',
  },
  docs: {
    label: 'palisade/docs/',
    folderText: 'text-indigo-700',
    activeBg: 'bg-indigo-600 text-white',
    topAccent: 'border-t-indigo-600',
  },
};

function FileIcon({
  language,
  selected,
}: {
  language: RepoFileEntry['language'];
  selected: boolean;
}) {
  if (language === 'python') {
    return (
      <FileCode2
        className={`h-4 w-4 shrink-0 ${selected ? 'text-white' : 'text-blue-600'}`}
      />
    );
  }
  if (language === 'jinja') {
    return (
      <FileCode2
        className={`h-4 w-4 shrink-0 ${selected ? 'text-white' : 'text-amber-600'}`}
      />
    );
  }
  if (language === 'json') {
    return (
      <FileJson
        className={`h-4 w-4 shrink-0 ${selected ? 'text-white' : 'text-emerald-600'}`}
      />
    );
  }
  return (
    <FileText
      className={`h-4 w-4 shrink-0 ${selected ? 'text-white' : 'text-indigo-600'}`}
    />
  );
}

export function RepositoryView({ files, onDownloadRepoZip }: RepositoryViewProps) {
  const [selectedPath, setSelectedPath] = useState<string>(files[0]?.path || 'palisade/README.md');
  const [copied, setCopied] = useState(false);

  const activeFile = useMemo(
    () => files.find((f) => f.path === selectedPath) || files[0],
    [files, selectedPath]
  );

  const groupedFolders = useMemo(() => {
    const map = new Map<string, RepoFileEntry[]>();
    for (const folder of FOLDER_ORDER) {
      map.set(folder, []);
    }
    for (const file of files) {
      const bucket = map.get(file.folder) || [];
      bucket.push(file);
      map.set(file.folder, bucket);
    }
    return map;
  }, [files]);

  const handleCopyFile = async () => {
    if (!activeFile) return;
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const handleDownloadSingleFile = () => {
    if (!activeFile) return;
    const blob = new Blob([activeFile.content], { type: 'text/plain;charset=utf-8' });
    triggerFileDownload(blob, activeFile.name);
  };

  const lines = activeFile ? activeFile.content.split('\n') : [];
  const activeFolderMeta = activeFile
    ? FOLDER_META[activeFile.folder] || FOLDER_META.root
    : FOLDER_META.root;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <div className="text-xs font-semibold text-indigo-700">
            Git-Ready Repository Structure · Color-Coded by Artifact Layer
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900">
            Palisade Repository &amp; Python Scripts
          </h1>
        </div>

        <button
          type="button"
          onClick={onDownloadRepoZip}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <FolderArchive className="h-4 w-4" />
          <span>Download Complete Repo (.zip)</span>
        </button>
      </div>

      {/* File Tree + Code Viewer */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <aside className="xl:col-span-4 bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700">Repository Tree</span>
            <span className="font-mono text-xs tabular-nums text-indigo-700 font-semibold">
              {files.length} files
            </span>
          </div>

          <div className="p-3 space-y-4">
            {FOLDER_ORDER.map((folderKey) => {
              const folderFiles = groupedFolders.get(folderKey) || [];
              if (folderFiles.length === 0) return null;
              const fMeta = FOLDER_META[folderKey] || FOLDER_META.root;

              return (
                <div key={folderKey} className="space-y-1">
                  <div className={`flex items-center gap-1.5 px-2 py-1 text-[11px] font-mono font-semibold ${fMeta.folderText}`}>
                    <Folder className="h-3.5 w-3.5 shrink-0" />
                    <span>{fMeta.label}</span>
                  </div>
                  <div className="space-y-0.5 pl-2">
                    {folderFiles.map((file) => {
                      const isSelected = activeFile?.path === file.path;
                      return (
                        <button
                          key={file.path}
                          type="button"
                          onClick={() => setSelectedPath(file.path)}
                          className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 text-left rounded-md text-xs transition-colors ${
                            isSelected
                              ? `${fMeta.activeBg} font-medium`
                              : 'text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <FileIcon language={file.language} selected={isSelected} />
                            <span className="font-mono truncate">{file.name}</span>
                          </span>
                          {file.dynamic && (
                            <span
                              className={`text-[10px] font-medium shrink-0 ${
                                isSelected ? 'text-white/85' : 'text-emerald-700'
                              }`}
                            >
                              Live
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </aside>

        {activeFile && (
          <div className={`xl:col-span-8 bg-white border border-slate-200 border-t-[3px] ${activeFolderMeta.topAccent} rounded-lg overflow-hidden`}>
            <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <div className={`font-mono text-xs font-semibold truncate ${activeFolderMeta.folderText}`}>
                  {activeFile.path}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {activeFile.description}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="font-mono text-[11px] tabular-nums text-slate-500 mr-1">
                  {lines.length} lines · {(new Blob([activeFile.content]).size / 1024).toFixed(1)} KB
                </span>
                <button
                  type="button"
                  onClick={handleCopyFile}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-700" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-slate-500" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadSingleFile}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors"
                >
                  <Download className="h-3.5 w-3.5 text-slate-500" />
                  <span>Download</span>
                </button>
              </div>
            </div>

            <div className="bg-slate-950 text-slate-100 overflow-x-auto max-h-[680px]">
              <table className="w-full border-collapse font-mono text-xs leading-relaxed">
                <tbody>
                  {lines.map((line, index) => (
                    <tr key={index} className="hover:bg-slate-900/70">
                      <td className="select-none py-0.5 pl-4 pr-3 text-right text-slate-500 tabular-nums align-top w-12 border-r border-slate-800/80">
                        {index + 1}
                      </td>
                      <td className="py-0.5 pl-4 pr-6 whitespace-pre text-slate-100">
                        {line || ' '}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
