import type { NavSection, Severity } from '../types/palisade';

export interface ColorTheme {
  name: string;
  hex: string;
  bgSoft: string;
  bgSolid: string;
  bgHover: string;
  border: string;
  topAccent: string;
  text: string;
  textStrong: string;
  iconText: string;
  navActiveBg: string;
  navIconActive: string;
  navIconIdle: string;
}

export const SECTION_COLORS: Record<NavSection, ColorTheme> = {
  overview: {
    name: 'Cobalt',
    hex: '#2563EB',
    bgSoft: 'bg-blue-50',
    bgSolid: 'bg-blue-600',
    bgHover: 'hover:bg-blue-700',
    border: 'border-blue-200',
    topAccent: 'border-t-blue-600',
    text: 'text-blue-700',
    textStrong: 'text-blue-900',
    iconText: 'text-blue-600',
    navActiveBg: 'bg-blue-600 text-white',
    navIconActive: 'text-blue-100',
    navIconIdle: 'text-blue-400',
  },
  hardening: {
    name: 'Emerald',
    hex: '#059669',
    bgSoft: 'bg-emerald-50',
    bgSolid: 'bg-emerald-600',
    bgHover: 'hover:bg-emerald-700',
    border: 'border-emerald-200',
    topAccent: 'border-t-emerald-600',
    text: 'text-emerald-700',
    textStrong: 'text-emerald-900',
    iconText: 'text-emerald-600',
    navActiveBg: 'bg-emerald-600 text-white',
    navIconActive: 'text-emerald-100',
    navIconIdle: 'text-emerald-400',
  },
  logs: {
    name: 'Amber',
    hex: '#D97706',
    bgSoft: 'bg-amber-50',
    bgSolid: 'bg-amber-600',
    bgHover: 'hover:bg-amber-700',
    border: 'border-amber-200',
    topAccent: 'border-t-amber-500',
    text: 'text-amber-800',
    textStrong: 'text-amber-950',
    iconText: 'text-amber-600',
    navActiveBg: 'bg-amber-600 text-white',
    navIconActive: 'text-amber-100',
    navIconIdle: 'text-amber-400',
  },
  incident: {
    name: 'Rose',
    hex: '#E11D48',
    bgSoft: 'bg-rose-50',
    bgSolid: 'bg-rose-600',
    bgHover: 'hover:bg-rose-700',
    border: 'border-rose-200',
    topAccent: 'border-t-rose-600',
    text: 'text-rose-700',
    textStrong: 'text-rose-950',
    iconText: 'text-rose-600',
    navActiveBg: 'bg-rose-600 text-white',
    navIconActive: 'text-rose-100',
    navIconIdle: 'text-rose-400',
  },
  repository: {
    name: 'Indigo',
    hex: '#4F46E5',
    bgSoft: 'bg-indigo-50',
    bgSolid: 'bg-indigo-600',
    bgHover: 'hover:bg-indigo-700',
    border: 'border-indigo-200',
    topAccent: 'border-t-indigo-600',
    text: 'text-indigo-700',
    textStrong: 'text-indigo-950',
    iconText: 'text-indigo-600',
    navActiveBg: 'bg-indigo-600 text-white',
    navIconActive: 'text-indigo-100',
    navIconIdle: 'text-indigo-400',
  },
};

