/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cyber: {
          bg: "#050816",
          blue: "#00E5FF",
          cyan: "#00FFD1",
          purple: "#7B61FF",
          darkGray: "#0a0f24",
          cardBg: "rgba(10, 15, 36, 0.6)",
          border: "rgba(0, 229, 255, 0.2)",
          glowBlue: "rgba(0, 229, 255, 0.4)",
          glowPurple: "rgba(123, 97, 255, 0.4)"
        }
      },
      fontFamily: {
        sans: ["Inter", "Poppins", "sans-serif"],
      },
      boxShadow: {
        'neon-blue': '0 0 15px rgba(0, 229, 255, 0.5)',
        'neon-purple': '0 0 15px rgba(123, 97, 255, 0.5)',
        'neon-cyan': '0 0 15px rgba(0, 255, 209, 0.5)',
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
      },
      backgroundImage: {
        'cyber-gradient': 'linear-gradient(135deg, #050816 0%, #0a0f24 100%)',
        'neon-gradient': 'linear-gradient(90deg, #00E5FF 0%, #7B61FF 100%)',
      },
      animation: {
        'pulse-glow': 'pulseGlow 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
        'scan': 'scan 3s linear infinite',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { opacity: '1', boxShadow: '0 0 15px rgba(0, 229, 255, 0.6)' },
          '50%': { opacity: '0.6', boxShadow: '0 0 5px rgba(0, 229, 255, 0.2)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        scan: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' },
        }
      }
    },
  },
  plugins: [],
}


