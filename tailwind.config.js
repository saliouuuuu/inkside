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
        // Dark concrete register — do not add colours outside this set.
        concrete: '#121009',
        'concrete-hi': '#1C1912',
        bone: '#F3EEE4',
        bronze: '#C9974F',
        'bronze-soft': '#B98F5F',
        muted: '#948A76',
      },
      borderColor: {
        hairline: 'rgba(243, 238, 228, 0.12)',
      },
    },
  },
  plugins: [],
};