export const CONTROL_COLORS: Record<string, ColorTheme> = {
  'step-1-account': {
    name: 'Sky',
    hex: '#0284C7',
    bgSoft: 'bg-sky-50',
    bgSolid: 'bg-sky-600',
    bgHover: 'hover:bg-sky-700',
    border: 'border-sky-200',
    topAccent: 'border-t-sky-500',
    text: 'text-sky-800',
    textStrong: 'text-sky-950',
    iconText: 'text-sky-600',
    navActiveBg: 'bg-sky-600 text-white',
    navIconActive: 'text-sky-100',
    navIconIdle: 'text-sky-500',
  },
  'step-2-root-mfa': {
    name: 'Rose',
    hex: '#E11D48',
    bgSoft: 'bg-rose-50',
    bgSolid: 'bg-rose-600',
    bgHover: 'hover:bg-rose-700',
    border: 'border-rose-200',
    topAccent: 'border-t-rose-500',
    text: 'text-rose-800',
    textStrong: 'text-rose-950',
    iconText: 'text-rose-600',
    navActiveBg: 'bg-rose-600 text-white',
    navIconActive: 'text-rose-100',
    navIconIdle: 'text-rose-500',
  },
  'step-3-iam-least-priv': {
    name: 'Violet',
    hex: '#7C3AED',
    bgSoft: 'bg-violet-50',
    bgSolid: 'bg-violet-600',
    bgHover: 'hover:bg-violet-700',
    border: 'border-violet-200',
    topAccent: 'border-t-violet-500',
    text: 'text-violet-800',
    textStrong: 'text-violet-950',
    iconText: 'text-violet-600',
    navActiveBg: 'bg-violet-600 text-white',
    navIconActive: 'text-violet-100',
    navIconIdle: 'text-violet-500',
  },
  'step-4-cloudtrail': {
    name: 'Teal',
    hex: '#0D9488',
    bgSoft: 'bg-teal-50',
    bgSolid: 'bg-teal-600',
    bgHover: 'hover:bg-teal-700',
    border: 'border-teal-200',
    topAccent: 'border-t-teal-500',
    text: 'text-teal-800',
    textStrong: 'text-teal-950',
    iconText: 'text-teal-600',
    navActiveBg: 'bg-teal-600 text-white',
    navIconActive: 'text-teal-100',
    navIconIdle: 'text-teal-500',
  },
  'step-5-billing-alerts': {
    name: 'Amber',
    hex: '#D97706',
    bgSoft: 'bg-amber-50',
    bgSolid: 'bg-amber-500',
    bgHover: 'hover:bg-amber-600',
    border: 'border-amber-200',
    topAccent: 'border-t-amber-500',
    text: 'text-amber-800',
    textStrong: 'text-amber-950',
    iconText: 'text-amber-600',
    navActiveBg: 'bg-amber-600 text-white',
    navIconActive: 'text-amber-100',
    navIconIdle: 'text-amber-500',
  },
  'step-6-s3-public-block': {
    name: 'Emerald',
    hex: '#059669',
    bgSoft: 'bg-emerald-50',
    bgSolid: 'bg-emerald-600',
    bgHover: 'hover:bg-emerald-700',
    border: 'border-emerald-200',
    topAccent: 'border-t-emerald-500',
    text: 'text-emerald-800',
    textStrong: 'text-emerald-950',
    iconText: 'text-emerald-600',
    navActiveBg: 'bg-emerald-600 text-white',
    navIconActive: 'text-emerald-100',
    navIconIdle: 'text-emerald-500',
  },
  'step-7-documentation': {
    name: 'Indigo',
    hex: '#4F46E5',
    bgSoft: 'bg-indigo-50',
    bgSolid: 'bg-indigo-600',
    bgHover: 'hover:bg-indigo-700',
    border: 'border-indigo-200',
    topAccent: 'border-t-indigo-500',
    text: 'text-indigo-800',
    textStrong: 'text-indigo-950',
    iconText: 'text-indigo-600',
    navActiveBg: 'bg-indigo-600 text-white',
    navIconActive: 'text-indigo-100',
    navIconIdle: 'text-indigo-500',
  },
};

export function getControlColor(stepId: string): ColorTheme {
  return CONTROL_COLORS[stepId] || SECTION_COLORS.hardening;
}

export const SERVICE_COLORS: Record<
  string,
  { label: string; hex: string; barBg: string; text: string; bgSoft: string }
> = {
  'iam.amazonaws.com': {
    label: 'IAM',
    hex: '#7C3AED',
    barBg: 'bg-violet-600',
    text: 'text-violet-700',
    bgSoft: 'bg-violet-50',
  },
  's3.amazonaws.com': {
    label: 'S3',
    hex: '#059669',
    barBg: 'bg-emerald-600',
    text: 'text-emerald-700',
    bgSoft: 'bg-emerald-50',
  },
  'cloudtrail.amazonaws.com': {
    label: 'CloudTrail',
    hex: '#0D9488',
    barBg: 'bg-teal-600',
    text: 'text-teal-700',
    bgSoft: 'bg-teal-50',
  },
  'ec2.amazonaws.com': {
    label: 'EC2',
    hex: '#D97706',
    barBg: 'bg-amber-500',
    text: 'text-amber-800',
    bgSoft: 'bg-amber-50',
  },
  'signin.amazonaws.com': {
    label: 'Signin',
    hex: '#E11D48',
    barBg: 'bg-rose-600',
    text: 'text-rose-700',
    bgSoft: 'bg-rose-50',
  },
  'cloudwatch.amazonaws.com': {
    label: 'CloudWatch',
    hex: '#0284C7',
    barBg: 'bg-sky-600',
    text: 'text-sky-700',
    bgSoft: 'bg-sky-50',
  },
};

export function getServiceStyle(eventSource: string) {
  return (
    SERVICE_COLORS[eventSource] || {
      label: eventSource.replace('.amazonaws.com', '').toUpperCase(),
      hex: '#475569',
      barBg: 'bg-slate-600',
      text: 'text-slate-700',
      bgSoft: 'bg-slate-100',
    }
  );
}

export const SEVERITY_STYLES: Record<
  Severity,
  { hex: string; barBg: string; bgSoft: string; text: string; border: string }
> = {
  Critical: {
    hex: '#E11D48',
    barBg: 'bg-rose-600',
    bgSoft: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-200',
  },
  High: {
    hex: '#D97706',
    barBg: 'bg-amber-500',
    bgSoft: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-200',
  },
  Medium: {
    hex: '#0284C7',
    barBg: 'bg-sky-500',
    bgSoft: 'bg-sky-50',
    text: 'text-sky-800',
    border: 'border-sky-200',
  },
  Low: {
    hex: '#0D9488',
    barBg: 'bg-teal-500',
    bgSoft: 'bg-teal-50',
    text: 'text-teal-800',
    border: 'border-teal-200',
  },
  Info: {
    hex: '#64748B',
    barBg: 'bg-slate-400',
    bgSoft: 'bg-slate-100',
    text: 'text-slate-700',
    border: 'border-slate-200',
  },
};
