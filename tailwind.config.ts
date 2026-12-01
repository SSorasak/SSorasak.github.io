import type { Config } from 'tailwindcss';
import typography from '@tailwindcss/typography';

// ตั้งค่า Design Tokens และ Typography ของโปรเจกต์ Portfolio
const config: Config = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: 'var(--bg-surface)',
          card: 'var(--bg-card)',
        },
        ink: {
          DEFAULT: 'var(--text-primary)',
          muted: 'var(--text-secondary)',
        },
        border: {
          subtle: 'var(--border-subtle)',
        },
        primary: {
          DEFAULT: 'var(--color-primary)',
          hover: 'var(--color-primary-hover)',
        },
        emeraldAccent: {
          DEFAULT: 'var(--color-emerald)',
        },
        crimsonAccent: {
          DEFAULT: 'var(--color-crimson)',
        },
      },
      fontFamily: {
        sans: [
          'var(--font-inter)',
          'var(--font-ibm-plex-thai)',
          'system-ui',
          '-apple-system',
          'sans-serif',
        ],
        mono: [
          'var(--font-jetbrains-mono)',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'monospace',
        ],
      },
    },
  },
  plugins: [typography],
};

export default config;
