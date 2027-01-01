/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
        cyber: ['Orbitron', '"Space Grotesk"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        titanium: {
          bg: '#111315',
          secondary: '#1B1F23',
          card: '#22272D',
          amber: '#F59E0B',
          gold: '#FFC857',
          metal: '#D9DEE5',
          main: '#FFFFFF',
          muted: '#A1A1AA',
          safe: '#22C55E',
          danger: '#EF4444',
          info: '#A855F7',
        },
      },
      boxShadow: {
        'glow-amber': '0 0 36px -10px rgba(245, 158, 11, 0.45)',
        'glow-gold': '0 0 38px -10px rgba(255, 200, 87, 0.42)',
        'glow-safe': '0 0 28px -10px rgba(34, 197, 94, 0.45)',
        'glow-danger': '0 0 28px -10px rgba(239, 68, 68, 0.45)',
        'glow-info': '0 0 28px -10px rgba(168, 85, 247, 0.45)',
        glass: '0 22px 50px -24px rgba(0, 0, 0, 0.85), inset 0 1px 0 rgba(217, 222, 229, 0.08)',
      },
      keyframes: {
        scanLine: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(340%)' },
        },
        radarSweep: {
          from: { transform: 'rotate(0deg)' },
          to: { transform: 'rotate(360deg)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        spinSlow: {
          from: { transform: 'rotate(0deg)' },
          to: { transform: 'rotate(360deg)' },
        },
        blipPulse: {
          '0%, 100%': { transform: 'scale(1)', opacity: '0.9' },
          '50%': { transform: 'scale(1.6)', opacity: '0.25' },
        },
      },
      animation: {
        scanLine: 'scanLine 2.2s ease-in-out infinite',
        radarSweep: 'radarSweep 5.5s linear infinite',
        floatSlow: 'floatSlow 5.5s ease-in-out infinite',
        fadeUp: 'fadeUp 0.52s cubic-bezier(0.16, 1, 0.3, 1) both',
        spinSlow: 'spinSlow 28s linear infinite',
        blipPulse: 'blipPulse 2.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
