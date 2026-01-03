import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
  preprocess: vitePreprocess(),

  kit: {
    adapter: adapter({
      fallback: '404.html'
    }),
    prerender: {
      handleHttpError: ({ path }) => {
        // Ignore 404s for favicon files
        if (
          path.includes('favicon') ||
          path.includes('apple-touch-icon') ||
          path.includes('site.webmanifest')
        ) {
          return;
        }
      },
    },
  },
};

export default config;
