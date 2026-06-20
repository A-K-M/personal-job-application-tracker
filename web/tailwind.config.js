/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        base: '#0b0b0f',
        surface: '#13131a',
        'neon-blue': '#4f8ef7',
        'neon-cyan': '#22d3ee',
        alert: '#f472b6',
        success: '#4ade80',
        'neon-purple': '#a78bfa',
        // Text hierarchy (white → dim) via opacity-baked values.
        'fg-1': 'rgba(255,255,255,0.95)',
        'fg-2': 'rgba(255,255,255,0.72)',
        'fg-3': 'rgba(255,255,255,0.50)',
        'fg-4': 'rgba(255,255,255,0.32)',
        hairline: 'rgba(255,255,255,0.08)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        sm: '8px',
        DEFAULT: '12px',
        lg: '16px',
      },
      boxShadow: {
        glow: '0 8px 30px rgba(79,142,247,0.35)',
      },
    },
  },
  plugins: [],
};
