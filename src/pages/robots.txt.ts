// Generated so the sitemap URL always matches the configured site/base.
// Preview builds disallow crawling entirely (pages also carry noindex).
import type { APIRoute } from 'astro';
import { IS_PREVIEW } from '../config/env';

export const GET: APIRoute = ({ site }) => {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const sitemap = new URL(`${base}/sitemap-index.xml`, site).toString();
  const body = IS_PREVIEW
    ? `User-agent: *\nDisallow: /\n`
    : `User-agent: *\nAllow: /\n\nSitemap: ${sitemap}\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
