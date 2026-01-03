/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'us-blue': '#2563eb',
        'china-red': '#dc2626',
        'israel-blue': '#3b82f6',
        'independent-gray': '#6b7280'
      }
    },
  },
  plugins: [],
}
