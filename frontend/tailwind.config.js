/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        base: "#f5f6ef",
        ink: "#1c2420",
        accent: "#1f7a63",
        card: "#ffffff",
      },
      fontFamily: {
        display: ["Fraunces", "Georgia", "serif"],
        body: ["Manrope", "Trebuchet MS", "Segoe UI", "sans-serif"],
      },
      boxShadow: {
        soft: "0 10px 40px rgba(20, 30, 25, 0.08)",
      },
    },
  },
  plugins: [],
};
