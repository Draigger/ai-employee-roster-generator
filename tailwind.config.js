/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: '#1C2541', soft: '#566079' },
        ground: '#EFF3F8',
        line: '#D5DDE8',
        action: { DEFAULT: '#2B3F7E', dark: '#1F2F62' },
        shift: { short: '#F3CF6B', day: '#E3A008', full: '#1E8A6E', evening: '#6B4FC8' },
      },
      fontFamily: {
        sans: ['Barlow', 'Segoe UI', 'system-ui', 'sans-serif'],
        grid: ['"Barlow Semi Condensed"', 'Barlow', 'Segoe UI', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
