/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        'ai-bg': 'var(--color-ai-bg)',
        'ai-surface': 'var(--color-ai-surface)',
        'ai-primary': 'var(--color-ai-primary)',
        'ai-secondary': 'var(--color-ai-secondary)',
        'ai-accent': 'var(--color-ai-accent)',
        'ai-text': 'var(--color-ai-text)',
        'ai-muted': 'var(--color-ai-muted)',
        'ai-border': 'var(--color-ai-border)',
      }
    },
  },
  plugins: [],
}
