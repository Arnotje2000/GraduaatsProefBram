import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        purple: {
          900: "#5347A1",
          800: "#6657C6",
          700: "#7664E4",
          600: "#8470FF",
          500: "#A498FF",
          400: "#BFB7FF",
          300: "#D6D2FF",
          200: "#ECEAFF",
          100: "#F5F4FF",
        },
        gray: {
          900: "#111113",
          800: "#222226",
          700: "#343438",
          600: "#45454B",
          500: "#56565E",
          400: "#82828C",
          300: "#A1A1A9",
          200: "#D0D0D4",
          100: "#EFEFF1",
        },
        black: "#000000",
        white: "#FFFFFF",
        orange: {
          500: "#F9970C",
          200: "#FEF4E1",
        },
        green: {
          800: "#297B32",
          200: "#E5FAE6",
        },
        red: {
          500: "#E83838",
          200: "#FFEBEB",
        },
        color: {
          1: "#051f20",  // Dark Green
          2: "#0b2b26",  // Darker Green
          3: "#163632",  // Even Darker Green
          4: "#235347",  // Dark Teal
          5: "#8eb69b",  // Light Teal
          6: "#daf1de",  // Lightest Green
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
