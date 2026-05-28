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
    // Tambahkan baris ini untuk mematikan pembuatan otomatis wrangler.json oleh Astro
    configFile: false,

    platformProxy: {
      enabled: true
    }
  })
});
