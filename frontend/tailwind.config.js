/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        navy: "#0F172A",
        slate2: "#1E293B",
        slate3: "#334155",
        brand: "#3B82F6",
        amber2: "#F59E0B",
        cust: "#A855F7",
      },
    },
  },
  plugins: [],
};
