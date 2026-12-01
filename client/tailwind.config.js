/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#F97316',
          primaryHover: '#EA580C',
          accent: '#FBBF24',
          accentHover: '#F59E0B',
        },
        surface: {
          dark: '#0B0F19',
          darkCard: '#131A2B',
          darkElevated: '#1B243B',
          light: '#F8FAFC',
          lightCard: '#FFFFFF',
          lightElevated: '#F1F5F9',
        },
      },
      borderRadius: {
        card: '1rem',
        pill: '9999px',
      },
      boxShadow: {
        glow: '0 0 24px -4px rgba(249, 115, 22, 0.35)',
        amberGlow: '0 0 20px -4px rgba(245, 158, 11, 0.35)',
      },
      keyframes: {
        ticker: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        coinSpin: {
          '0%': { transform: 'rotateY(0deg) scale(1)' },
          '50%': { transform: 'rotateY(900deg) scale(1.15)' },
          '100%': { transform: 'rotateY(1800deg) scale(1)' },
        },
      },
      animation: {
        ticker: 'ticker 28s linear infinite',
        coinSpin: 'coinSpin 0.9s cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};