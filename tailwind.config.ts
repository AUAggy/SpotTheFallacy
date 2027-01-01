import type { Config } from "tailwindcss";

const color = (name: string) => `hsl(var(--${name}) / <alpha-value>)`;

export default {
  darkMode: ["class"],
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        border: color("border"),
        ring: color("ring"),
        background: color("background"),
        foreground: color("foreground"),
        primary: { DEFAULT: color("primary"), foreground: color("primary-foreground") },
        secondary: color("secondary"),
        destructive: color("destructive"),
        success: color("success"),
        muted: { foreground: color("muted-foreground") },
        accent: color("accent"),
        card: color("card"),
      },
    },
  },
} satisfies Config;
