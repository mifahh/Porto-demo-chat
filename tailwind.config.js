/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,ts,tsx,js}",
  ],
  theme: {
    extend: {
      colors: {
        ink: '#1d1a4a',
        pri: '#8f8df7',
        acc: '#ff5fa8',
        card: '#ffffff',
        dim: '#8580b0',
        soft: '#b8b3ff',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', '"Helvetica Neue"', 'sans-serif'],
      },
      borderRadius: {
        'sk': 'var(--sk-r)',
      },
      boxShadow: {
        'sk': 'var(--sk-sh)',
        'sk-btn': 'var(--sk-btn-sh)',
        'sk-alt': 'var(--sk-alt-sh)',
      },
    },
  },
  plugins: [],
}
