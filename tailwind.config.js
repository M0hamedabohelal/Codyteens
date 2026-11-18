/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#315BEF',
          secondary: '#5869DF',
          navy: '#1C276A',
          mainBg: '#F8F9FD',
          secondaryBg: '#EEF3FC',
          surface: '#FFFFFF',
          border: '#DCE6FC',
          purple: '#8B5CF6',
          cyan: '#38BDF8',
          green: '#22A06B',
          yellow: '#F5B83D',
        },
        textPrimary: '#1C276A',
        textSecondary: '#475569',
        textMuted: '#64748B',
      },
      fontFamily: {
        cairo: ['Cairo', 'sans-serif'],
      },
      boxShadow: {
        'soft-sm': '0 2px 8px -2px rgba(28, 39, 106, 0.05)',
        'soft': '0 4px 20px -2px rgba(28, 39, 106, 0.08)',
        'soft-lg': '0 10px 30px -4px rgba(28, 39, 106, 0.12)',
        'card-hover': '0 12px 35px -5px rgba(49, 91, 239, 0.15)',
      },
      borderRadius: {
        'lg': '0.5rem',
        'xl': '0.625rem',
        '2xl': '0.75rem',
        '3xl': '0.875rem',
      }
    },
  },
  plugins: [],
}

