// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import cloudflare from '@astrojs/cloudflare';

// https://astro.build
export default defineConfig({
  output: 'server',

  vite: {
    plugins: [tailwindcss()]
  },

  adapter: cloudflare({
    // Tambahkan baris ini untuk mencegah Astro membuat wrangler.json otomatis
    configPath: undefined,

    platformProxy: {
      enabled: true
    }
  })
});
