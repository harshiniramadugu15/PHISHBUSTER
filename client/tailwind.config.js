/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        cyber: {
          bg: '#070b14',
          surface: '#0d1424',
          card: '#111a2e',
          border: '#1e2c4a',
        },
      },
      boxShadow: {
        glow: '0 0 40px -12px rgba(34, 211, 238, 0.25)',
      },
      keyframes: {
        scanLine: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(300%)' },
        },
      },
      animation: {
        scanLine: 'scanLine 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
