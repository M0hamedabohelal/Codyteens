/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        'bg-alt': 'var(--bg-alt)',
        surface: 'var(--surface)',
        ink: 'var(--ink)',
        'ink-muted': 'var(--ink-muted)',
        line: 'var(--line)',
        primary: {
          DEFAULT: 'var(--primary)',
          hover: 'var(--primary-hover)',
          soft: 'var(--primary-soft)',
        },
        accent: {
          DEFAULT: 'var(--accent)',
          soft: 'var(--accent-soft)',
        },
        gold: 'var(--gold)',
        danger: 'var(--danger)',
        success: 'var(--success)',
        brand: {
          primary: 'var(--primary)',
          'primary-hover': 'var(--primary-hover)',
          navy: 'var(--ink)',
          surface: 'var(--surface)',
          mainBg: 'var(--bg)',
          secondaryBg: 'var(--bg-alt)',
          border: 'var(--line)',
          yellow: 'var(--gold)',
          cyan: 'var(--primary)',
          green: 'var(--success)',
          purple: 'var(--accent)',
          secondary: 'var(--primary-hover)',
          accent: 'var(--accent)',
        },
        textPrimary: 'var(--ink)',
        textSecondary: 'var(--ink-muted)',
        textMuted: 'var(--ink-muted)',
      },
      fontFamily: {
        title: ['var(--font-title)', 'Alexandria', 'sans-serif'],
        heading: ['var(--font-title)', 'Alexandria', 'sans-serif'],
        body: ['var(--font-body)', 'IBM Plex Sans Arabic', 'sans-serif'],
        mono: ['var(--font-mono)', 'JetBrains Mono', 'monospace'],
      },
      borderRadius: {
        'field': '10px',
        'btn': '14px',
        'card': '24px',
      },
      boxShadow: {
        'nile-1': '0 1px 2px rgba(23,33,29,.04), 0 8px 24px -12px rgba(23,33,29,.12)',
        'nile-2': '0 2px 4px rgba(23,33,29,.05), 0 24px 48px -24px rgba(23,33,29,.18)',
      },
    },
  },
  plugins: [],
}
