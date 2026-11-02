/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        rajdhani: ['Rajdhani', 'sans-serif'],
        outfit: ['Outfit', 'sans-serif'],
        space: ['"Space Grotesk"', 'sans-serif'],
        cinzel: ['Cinzel', 'serif'],
        bebas: ['"Bebas Neue"', 'sans-serif'],
      },
      colors: {
        tarang: {
          orange: '#FF7A00',
          amber: '#FFA800',
          gold: '#FFC837',
          dark: '#08080A',
        }
      },
      boxShadow: {
        'glow-orange': '0 0 35px rgba(255, 122, 0, 0.45)',
        'glow-button': '0 0 30px rgba(255, 160, 0, 0.65)',
        'portal-inner': 'inset 0 0 50px rgba(255, 120, 0, 0.8)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'spin-slow': 'spin 18s linear infinite',
        'spin-reverse': 'spin 25s linear infinite reverse',
      }
    },
  },
  plugins: [],
}
