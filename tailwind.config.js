/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        charcoal: {
          950: '#0b0c0f',
          900: '#101216',
          850: '#15181e',
          800: '#1b1f27',
          700: '#252b36',
          600: '#353d4c',
        },
        navy: {
          950: '#0d141f',
          900: '#131d2c',
          800: '#1b2a3e',
          700: '#263a54',
        },
        parchment: {
          50: '#faf6ee',
          100: '#f3ebd9',
          200: '#e8dbc1',
          300: '#d8c5a1',
          400: '#bfa77c',
        },
        burgundy: {
          900: '#4a1219',
          800: '#651b23',
          700: '#82242e',
          600: '#9e2e39',
          500: '#ba3b48',
        },
        brass: {
          700: '#8a6830',
          600: '#a8803f',
          500: '#c59b57',
          400: '#d9b577',
          300: '#ead0a1',
        },
        sage: {
          800: '#294035',
          700: '#395749',
          600: '#4c6f5e',
          500: '#648d79',
        },
        cork: {
          900: '#261b14',
          800: '#34251c',
          700: '#473326',
          600: '#5d4433',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', '"IBM Plex Sans Thai"', 'Georgia', 'serif'],
        sans: ['"IBM Plex Sans Thai"', '"Noto Sans Thai"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        dossier: '0 12px 32px -8px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(197, 155, 87, 0.16)',
        paper: '0 8px 24px -4px rgba(0, 0, 0, 0.55), inset 0 0 36px rgba(138, 104, 48, 0.14)',
        pin: '0 4px 10px rgba(0, 0, 0, 0.65)',
      },
    },
  },
  plugins: [],
};
