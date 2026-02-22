/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        game: ['"Press Start 2P"', 'monospace'],
        ui: ['Nunito', 'sans-serif'],
      },
      colors: {
        snow: { 50: '#f0f9ff', 100: '#e0f2fe', 200: '#bae6fd', 300: '#7dd3fc' },
        mountain: { 500: '#6366f1', 600: '#4f46e5', 700: '#4338ca' },
        gold: { 400: '#facc15', 500: '#eab308' },
      },
    },
  },
  plugins: [],
};
