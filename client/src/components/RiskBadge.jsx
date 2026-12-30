import { ShieldAlert, AlertTriangle, ShieldCheck, HelpCircle } from 'lucide-react';

const RISK_STYLES = {
  HIGH: {
    label: 'High Risk',
    className: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
    icon: ShieldAlert,
    barColor: 'bg-rose-500',
  },
  MEDIUM: {
    label: 'Medium Risk',
    className: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
    icon: AlertTriangle,
    barColor: 'bg-amber-500',
  },
  LOW: {
    label: 'Low Risk',
    className: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
    icon: ShieldCheck,
    barColor: 'bg-emerald-500',
  },
  INCONCLUSIVE: {
    label: 'Inconclusive',
    className: 'border-sky-500/40 bg-sky-500/15 text-sky-300',
    icon: HelpCircle,
    barColor: 'bg-sky-400',
  },
};

export function getRiskMeta(level) {
  return RISK_STYLES[level?.toUpperCase()] || RISK_STYLES.INCONCLUSIVE;
}

export default function RiskBadge({ level, size = 'md' }) {
  const meta = getRiskMeta(level);
  const Icon = meta.icon;

  const sizeClass =
    size === 'sm'
      ? 'px-2.5 py-0.5 text-[11px] gap-1'
      : size === 'lg'
        ? 'px-4 py-1.5 text-sm gap-2'
        : 'px-3 py-1 text-xs gap-1.5';

  return (
    <span
      className={`inline-flex items-center rounded-full border font-semibold tracking-wide uppercase ${meta.className} ${sizeClass}`}
    >
      <Icon className={size === 'sm' ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
      {meta.label}
    </span>
  );
}
