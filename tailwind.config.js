/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Work Sans', 'sans-serif'],
        serif: ['Newsreader', 'serif'],
        mono: ['IBM Plex Mono', 'monospace'],
      },
      colors: {
        // Fixed InkSide tokens — do not add colors outside this set.
        paper: '#F3EEE4',
        'paper-dim': '#EAE3D3',
        ink: '#16140F',
        line: '#8B5E34',
        'line-soft': '#B98F5F',
        muted: '#6B675C',
        hairline: '#D9D2C2',
        'dark-bg': '#121009',
        'dark-ink': '#F3EEE4',
        'dark-line': '#C9974F',
        'dark-muted': '#948A76',
      },
    },
  },
  plugins: [],
};
