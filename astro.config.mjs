process.env.ASTRO_TELEMETRY_DISABLED = '1';
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import preact from '@astrojs/preact';
import { findPlaceholders } from './scripts/placeholders.mjs';

// Deployment target is environment-driven so the preview (GitHub Pages) and the
// future production domain (aptinfosoft.com) share one config.
//   SITE_URL   – origin, e.g. https://aptinfosoft.com
//   BASE_PATH  – sub-path, e.g. /NewWebsite (use "/" at the domain root)
//   PUBLIC_PREVIEW – "true" (default) = preview banner + noindex + placeholders allowed
//                    "false" = production: no banner, indexable, build fails on placeholders
const SITE_URL = process.env.SITE_URL || 'https://kubendrasn-creator.github.io';
const BASE_PATH = process.env.BASE_PATH || '/NewWebsite';

/** Launch gate: a production build (PUBLIC_PREVIEW=false) fails while owner placeholders remain. */
const placeholderGate = {
  name: 'apt-placeholder-gate',
  hooks: {
    'astro:build:start': () => {
      if (process.env.PUBLIC_PREVIEW !== 'false') return;
      const found = findPlaceholders();
      if (found.length) {
        throw new Error(
          `Production build blocked: ${found.length} "[NEEDS INPUT]" placeholder(s) remain in src/content. ` +
            'Run `pnpm placeholders` for the list, or build with PUBLIC_PREVIEW unset for a preview.',
        );
      }
    },
  },
};

/** Dev-only tools: injected only for `astro dev`, never shipped. */
const devOnlyRoutes = {
  name: 'apt-dev-only-routes',
  hooks: {
    'astro:config:setup': ({ command, injectRoute }) => {
      if (command === 'dev') {
        injectRoute({ pattern: '/motion-lab', entrypoint: './src/dev/motion-lab.astro' });
      }
    },
  },
};

// https://astro.build/config
export default defineConfig({
  site: SITE_URL,
  base: BASE_PATH,
  trailingSlash: 'always',
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'hover',
  },
  // Legacy aptinfosoft.com URLs. On GitHub Pages these are meta-refresh pages;
  // revisit as real 301s if the production host supports them (plan §6).
  redirects: {
    '/product-engineering-services.html': '/services/product-engineering/',
    '/custom-application-development.html': '/services/application-development/',
    '/saas.html': '/services/saas/',
    '/cloud-based-deployment.html': '/services/saas/',
    '/application-modernization.html': '/services/application-modernization/',
    '/testing-services.html': '/services/testing/',
    '/software-testing.html': '/services/testing/',
    '/business-analytics.html': '/services/business-analytics/',
    '/about-us.html': '/about/',
    '/software-engineer.html': '/careers/',
    '/contact-us.php': '/contact/',
    '/contact-us.html': '/contact/',
    '/Flexibility.html': '/why-apt/',
    '/Reliability-and-Scalability.html': '/why-apt/',
    '/Efficiency.html': '/why-apt/',
  },
  integrations: [preact(), sitemap(), devOnlyRoutes, placeholderGate],
  vite: {
    plugins: [tailwindcss()],
  },
});
