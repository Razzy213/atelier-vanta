/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#050505',
        carbon: '#0C0C0D',
        charcoal: '#141416',
        tungsten: '#E59A38',
        bronze: '#9A6324',
        chalk: '#F2EFE9',
        titanium: '#8A8782',
      },
      fontFamily: {
        display: ['Syne', 'sans-serif'],
        sans: ['"Space Grotesk"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      borderColor: {
        hairline: 'rgba(242, 239, 233, 0.08)',
        'hairline-strong': 'rgba(242, 239, 233, 0.16)',
      },
      backgroundImage: {
        'tungsten-glow': 'radial-gradient(circle at center, rgba(229, 154, 56, 0.22) 0%, rgba(154, 99, 36, 0.06) 45%, transparent 72%)',
      },
    },
  },
  plugins: [],
};
