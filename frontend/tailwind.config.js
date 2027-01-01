/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#1B2430",
        paper: "#FFFFFF",
        mist: "#EEF1F4",
        source: "#FFE45C",
        action: "#2347C5",
        overdue: "#B42318",
      },
      fontFamily: {
        doc: ['"Source Serif 4"', "Georgia", "serif"],
        ui: ['"IBM Plex Sans"', "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
