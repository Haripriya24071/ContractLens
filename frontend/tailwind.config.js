/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Core design tokens + Fragments archival palette
        ink: "#1A1918",
        paper: "#EFECE4",
        pure: "#FFFFFF",
        mist: "#E2DDD2",
        source: "#F2CE47",
        action: "#1C34A6",
        overdue: "#A61C34",
        // Extended Fragments palette
        void: "#141414",
        archive: "#1A1918",
        cobalt: "#1C34A6",
        crimson: "#A61C34",
        plum: "#5B28A6",
        mustard: "#F2CE47",
        mauve: "#C26B91",
        cream: "#EFECE4",
      },
      fontFamily: {
        doc: ['"Source Serif 4"', "Georgia", "serif"],
        ui: ['"IBM Plex Sans"', "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
