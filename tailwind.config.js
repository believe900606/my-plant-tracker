/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        sage: {
          50: '#f4f7f4',
          100: '#e3ece3',
          200: '#c8dbc8',
          500: '#5e8c61',
          600: '#4a704d',
        },
        cream: '#fcfaf5',
        peach: '#f8e5d6',
      }
    },
  },
  plugins: [],
}