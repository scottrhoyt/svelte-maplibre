import adapter from '@sveltejs/adapter-vercel';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vitest/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [
    tailwindcss(),
    // SvelteKit 3 takes its config here and refuses a svelte.config.js. It
    // also dropped `$lib`, which src/ imports throughout, so the alias keeps
    // it (Kit 3's own suggested fix, `module_removed_lib`).
    sveltekit({
      preprocess: [vitePreprocess()],
      adapter: adapter(),
      alias: {
        $lib: './src/lib',
        $site: './src/site',
        '$site/*': './src/site/*',
      },
    }),
  ],
  test: {
    include: ['src/**/*.{test,spec}.{js,ts}'],
  },
});
