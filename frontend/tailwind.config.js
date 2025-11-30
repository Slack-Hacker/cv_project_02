/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}"
  ],

  theme: {
    extend: {
      // Smooth UI transitions (used in upgraded UI)
      transitionTimingFunction: {
        fast: "cubic-bezier(0.2, 0, 0, 1)",
      },

      // Optional: softer shadows for cards
      boxShadow: {
        soft: "0 4px 12px rgba(0,0,0,0.08)",
      }
    },
  },

  plugins: [],
};
