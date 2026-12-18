import type { Config } from 'tailwindcss';

/**
 * DESIGN TOKENS — customize the whole site from here + globals.css vars.
 * Colors reference CSS variables (see src/app/globals.css) so the
 * light/dark themes and brand accents live in one place.
 */
const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: 'rgb(var(--canvas) / <alpha-value>)',
        surface: 'rgb(var(--surface) / <alpha-value>)',
        raised: 'rgb(var(--raised) / <alpha-value>)',
        line: 'rgb(var(--line) / <alpha-value>)',
        ink: 'rgb(var(--ink) / <alpha-value>)',
        muted: 'rgb(var(--muted) / <alpha-value>)',
        accent: { DEFAULT: 'rgb(var(--accent) / <alpha-value>)', soft: 'rgb(var(--accent-soft) / <alpha-value>)' },
        violet2: 'rgb(var(--violet) / <alpha-value>)',
        cyan2: 'rgb(var(--cyan) / <alpha-value>)',
      },
      fontFamily: {
        display: ['var(--font-display)', 'sans-serif'],
        sans: ['var(--font-sans)', 'var(--font-fa)', 'sans-serif'],
        fa: ['var(--font-fa)', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      letterSpacing: { mega: '0.35em' },
      boxShadow: {
        glow: '0 0 40px rgb(var(--accent) / 0.35)',
        card: '0 20px 60px -20px rgb(0 0 0 / 0.55)',
      },
      animation: {
        marquee: 'marquee 28s linear infinite',
        'marquee-rev': 'marquee-rev 36s linear infinite',
        float: 'float 7s ease-in-out infinite',
        pulseSoft: 'pulseSoft 3.5s ease-in-out infinite',
      },
      keyframes: {
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
        'marquee-rev': { from: { transform: 'translateX(-50%)' }, to: { transform: 'translateX(0)' } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-14px)' } },
        pulseSoft: { '0%,100%': { opacity: '0.5' }, '50%': { opacity: '1' } },
      },
    },
  },
  plugins: [],
};
export default config;
