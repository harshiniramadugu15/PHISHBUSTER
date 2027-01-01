import { useMemo } from 'react';
import { Radar } from 'lucide-react';

const RISK_COLOR = {
  HIGH: '#EF4444',
  MEDIUM: '#F59E0B',
  LOW: '#22C55E',
  INCONCLUSIVE: '#A855F7',
};

const RISK_LABEL = {
  HIGH: 'High Risk',
  MEDIUM: 'Suspicious',
  LOW: 'Safe',
  INCONCLUSIVE: 'Info',
};

function hashAngle(seed, index) {
  let h = 2166136261;
  const str = String(seed || index);
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((Math.abs(h) % 360) * Math.PI) / 180;
}

export default function ThreatRadar({ scans = [], isAuthenticated = false }) {
  const blips = useMemo(() => {
    return scans.slice(0, 12).map((scan, idx) => {
      const score = Math.max(0, Math.min(100, Number(scan.risk_score ?? 50)));
      // Higher risk sits closer to the outer ring for visibility (radius 22..96)
      const radius = 22 + (score / 100) * 72;
      const angle = hashAngle(scan.id || scan.input_preview, idx);
      const cx = 140 + Math.cos(angle) * radius;
      const cy = 140 + Math.sin(angle) * radius;
      return {
        id: scan.id || idx,
        cx,
        cy,
        score,
        level: scan.risk_level || 'INCONCLUSIVE',
        color: RISK_COLOR[scan.risk_level] || RISK_COLOR.INCONCLUSIVE,
        module: scan.module || 'scan',
        preview: scan.input_preview || 'Saved scan',
      };
    });
  }, [scans]);

  const degrees = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

  return (
    <div className="pb-card flex h-full flex-col p-6">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-2 font-display text-base font-semibold text-[#FFFFFF]">
            <Radar className="h-4 w-4 text-[#F59E0B]" />
            Threat Radar
          </h3>
          <p className="mt-0.5 text-xs text-[#A1A1AA]">
            {isAuthenticated
              ? scans.length > 0
                ? `Plotting ${blips.length} recent saved scan${blips.length === 1 ? '' : 's'} by risk score`
                : 'Awaiting your first saved scan telemetry'
              : 'Sign in to plot your real scan telemetry'}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F59E0B]/30 bg-[#F59E0B]/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#FFC857]">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#FFC857]" />
          Active
        </span>
      </div>

      {/* Circular Golden Radar */}
      <div className="relative mx-auto my-5 flex w-full max-w-[290px] items-center justify-center">
        <svg
          viewBox="0 0 280 280"
          className="h-auto w-full drop-shadow-[0_0_24px_rgba(245,158,11,0.14)]"
          role="img"
          aria-label="Threat radar showing saved scan risk distribution"
        >
          <defs>
            <radialGradient id="radarBg" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.14" />
              <stop offset="60%" stopColor="#1B1F23" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#111315" stopOpacity="0.92" />
            </radialGradient>
            <linearGradient id="radarSweepGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFC857" stopOpacity="0.52" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </linearGradient>
          </defs>

          <circle cx="140" cy="140" r="106" fill="url(#radarBg)" stroke="rgba(245,158,11,0.38)" strokeWidth="1.2" />
          <circle cx="140" cy="140" r="80" fill="none" stroke="rgba(245,158,11,0.2)" strokeWidth="0.9" />
          <circle cx="140" cy="140" r="54" fill="none" stroke="rgba(245,158,11,0.18)" strokeWidth="0.9" />
          <circle cx="140" cy="140" r="28" fill="none" stroke="rgba(245,158,11,0.16)" strokeWidth="0.9" strokeDasharray="3 3" />

          {/* Crosshairs */}
          <line x1="34" y1="140" x2="246" y2="140" stroke="rgba(217,222,229,0.12)" strokeWidth="0.8" />
          <line x1="140" y1="34" x2="140" y2="246" stroke="rgba(217,222,229,0.12)" strokeWidth="0.8" />
          <line x1="65" y1="65" x2="215" y2="215" stroke="rgba(217,222,229,0.08)" strokeWidth="0.7" />
          <line x1="215" y1="65" x2="65" y2="215" stroke="rgba(217,222,229,0.08)" strokeWidth="0.7" />

          {/* Degree labels */}
          {degrees.map((deg) => {
            const rad = ((deg - 90) * Math.PI) / 180;
            const x = 140 + Math.cos(rad) * 121;
            const y = 140 + Math.sin(rad) * 121;
            return (
              <text
                key={deg}
                x={x}
                y={y + 3}
                textAnchor="middle"
                fill="#A1A1AA"
                fontSize="8.5"
                fontFamily="JetBrains Mono, monospace"
              >
                {deg}
              </text>
            );
          })}

          {/* Rotating sweep wedge */}
          <g className="animate-radarSweep" style={{ transformOrigin: '140px 140px' }}>
            <path
              d="M 140 140 L 140 34 A 106 106 0 0 1 224 76 Z"
              fill="url(#radarSweepGrad)"
              opacity="0.75"
            />
            <line
              x1="140"
              y1="140"
              x2="140"
              y2="34"
              stroke="#FFC857"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </g>

          {/* Center core */}
          <circle cx="140" cy="140" r="4" fill="#FFC857" />
          <circle cx="140" cy="140" r="8" fill="none" stroke="#F59E0B" strokeOpacity="0.5" strokeWidth="1" />

          {/* Real Scan Blips */}
          {blips.map((blip) => (
            <g key={blip.id}>
              <title>{`${blip.module.toUpperCase()} · ${RISK_LABEL[blip.level] || blip.level} (${blip.score}/100): ${blip.preview}`}</title>
              <circle
                cx={blip.cx}
                cy={blip.cy}
                r="8"
                fill={blip.color}
                opacity="0.22"
                className="animate-blipPulse"
                style={{ transformOrigin: `${blip.cx}px ${blip.cy}px` }}
              />
              <circle
                cx={blip.cx}
                cy={blip.cy}
                r="4.2"
                fill={blip.color}
                stroke="#111315"
                strokeWidth="1.2"
              />
            </g>
          ))}
        </svg>
      </div>

      {/* Legend */}
      <div className="mt-auto grid grid-cols-2 gap-2 border-t border-white/10 pt-3.5 text-[11px] sm:grid-cols-4">
        <span className="inline-flex items-center gap-1.5 text-[#D9DEE5]">
          <span className="h-2 w-2 rounded-full bg-[#22C55E]" />
          Safe
        </span>
        <span className="inline-flex items-center gap-1.5 text-[#D9DEE5]">
          <span className="h-2 w-2 rounded-full bg-[#F59E0B]" />
          Suspicious
        </span>
        <span className="inline-flex items-center gap-1.5 text-[#D9DEE5]">
          <span className="h-2 w-2 rounded-full bg-[#EF4444]" />
          High Risk
        </span>
        <span className="inline-flex items-center gap-1.5 text-[#D9DEE5]">
          <span className="h-2 w-2 rounded-full bg-[#A855F7]" />
          Info
        </span>
      </div>
    </div>
  );
}
