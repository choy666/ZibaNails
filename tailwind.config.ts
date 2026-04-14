import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#E75480',
          light: '#F78FB3',
          dark: '#C73E6B',
        },
        secondary: {
          DEFAULT: '#FFF5F7',
          dark: '#FFE0E6',
        },
        dark: '#2B2B2B',
      },
      fontFamily: {
        display: ['var(--font-playfair)', 'serif'],
        sans: ['var(--font-inter)', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      boxShadow: {
        'pink': '0 10px 40px -10px rgba(231, 84, 128, 0.2)',
        'pink-lg': '0 20px 60px -15px rgba(231, 84, 128, 0.3)',
      },
    },
  },
  plugins: [],
}

export default config
