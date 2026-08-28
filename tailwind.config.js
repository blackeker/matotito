/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#4f46e5',
          dark: '#4338ca',
        },
        candy: {
          pink: '#f472b6',
          purple: '#c084fc',
          blue: '#38bdf8',
        },
        safari: {
          green: '#22c55e',
          brown: '#78350f',
          gold: '#fbbf24',
        }
      },
      fontFamily: {
        fredoka: ['Fredoka', 'sans-serif'],
      },
      keyframes: {
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-5px)' },
          '75%': { transform: 'translateX(5px)' },
        },
        bounceCustom: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-15px)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 15px rgba(239, 68, 68, 0.6)' },
          '50%': { boxShadow: '0 0 30px rgba(239, 68, 68, 0.9)' },
        }
      },
      animation: {
        shake: 'shake 0.3s ease-in-out',
        bounceCustom: 'bounceCustom 0.5s ease-in-out',
        pulseGlow: 'pulseGlow 1.5s infinite',
      }
    },
  },
  plugins: [],
}
