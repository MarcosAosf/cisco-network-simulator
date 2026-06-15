/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        mono: ['Fira Code', 'Courier New', 'monospace'],
        sans: ['Outfit', 'Inter', 'sans-serif'],
      },
      colors: {
        cisco: {
          blue: '#0d6efd',
          green: '#10b981',
          terminal: '#39ff14',
          dark: '#0b0f19',
          card: '#161f30',
          accent: '#1e293b',
          border: '#334155',
        }
      },
      boxShadow: {
        'glow-green': '0 0 15px rgba(57, 255, 20, 0.3)',
        'glow-blue': '0 0 15px rgba(13, 110, 253, 0.3)',
      }
    },
  },
  plugins: [],
}
