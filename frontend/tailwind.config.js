/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class", // 💡 activamos modo oscuro con clase
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [require("daisyui")],
  daisyui: {
    themes: ["light", "dark", "cupcake"], // temas disponibles
  },
}
