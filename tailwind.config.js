/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: ['selector', '[data-theme="dark"]'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Onest', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        mono: ['ui-monospace', 'SF Mono', 'Menlo', 'Consolas', 'monospace'],
      },
      colors: {
        bg: 'rgb(var(--bg) / <alpha-value>)',
        fg: 'rgb(var(--fg) / <alpha-value>)',
        surface: 'rgb(var(--surface) / <alpha-value>)',
        panel: 'rgb(var(--panel) / <alpha-value>)',
        line: 'rgb(var(--fg) / 0.12)',
        accent: 'rgb(var(--accent) / <alpha-value>)',
      },
      maxWidth: { shell: '88rem' },
      transitionTimingFunction: {
        soft: 'cubic-bezier(.16,1,.3,1)',
        line: 'cubic-bezier(.215,.61,.355,1)',
      },
    },
  },
  plugins: [],
};
