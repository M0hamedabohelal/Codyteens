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
          primary: '#4F46E5', // Modern Electric Indigo
          secondary: '#6366F1',
          accent: '#06B6D4', // Vibrant Cyan
          navy: '#0F172A', // Deep Slate
          mainBg: '#F8FAFC',
          secondaryBg: '#F1F5F9',
          surface: '#FFFFFF',
          border: '#E2E8F0',
          purple: '#8B5CF6',
          cyan: '#06B6D4',
          green: '#10B981',
          yellow: '#F59E0B',
        },
        textPrimary: '#0F172A',
        textSecondary: '#475569',
        textMuted: '#64748B',
      },
      fontFamily: {
        cairo: ['Cairo', 'sans-serif'],
        mono: ['Fira Code', 'JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        'soft-sm': '0 2px 8px -2px rgba(15, 23, 42, 0.05)',
        'soft': '0 4px 20px -2px rgba(15, 23, 42, 0.08)',
        'soft-lg': '0 10px 30px -4px rgba(15, 23, 42, 0.12)',
        'card-hover': '0 20px 40px -15px rgba(79, 70, 229, 0.18)',
        'glow-primary': '0 0 35px -5px rgba(79, 70, 229, 0.35)',
        'glow-cyan': '0 0 35px -5px rgba(6, 182, 212, 0.35)',
        'glow-green': '0 0 30px -5px rgba(16, 185, 129, 0.3)',
      },
      borderRadius: {
        'lg': '0.625rem',
        'xl': '0.75rem',
        '2xl': '1rem',
        '3xl': '1.25rem',
      },
      animation: {
        'float': 'float 4s ease-in-out infinite',
        'float-slow': 'float 6s ease-in-out infinite',
        'pulse-subtle': 'pulseSubtle 3s infinite ease-in-out',
        'shimmer': 'shimmer 2.5s infinite linear',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.7' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
}

