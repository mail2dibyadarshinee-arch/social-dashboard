/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        base: {
          DEFAULT: 'var(--color-base)',
          panel: 'var(--color-base-panel)',
          border: 'var(--color-base-border)',
          hover: 'var(--color-base-hover)',
        },
        ink: {
          DEFAULT: 'var(--color-ink)',
          muted: 'var(--color-ink-muted)',
          dim: 'var(--color-ink-dim)',
        },
        signal: {
          DEFAULT: 'var(--color-signal)',
          soft: 'var(--color-signal-soft)',
        },
        twitter: '#1DA1F2',
        instagram: '#D62976',
        positive: '#22B573',
        negative: '#E14F72',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        panel: '0 1px 0 0 rgba(255,255,255,0.03) inset, 0 8px 24px -12px rgba(0,0,0,0.6)',
      },
      transitionProperty: {
        theme: 'background-color, border-color, color, fill, stroke',
      },
    },
  },
  plugins: [],
};
