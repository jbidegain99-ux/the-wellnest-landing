import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: 'var(--color-primary)',
          50: 'var(--color-primary-50)',
          100: 'var(--color-primary-100)',
          500: 'var(--color-primary)',
          600: 'var(--color-primary-600)',
          700: '#5A6E4E',
        },
        accent: {
          DEFAULT: 'var(--color-accent)',
          50: 'var(--color-accent-50)',
          100: 'var(--color-accent-100)',
          500: 'var(--color-accent)',
          600: '#A88A5F',
        },
        background: 'var(--color-bg)',
        foreground: 'var(--color-text)',
        warmWhite: 'var(--color-warm-white)',
        nude: 'var(--color-nude)',
        beige: {
          DEFAULT: 'var(--color-beige)',
          dark: 'var(--color-beige-dark)',
        },
        cream: 'var(--color-cream)',
        earthTone: 'var(--color-earth-tone)',
        // Rediseño "Sol": fondos oscuros del encabezado y el pie, textos claros sobre ellos
        ink: {
          DEFAULT: '#0D0F0D',
          900: '#0D0F0D',
          800: '#12140F',
          700: '#14160F',
          600: '#1C1E16',
        },
        linen: '#F5F0E8',
        mist: {
          DEFAULT: '#DCD4C6',
          dark: '#CFC7B8',
          muted: '#BDB5A6',
        },
        sand: {
          DEFAULT: '#C4A77D',
          light: '#E3B77C',
          deep: '#D9BC8E',
        },
        sage: {
          DEFAULT: '#9CAF88',
          light: '#B4C5A3',
          deep: '#5A6E4E',
          ink: '#1B1E14',
          wash: '#E9EFE1',
        },
        line: {
          DEFAULT: '#E8E0D4',
          strong: '#DDD1BD',
          dark: '#D5CABA',
        },
        // Improved muted text color for better contrast
        muted: {
          DEFAULT: '#5D5D5D',
          foreground: '#4A4A4A',
        },
      },
      fontFamily: {
        // Quicksand para todo el sitio
        sans: ['var(--font-quicksand)', 'Quicksand', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Arial', 'sans-serif'],
        serif: ['var(--font-quicksand)', 'Quicksand', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Arial', 'sans-serif'],
        logo: ['var(--font-quicksand)', 'Quicksand', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Arial', 'sans-serif'],
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
}

export default config