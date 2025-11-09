/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}", "./lib/**/*.{js,ts,jsx,tsx}"],
  corePlugins: {
    preflight: false,
  },
  // The app router renders at the root <html> and <body> (no #__next wrapper),
  // so don't scope generated utilities to #__next. Use `true` to make
  // utilities global (important) so Tailwind classes reliably apply.
  important: true,
  plugins: [],
  theme: {
    extend: {
      animation: {
        draw: "draw 3s linear ",
      },
      keyframes: {
        draw: {
          "0%": {
            strokeDashoffset: "var(--stroke-offset)",
          },
          "100%": {
            strokeDashoffset: "0",
          },
        },
      },
    },
  },
};
