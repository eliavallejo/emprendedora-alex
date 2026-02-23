/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#fff1f1',
          100: '#ffd7d7',
          200: '#ffb3b3',
          500: '#e30613',
          600: '#c8000f',
          700: '#a8000c',
          900: '#6b0008',
        },
        darkbg: '#0a0a0a' // Un gris muy oscuro, casi negro
      },
      fontFamily: {
        sans: ['"Source Sans 3"', 'Arial', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
