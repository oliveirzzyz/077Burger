// tailwind.config.js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          red:    '#E63946',
          'red-dark': '#C1121F',
          'red-light': '#FF6B6B',
          black:  '#0A0A0A',
          dark:   '#111111',
          card:   '#1A1A1A',
          border: '#2A2A2A',
          muted:  '#3A3A3A',
          text:   '#F0F0F0',
          'text-muted': '#888888',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        body:    ['"DM Sans"', 'system-ui', 'sans-serif'],
        mono:    ['"JetBrains Mono"', 'monospace'],
      },
      backgroundImage: {
        'hero-gradient': 'linear-gradient(135deg, #0A0A0A 0%, #1a0505 50%, #0A0A0A 100%)',
        'card-gradient': 'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.8) 100%)',
        'red-glow':      'radial-gradient(ellipse at center, rgba(230,57,70,0.15) 0%, transparent 70%)',
      },
      boxShadow: {
        'card':    '0 4px 24px rgba(0,0,0,0.4)',
        'card-hover': '0 8px 40px rgba(230,57,70,0.2)',
        'glow-red': '0 0 30px rgba(230,57,70,0.3)',
        'inner-dark': 'inset 0 2px 4px rgba(0,0,0,0.6)',
      },
      animation: {
        'fade-in':    'fadeIn 0.5s ease forwards',
        'slide-up':   'slideUp 0.4s ease forwards',
        'slide-right':'slideRight 0.4s ease forwards',
        'bounce-soft':'bounceSoft 2s infinite',
        'pulse-red':  'pulseRed 2s infinite',
        'shimmer':    'shimmer 1.5s infinite',
        'float':      'float 3s ease-in-out infinite',
      },
      keyframes: {
        fadeIn:    { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp:   { from: { opacity: 0, transform: 'translateY(20px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        slideRight:{ from: { opacity: 0, transform: 'translateX(-20px)' }, to: { opacity: 1, transform: 'translateX(0)' } },
        bounceSoft:{ '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-6px)' } },
        pulseRed:  { '0%,100%': { boxShadow: '0 0 0 0 rgba(230,57,70,0.4)' }, '50%': { boxShadow: '0 0 0 8px rgba(230,57,70,0)' } },
        shimmer:   { from: { backgroundPosition: '-200% 0' }, to: { backgroundPosition: '200% 0' } },
        float:     { '0%,100%': { transform: 'translateY(0px)' }, '50%': { transform: 'translateY(-10px)' } },
      },
    },
  },
  plugins: [],
};
