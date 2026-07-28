/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        serif: ['Bodoni Moda', 'serif'],
        mono: ['IBM Plex Mono', 'monospace'],
      },
      fontSize: {
        // Display sizes for the huge statements. Each clamps between a floor
        // that still fits a 375px screen and a ceiling that stops the type
        // growing past readable on an ultrawide.
        mega: ['clamp(3.4rem, 15vw, 15rem)', { lineHeight: '0.86', letterSpacing: '-0.02em' }],
        display: ['clamp(2.6rem, 8.5vw, 7.5rem)', { lineHeight: '0.92', letterSpacing: '-0.015em' }],
      },
      colors: {
        // Near-black register — do not add colours outside this set.
        concrete: '#050505',
        'concrete-hi': '#0E0D0B',
        bone: '#F3EEE4',
        bronze: '#C9974F',
        'bronze-soft': '#B98F5F',
        muted: '#8E8677',
      },
      borderRadius: {
        card: '1.25rem',
        pill: '999px',
      },
      borderColor: {
        hairline: 'rgba(243, 238, 228, 0.12)',
      },
    },
  },
  plugins: [],
};
