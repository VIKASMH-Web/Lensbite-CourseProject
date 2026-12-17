/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          forest: '#123D2A',
          primary: '#1F6B45',
          fresh: '#4CAF70',
          mint: '#B9E4C9',
          lightMint: '#EAF6ED',
          darkText: '#17251D',
          secondaryText: '#718078',
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}

