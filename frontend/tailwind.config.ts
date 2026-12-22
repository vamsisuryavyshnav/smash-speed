import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // REFINED WHITE, CREAM, BLACK & BURNT ORANGE PALETTE (60/30/10 Balance)
        background: "#FAF9F6",
        surface: "#FFFFFF",
        "surface-subtle": "#F5F2EB",
        "surface-card": "#FFFFFF",
        "surface-glass": "rgba(255, 255, 255, 0.85)",

        // Restrained Burnt Orange Accent Palette (~10% Accent Role)
        brand: {
          50: "#FFF7ED",
          100: "#FFEDD5",
          200: "#FED7AA",
          300: "#FDBA74",
          400: "#FB923C",
          500: "#F97316",
          600: "#EA580C",
          700: "#C2410C",
          800: "#9A3412",
          900: "#7C2D12",
          DEFAULT: "#C2410C",
          hover: "#EA580C",
          active: "#9A3412",
          light: "#F97316",
        },
        cream: {
          50: "#FDFCFB",
          100: "#FAF8F5",
          200: "#F5F2EB",
          300: "#EFECE4",
          400: "#E8E4DA",
          DEFAULT: "#FAF8F5",
        },
        forest: {
          50: "#FFF7ED",
          100: "#FFEDD5",
          200: "#FED7AA",
          300: "#FDBA74",
          400: "#FB923C",
          500: "#F97316",
          600: "#EA580C",
          700: "#C2410C",
          800: "#9A3412",
          900: "#7C2D12",
        },
        accent: {
          DEFAULT: "#C2410C",
          hover: "#EA580C",
          active: "#9A3412",
        },

        // Readable Dark Neutral for Text and Structural Dividers
        nearblack: {
          DEFAULT: "#0F172A",
          light: "#1E293B",
          muted: "#334155",
          border: "#E2E8F0",
        },
        ink: {
          DEFAULT: "#0F172A",
          light: "#1E293B",
          muted: "#475569",
          faint: "#64748B",
          border: "#E2E8F0",
        },
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          '"SF Pro Display"',
          '"SF Pro Text"',
          '"Segoe UI"',
          "Roboto",
          "sans-serif",
        ],
        editorial: [
          '"New York"',
          "Georgia",
          "Cambria",
          '"Times New Roman"',
          "serif",
        ],
        mono: [
          '"SF Mono"',
          "Menlo",
          "Monaco",
          "Consolas",
          "monospace",
        ],
      },
      boxShadow: {
        subtle: "0 1px 3px 0 rgba(23, 23, 23, 0.04), 0 1px 2px -1px rgba(23, 23, 23, 0.04)",
        card: "0 10px 25px -5px rgba(23, 23, 23, 0.06), 0 8px 10px -6px rgba(23, 23, 23, 0.04)",
        elevation: "0 20px 40px -15px rgba(23, 23, 23, 0.10)",
        // 10% Burnt Orange Action Button Shadow
        "button-pop": "0 8px 20px -4px rgba(198, 90, 46, 0.40), 0 4px 6px -2px rgba(198, 90, 46, 0.20)",
        "button-hover": "0 12px 28px -4px rgba(198, 90, 46, 0.55), 0 6px 12px -2px rgba(198, 90, 46, 0.25)",
      },
    },
  },
  plugins: [],
};

export default config;
