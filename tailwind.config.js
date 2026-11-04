/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // The VagamonHub palette, identical to the Flutter app's AppColors so
        // the site and the app read as one product.
        forest: "#1B412A",
        tea: "#4C735A",
        mist: "#F7F7F3",
        beige: "#EFE7D9",
        gold: "#DAA75D",
        sky: "#8BBFDE",
        earth: "#734A2E",
        canvas: "#E8EDE7",
        ink: "#101911",
        muted: "#EFEFE9",
        "muted-fg": "#566158",
        line: "#DFDED7",
        success: "#349D62",
        warning: "#E0AF3B",
        danger: "#DE3B3D",
      },
      fontFamily: {
        // Same pairing as the app: Playfair Display for display, Inter for UI.
        // Inter sits second on purpose: Playfair has no ₹ glyph, and the browser
        // falls back per character — so prices get Inter's rupee, not Georgia's
        // missing-glyph substitute.
        serif: ['"Playfair Display"', "Inter", "Georgia", "serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      borderRadius: {
        sm: "12px",
        md: "16px",
        lg: "20px",
        xl: "24px",
        "2xl": "28px",
        "3xl": "32px",
      },
      boxShadow: {
        soft: "0 10px 30px -12px rgba(16, 25, 17, 0.18)",
        lift: "0 24px 60px -24px rgba(16, 25, 17, 0.35)",
        glow: "0 0 0 1px rgba(255,255,255,0.35), 0 20px 50px -20px rgba(16,25,17,0.45)",
      },
      transitionTimingFunction: {
        // One easing curve everywhere keeps the motion feeling deliberate.
        brand: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(18px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "ken-burns": {
          from: { transform: "scale(1.06) translate3d(0,0,0)" },
          to: { transform: "scale(1.16) translate3d(-1.5%, -1%, 0)" },
        },
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        drift: {
          from: { transform: "translateX(-12%)" },
          to: { transform: "translateX(12%)" },
        },
        ticker: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-100%)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.7s cubic-bezier(0.22,1,0.36,1) both",
        "ken-burns": "ken-burns 18s ease-out alternate infinite",
        marquee: "marquee 38s linear infinite",
        float: "float 6s ease-in-out infinite",
        drift: "drift 24s ease-in-out infinite alternate",
        "drift-slow": "drift 38s ease-in-out infinite alternate-reverse",
        ticker: "ticker 40s linear infinite",
      },
    },
  },
  plugins: [],
};
