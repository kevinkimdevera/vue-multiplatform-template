import { fileURLToPath } from 'node:url'

// Every shell's Vite reads this file (css.postcss), so they share one Tailwind setup.
export default {
  plugins: {
    tailwindcss: { config: fileURLToPath(new URL('./tailwind.config.ts', import.meta.url)) },
    autoprefixer: {},
  },
}
