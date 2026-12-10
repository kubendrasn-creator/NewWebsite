// src/config/env.ts
// Preview vs production switch. Default is preview (safe): banner on, noindex on,
// placeholders allowed. Set PUBLIC_PREVIEW=false only for the real launch build.
export const IS_PREVIEW = import.meta.env.PUBLIC_PREVIEW !== 'false';
