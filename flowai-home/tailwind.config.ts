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
        'flow-dark': '#0d0d0d',
        'flow-accent': '#00e5a0',
        'flow-gray': {
          100: '#1a1a1a',
          200: '#2a2a2a',
          300: '#3a3a3a',
          400: '#555555',
          500: '#666666',
          600: '#888888',
          700: '#aaaaaa',
          800: '#cccccc',
        },
      },
    },
  },
  plugins: [],
}
export default config
