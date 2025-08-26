import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Tech Dark Theme Colors
        'tech-dark': {
          900: '#0a0a0a',   // Deepest background
          800: '#111111',   // Card backgrounds
          700: '#1a1a1a',   // Elevated surfaces
          600: '#2a2a2a',   // Borders
          500: '#3a3a3a',   // Hover states
          400: '#4a4a4a',   // Disabled text
          300: '#6a6a6a',   // Secondary text
          200: '#8a8a8a',   // Primary text
          100: '#cccccc',   // Highlighted text
          50: '#ffffff',    // Pure white accents
        },
        'tech-blue': {
          900: '#0c1528',
          800: '#1e293b',
          700: '#334155',
          600: '#475569',
          500: '#64748b',
          400: '#94a3b8',
          300: '#cbd5e1',
          200: '#e2e8f0',
          100: '#f1f5f9',
          50: '#0ea5e9',    // Bright accent
        },
        'tech-cyan': {
          500: '#06b6d4',
          400: '#22d3ee',
          300: '#67e8f9',
        },
        'tech-green': {
          500: '#10b981',
          400: '#34d399',
          300: '#6ee7b7',
        }
      },
      backgroundImage: {
        'tech-grid': `
          linear-gradient(to right, rgba(6, 182, 212, 0.1) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(6, 182, 212, 0.1) 1px, transparent 1px)
        `,
        'tech-glow': 'radial-gradient(circle at center, rgba(6, 182, 212, 0.3) 0%, transparent 70%)',
      },
      backgroundSize: {
        'tech-grid': '50px 50px',
      },
      animation: {
        'pulse-glow': 'pulse-glow 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'tech-fade': 'tech-fade 0.3s ease-in-out',
      },
      keyframes: {
        'pulse-glow': {
          '0%, 100%': {
            opacity: '1',
            boxShadow: '0 0 20px rgba(6, 182, 212, 0.3)'
          },
          '50%': {
            opacity: '0.7',
            boxShadow: '0 0 30px rgba(6, 182, 212, 0.5)'
          },
        },
        'tech-fade': {
          '0%': { opacity: '0', transform: 'translateY(-10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      fontFamily: {
        'tech': ['Geist', 'Inter', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}
export default config