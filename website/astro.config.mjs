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
    // 1. Matikan pembuatan file wrangler otomatis yang bikin eror kemarin
    configFile: false,

    // 2. Paksa Astro menggunakan strategi "Pages Functions" bukan Workers biasa
    deploymentStrategy: 'functions',

    platformProxy: {
      enabled: true
    }
  })
});
