/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,js,ts,jsx,tsx}",
    "./public/**/*.html",
    "./*.html",
  ],
  theme: {
    extend: {
      colors: {
        bg: "#0b0f17",        // background color
        panel: "#121824",     // panel background
        panel2: "#1a2232",    // inner panel / input background
        ink: "#e2e8f0",       // primary text
        dim: "#94a3b8",       // secondary text
        line: "#1e293b",      // border color
        linesoft: "#1e293b80",// soft border color
        teal: "#14b8a6",      // accent teal
        amber: {
          DEFAULT: "#f59e0b",
          dim: "#b45309",
          bright: "#fbbf24",
        },
        green: "#22c55e",
        red: "#ef4444",
      },
    },
  },
  plugins: [],
};