/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eefaf7',
          100: '#d5f2ea',
          500: '#0ea58a',
          600: '#0b8771',
          700: '#096c5b',
        },
      },
    },
  },
  plugins: [],
};
