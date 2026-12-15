// src/config/env.ts
// Preview vs production switch. Default is preview (safe): noindex on, robots.txt
// disallows crawling, placeholders allowed. Set PUBLIC_PREVIEW=false only for the
// real launch build (see HANDOVER.md, "Going live").
export const IS_PREVIEW = import.meta.env.PUBLIC_PREVIEW !== 'false';
