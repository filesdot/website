// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import cloudflare from '@astrojs/cloudflare';

// https://astro.build/config
export default defineConfig({
  output: 'server',

  vite: {
    plugins: [tailwindcss()]
  },

  adapter: cloudflare({
    // Memaksa Astro mengeluarkan hasil build statis ke folder yang benar untuk Cloudflare Pages
    deploymentStrategy: 'assets',

    // Tambahkan bagian ini untuk mengaktifkan fitur Node di simulator lokal Cloudflare
    platformProxy: {
      enabled: true
    }
  })
});
