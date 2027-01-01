import { ShieldAlert, AlertTriangle, ShieldCheck, Info } from 'lucide-react';

const RISK_STYLES = {
  HIGH: {
    label: 'High Risk',
    className:
      'border-[#EF4444]/45 bg-[#EF4444]/15 text-[#FCA5A5] shadow-[0_0_18px_-8px_rgba(239,68,68,0.65)]',
    icon: ShieldAlert,
    barColor: 'bg-gradient-to-r from-[#EF4444] to-[#F87171]',
    accentBorder: 'border-[#EF4444]/40',
  },
  MEDIUM: {
    label: 'Suspicious',
    className:
      'border-[#F59E0B]/50 bg-[#F59E0B]/15 text-[#FFC857] shadow-[0_0_18px_-8px_rgba(245,158,11,0.6)]',
    icon: AlertTriangle,
    barColor: 'bg-gradient-to-r from-[#F59E0B] to-[#FFC857]',
    accentBorder: 'border-[#F59E0B]/40',
  },
  LOW: {
    label: 'Safe',
    className:
      'border-[#22C55E]/45 bg-[#22C55E]/15 text-[#86EFAC] shadow-[0_0_18px_-8px_rgba(34,197,94,0.6)]',
    icon: ShieldCheck,
    barColor: 'bg-gradient-to-r from-[#16A34A] to-[#22C55E]',
    accentBorder: 'border-[#22C55E]/40',
  },
  INCONCLUSIVE: {
    label: 'Info / Unclear',
    className:
      'border-[#A855F7]/45 bg-[#A855F7]/15 text-[#D8B4FE] shadow-[0_0_18px_-8px_rgba(168,85,247,0.6)]',
    icon: Info,
    barColor: 'bg-gradient-to-r from-[#A855F7] to-[#C084FC]',
    accentBorder: 'border-[#A855F7]/40',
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
      ? 'px-2.5 py-0.5 text-[10px] gap-1'
      : size === 'lg'
        ? 'px-4 py-1.5 text-xs gap-2'
        : 'px-3 py-1 text-[11px] gap-1.5';

  return (
    <span
      className={`inline-flex items-center rounded-full border font-semibold uppercase tracking-wider ${meta.className} ${sizeClass}`}
    >
      <Icon className={size === 'sm' ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
      {meta.label}
    </span>
  );
}
