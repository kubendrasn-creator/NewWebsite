// src/motion/scene-engine.ts
// Pure mathematical animation engine driving Scene A (hero loop) and Scene B (5 beats)
// All outputs are deterministic pure functions f(t) -> SVG string with zero side-effects.

import { expoOut, quartInOut, spring, anticipation } from './ease.ts';
import { TOKENS, snap, slantRect, slantRectPoints, morphPoints, pointsToString, type Point } from './primitives.ts';
import { siteContent } from '../content/site.ts';

export interface SceneState {
  svg: string;
  leadElement: string;
  leadAmplitude: number;
  secondaryAmplitudes: Record<string, number>;
  caption: string;
  captionKey: string;
  isHolding: boolean;
}

// ─── 1. SCENE A: HERO LOOP (8.00 s) ──────────────────────────────────────────
// Real "i" mark traced from src/assets/logo.png (26 nodes: 6 dot + 20 stem)
const TRACED_I_DOT =
  'M 367.0,177.0 C 363.5,173.3 361.7,176.2 366.0,169.0 C 370.3,161.8 384.6,139.6 392.6,133.9 C 400.6,128.2 408.6,130.8 414.0,135.0 C 419.4,139.2 429.5,149.7 425.0,159.0 C 420.5,168.3 396.7,188.0 387.0,191.0 C 377.3,194.0 370.5,180.7 367.0,177.0 Z';
const TRACED_I_STEM =
  'M 243.0,333.0 C 243.0,333.0 162.3,398.2 144.0,411.0 C 125.7,423.8 133.0,410.0 133.0,410.0 C 133.0,410.0 171.7,368.2 192.0,351.0 C 212.3,333.8 239.8,316.5 255.0,307.0 C 270.2,297.5 268.7,295.5 283.0,294.0 C 297.3,292.5 341.0,298.0 341.0,298.0 C 341.0,298.0 186.7,475.0 153.0,516.0 C 119.3,557.0 139.0,544.0 139.0,544.0 C 139.0,544.0 140.0,562.3 158.0,557.0 C 176.0,551.7 210.3,537.3 247.0,512.0 C 283.7,486.7 378.0,405.0 378.0,405.0 L 382.0,413.0 C 382.0,413.0 319.7,473.0 292.5,496.0 C 265.3,519.0 244.6,537.6 219.0,551.0 C 193.4,564.4 154.2,572.4 138.7,576.1 C 123.2,579.8 130.1,579.9 126.0,573.0 C 121.9,566.1 113.4,548.7 114.0,535.0 C 114.6,521.3 121.2,508.8 129.7,490.6 C 138.2,472.4 146.1,452.3 165.0,426.0 C 183.9,399.7 243.0,333.0 243.0,333.0 Z';

export function renderSceneA(timeSec: number): SceneState {
  // Wrap time in 8.0s periodic domain
  const t = ((timeSec % 8.0) + 8.0) % 8.0;

  let leadAmp = 0;
  let secAmp = 0;
  let isHolding = false;

  // Keyframes:
  // 0.0s - 2.8s: Assembly
  // 2.8s - 5.2s: Hold (2.4s hold >= 600ms)
  // 5.2s - 8.0s: Disassembly
  let p = 0;
  if (t < 2.8) {
    p = expoOut(t / 2.8);
    leadAmp = p;
    secAmp = p * 0.5;
  } else if (t < 5.2) {
    p = 1;
    leadAmp = 1;
    secAmp = 0.5;
    isHolding = true;
  } else {
    p = 1 - quartInOut((t - 5.2) / 2.8);
    leadAmp = p;
    secAmp = p * 0.5;
  }

  // Three slanted (8 deg) ice & light-tint bands bleeding off the 4/5 panel edge
  const b1Offset = -48 * (1 - p);
  const b2Offset = 56 * (1 - p);
  const b3Offset = -32 * (1 - p);

  // Mark assembly offsets
  const stemDx = -28 * (1 - p);
  const stemDy = 24 * (1 - p);
  const dotDx = 24 * (1 - p);
  const dotDy = -36 * (1 - p);
  const markOpacity = (0.45 + 0.55 * p).toFixed(3);

  const svg = `<svg viewBox="0 0 400 500" width="400" height="500" xmlns="http://www.w3.org/2000/svg" style="background:#eef7fd;">
  <rect x="0" y="0" width="400" height="500" fill="#eef7fd"/>
  <g transform="rotate(-8 200 250)">
    <rect x="${(-80 + b1Offset).toFixed(1)}" y="68" width="560" height="84" fill="#e1f1fb"/>
    <rect x="${(-80 + b2Offset).toFixed(1)}" y="188" width="560" height="108" fill="#d4e8f7"/>
    <rect x="${(-80 + b3Offset).toFixed(1)}" y="332" width="560" height="72" fill="#e1f1fb"/>
  </g>
  <g transform="translate(200, 250) scale(0.725) translate(-270, -354)">
    <path d="${TRACED_I_STEM}" fill="#003074" opacity="${markOpacity}" transform="translate(${stemDx.toFixed(1)}, ${stemDy.toFixed(1)})"/>
    <path d="${TRACED_I_DOT}" fill="#0088cc" opacity="${markOpacity}" transform="translate(${dotDx.toFixed(1)}, ${dotDy.toFixed(1)})"/>
  </g>
</svg>`;

  return {
    svg,
    leadElement: 'traced-logo-i-mark',
    leadAmplitude: leadAmp,
    secondaryAmplitudes: { 'slanted-bands': secAmp, 'dot': secAmp },
    caption: siteContent.hero.subhead,
    captionKey: 'siteContent.hero.subhead',
    isHolding,
  };
}

// ─── 2. SCENE B: 4 BEATS (Apt, Product Engineering, Delivery, Testing) ───────

export function renderModernizationFrame(progress: number): string {
  const p = Math.max(0, Math.min(1, progress));
  const isModern = p >= 0.5;

  const svgContent = isModern
    ? `
  <!-- Modern: Clean aligned slanted (-8deg) blocks in brand colors with one #0088cc accent -->
  <polygon points="${slantRect(56, 48, 128, 92)}" fill="${TOKENS.navy}" stroke="${TOKENS.navy}" stroke-width="2"/>
  <polygon points="${slantRect(198, 48, 146, 92)}" fill="${TOKENS.blueInk}" stroke="${TOKENS.navy}" stroke-width="2"/>
  <polygon points="${slantRect(56, 154, 88, 98)}" fill="${TOKENS.white}" stroke="${TOKENS.navy}" stroke-width="2"/>
  <polygon points="${slantRect(158, 154, 102, 98)}" fill="${TOKENS.blue}" stroke="${TOKENS.navy}" stroke-width="2"/>
  <polygon points="${slantRect(274, 154, 70, 98)}" fill="${TOKENS.navy}" stroke="${TOKENS.navy}" stroke-width="2"/>
`
    : `
  <!-- Legacy: 7 fragmented, mismatched blocks in muted navy/gray-blue tints with broken outlines and offset joints -->
  <rect x="54" y="46" width="96" height="68" rx="2" transform="rotate(-3 102 80)" fill="#b8cce0" stroke="#3b5274" stroke-width="2" stroke-dasharray="8 5"/>
  <rect x="164" y="58" width="84" height="54" rx="2" transform="rotate(2 206 85)" fill="#8aa3c4" stroke="#3b5274" stroke-width="2" stroke-dasharray="6 4"/>
  <rect x="262" y="42" width="82" height="78" rx="2" transform="rotate(-2 303 81)" fill="#d4e2f0" stroke="#3b5274" stroke-width="2" stroke-dasharray="7 5"/>
  <rect x="66" y="132" width="112" height="62" rx="2" transform="rotate(2.5 122 163)" fill="#6f88aa" stroke="#3b5274" stroke-width="2" stroke-dasharray="8 5"/>
  <rect x="192" y="128" width="66" height="82" rx="2" transform="rotate(-3.5 225 169)" fill="#a6b9d1" stroke="#3b5274" stroke-width="2" stroke-dasharray="6 5"/>
  <rect x="272" y="140" width="76" height="58" rx="2" transform="rotate(3 310 169)" fill="#8aa3c4" stroke="#3b5274" stroke-width="2" stroke-dasharray="7 4"/>
  <rect x="108" y="206" width="176" height="46" rx="2" transform="rotate(-1.5 196 229)" fill="#d4e2f0" stroke="#3b5274" stroke-width="2" stroke-dasharray="8 5"/>
`;

  return `<svg viewBox="0 0 400 300" width="400" height="300" xmlns="http://www.w3.org/2000/svg" style="background:#eef7fd; font-family:'Plus Jakarta Sans', system-ui, sans-serif;">
  <rect x="0" y="0" width="400" height="300" fill="#eef7fd"/>
  ${svgContent}
</svg>`;
}

export function renderBeat(beatIdx: number, progress: number): SceneState {
  const p = Math.max(0, Math.min(1, progress));
  const beat = siteContent.motionBeats[beatIdx] || siteContent.motionBeats[0];

  let leadAmp = 0;
  let secAmp = 0;
  let isHolding = false;
  let svgContent = '';

  if (p >= 0.45 && p <= 0.85) {
    isHolding = true;
  }

  switch (beatIdx) {
    case 0: {
      // Beat 1: Apt (Mismatched slanted pieces interlock into a unified 70%-panel form)
      const tE = p < 0.45 ? expoOut(p / 0.45) : (p <= 0.85 ? 1 : 1 - quartInOut((p - 0.85) / 0.15));
      leadAmp = tE;
      secAmp = tE * 0.5;

      const p1x = 46 + (74 - 46) * tE;
      const p2x = 152 + (164 - 152) * tE;
      const p3x = 278 + (254 - 278) * tE;

      svgContent = `
  <polygon points="${slantRect(p1x, 54, 76, 192)}" fill="${TOKENS.white}" stroke="${TOKENS.navy}" stroke-width="2"/>
  <polygon points="${slantRect(p2x, 54, 76, 192)}" fill="${TOKENS.blueInk}" stroke="${TOKENS.navy}" stroke-width="2"/>
  <polygon points="${slantRect(p3x, 54, 76, 192)}" fill="${TOKENS.navy}" stroke="${TOKENS.navy}" stroke-width="2"/>
`;
      break;
    }

    case 1: {
      // Beat 2: Product Engineering (Spark grows into a generous 70%-panel engineered block)
      const tE = p < 0.45 ? spring(p / 0.45) : (p <= 0.85 ? 1 : 1 - expoOut((p - 0.85) / 0.15));
      leadAmp = Math.min(1, tE);
      secAmp = leadAmp * 0.5;

      const blockW = 64 + (236 - 64) * leadAmp;
      const blockH = 56 + (196 - 56) * leadAmp;
      const bx = 200 - blockW / 2;
      const by = 150 - blockH / 2;

      svgContent = `
  <polygon points="${slantRect(bx, by, blockW, blockH)}" fill="${TOKENS.blueInk}" stroke="${TOKENS.navy}" stroke-width="2"/>
  <polygon points="${slantRect(bx + 32 * leadAmp, by + 32 * leadAmp, blockW * 0.58, blockH * 0.58)}" fill="${TOKENS.navy}" stroke="${TOKENS.navy}" stroke-width="2"/>
  <circle cx="200" cy="150" r="${(18 + 10 * (1 - leadAmp)).toFixed(1)}" fill="${TOKENS.blue}" stroke="${TOKENS.white}" stroke-width="2"/>
`;
      break;
    }

    case 2: {
      // Beat 3: Delivery (Smooth quadratic bezier route between "US" and "Bengaluru, India", >=14px labels)
      const tE = p < 0.6 ? expoOut(p / 0.6) : 1;
      leadAmp = tE;
      secAmp = 0.5;

      const inv = 1 - tE;
      const mx = inv * inv * 64 + 2 * inv * tE * 200 + tE * tE * 336;
      const my = inv * inv * 184 + 2 * inv * tE * 48 + tE * tE * 184;
      const totalLen = 320;
      const dashOffset = totalLen * (1 - tE);

      svgContent = `
  <path d="M 64,184 Q 200,48 336,184" fill="none" stroke="#d4e8f7" stroke-width="5" stroke-linecap="round"/>
  <path d="M 64,184 Q 200,48 336,184" fill="none" stroke="${TOKENS.blueInk}" stroke-width="3" stroke-linecap="round" stroke-dasharray="${totalLen}" stroke-dashoffset="${dashOffset.toFixed(1)}"/>
  <circle cx="64" cy="184" r="18" fill="${TOKENS.navy}" stroke="${TOKENS.navy}" stroke-width="2"/>
  <text x="64" y="226" text-anchor="middle" font-size="14" font-weight="600" fill="${TOKENS.navy}">US</text>
  <circle cx="336" cy="184" r="18" fill="${tE >= 0.98 ? TOKENS.blue : TOKENS.white}" stroke="${TOKENS.navy}" stroke-width="2"/>
  <text x="320" y="226" text-anchor="middle" font-size="14" font-weight="600" fill="${TOKENS.navy}">Bengaluru, India</text>
  <circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="10" fill="${TOKENS.blue}" stroke="${TOKENS.navy}" stroke-width="2"/>
`;
      break;
    }

    case 3:
    default: {
      // Beat 4: Testing (Two parallel lanes "Manual" and "Automated" at >=14px merging into pass badge)
      const tE = p < 0.5 ? expoOut(p / 0.5) : (p <= 0.85 ? 1 : 1 - quartInOut((p - 0.85) / 0.15));
      leadAmp = tE;
      secAmp = tE * 0.5;

      const mergeP = Math.max(0, Math.min(1, (p - 0.25) / 0.35));

      svgContent = `
  <rect x="44" y="76" width="212" height="48" rx="8" fill="${TOKENS.white}" stroke="${TOKENS.navy}" stroke-width="2"/>
  <text x="64" y="105" text-anchor="start" font-size="14" font-weight="600" fill="${TOKENS.navy}">Manual</text>
  <path d="M 196,100 L 204,108 L 222,90" fill="none" stroke="${TOKENS.blueInk}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity="${Math.min(1, tE * 2)}"/>

  <rect x="44" y="176" width="212" height="48" rx="8" fill="${TOKENS.white}" stroke="${TOKENS.navy}" stroke-width="2"/>
  <text x="64" y="205" text-anchor="start" font-size="14" font-weight="600" fill="${TOKENS.navy}">Automated</text>
  <path d="M 196,200 L 204,208 L 222,190" fill="none" stroke="${TOKENS.blueInk}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity="${Math.min(1, tE * 2)}"/>

  <path d="M 256,100 C 284,100 292,150 320,150" fill="none" stroke="${TOKENS.navy}" stroke-width="2.5" opacity="${mergeP}"/>
  <path d="M 256,200 C 284,200 292,150 320,150" fill="none" stroke="${TOKENS.navy}" stroke-width="2.5" opacity="${mergeP}"/>
  <circle cx="332" cy="150" r="24" fill="${TOKENS.blueInk}" stroke="${TOKENS.navy}" stroke-width="2" opacity="${Math.max(0.35, mergeP)}"/>
  <path d="M 322,150 L 329,157 L 343,143" fill="none" stroke="${TOKENS.white}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity="${Math.max(0.35, mergeP)}"/>
`;
      break;
    }
  }

  const svg = `<svg viewBox="0 0 400 300" width="400" height="300" xmlns="http://www.w3.org/2000/svg" style="background:#eef7fd; font-family:'Plus Jakarta Sans', system-ui, sans-serif;">
  <rect x="0" y="0" width="400" height="300" fill="#eef7fd"/>
  ${svgContent}
</svg>`;

  return {
    svg,
    leadElement: `beat-${beatIdx + 1}-lead`,
    leadAmplitude: leadAmp,
    secondaryAmplitudes: { secondary: secAmp },
    caption: beat.caption,
    captionKey: beat.keyPath,
    isHolding,
  };
}

// ─── 3. STANDALONE BRAND FILM FRAME GENERATOR (1920x1080, 24.0 s) ───────────
export function renderBrandFilmFrame(timeSec: number): string {
  const t = Math.max(0, Math.min(24.0, timeSec));

  // Sequence:
  // 0.0s - 1.8s: Brand Logo Intro (1.8s)
  // 1.8s - 5.8s: Beat 1 Apt (4.0s)
  // 5.8s - 9.8s: Beat 2 Product Engineering (4.0s)
  // 9.8s - 13.8s: Beat 3 Modernization (4.0s)
  // 13.8s - 17.8s: Beat 4 Delivery (4.0s)
  // 17.8s - 21.8s: Beat 5 Testing (4.0s)
  // 21.8s - 24.0s: Brand Logo Outro (2.2s)

  let stageSvg = '';
  let captionText = '';

  if (t < 1.8) {
    // Intro Logo
    return `<svg viewBox="0 0 1920 1080" width="1920" height="1080" xmlns="http://www.w3.org/2000/svg" style="background:#ffffff; font-family:'Plus Jakarta Sans', system-ui, sans-serif;">
  <rect x="0" y="0" width="1920" height="1080" fill="#ffffff"/>
  <g transform="translate(860, 490) scale(2.0)">
    <polygon points="${slantRect(0, 0, 36, 64)}" fill="${TOKENS.blueInk}"/>
    <circle cx="26" cy="-16" r="9" fill="${TOKENS.blue}"/>
    <text x="56" y="46" font-size="44" font-weight="900" fill="${TOKENS.navy}" letter-spacing="-1">Apt Infosoft</text>
  </g>
</svg>`;
  } else if (t >= 21.8) {
    // Outro Logo
    return `<svg viewBox="0 0 1920 1080" width="1920" height="1080" xmlns="http://www.w3.org/2000/svg" style="background:#ffffff; font-family:'Plus Jakarta Sans', system-ui, sans-serif;">
  <rect x="0" y="0" width="1920" height="1080" fill="#ffffff"/>
  <g transform="translate(860, 490) scale(2.0)">
    <polygon points="${slantRect(0, 0, 36, 64)}" fill="${TOKENS.blueInk}"/>
    <circle cx="26" cy="-16" r="9" fill="${TOKENS.blue}"/>
    <text x="56" y="46" font-size="44" font-weight="900" fill="${TOKENS.navy}" letter-spacing="-1">Apt Infosoft</text>
  </g>
</svg>`;
  }

  // Active Beat calculation (4 beats over 20.0s = 5.0s each)
  const beatTime = t - 1.8;
  const beatIdx = Math.min(3, Math.floor(beatTime / 5.0));
  const beatProgress = (beatTime % 5.0) / 5.0;

  const state = renderBeat(beatIdx, beatProgress);
  stageSvg = state.svg;
  captionText = state.caption;

  // Split caption into words for kinetic CSS-mask styling
  const words = captionText.split(' ');

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body {
      margin: 0;
      width: 1920px;
      height: 1080px;
      background: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
      box-sizing: border-box;
      padding: 120px;
    }
    .film-container {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 96px;
    }
    .stage-wrapper {
      width: 800px;
      height: 600px;
      flex-shrink: 0;
      border: 1px solid #d4e8f7;
      border-radius: 32px;
      overflow: hidden;
      box-shadow: 0 16px 48px rgba(0, 48, 116, 0.08);
      background: #ffffff;
    }
    .stage-wrapper svg {
      width: 100%;
      height: 100%;
    }
    .caption-wrapper {
      flex: 1;
      max-width: 760px;
    }
    .beat-num {
      font-size: 18px;
      font-weight: 800;
      color: #0070a8;
      text-transform: uppercase;
      letter-spacing: 0.15em;
      margin-bottom: 24px;
    }
    .caption-text {
      font-size: 44px;
      font-weight: 800;
      line-height: 1.25;
      color: #003074;
      letter-spacing: -0.02em;
    }
  </style>
</head>
<body>
  <div class="film-container">
    <div class="stage-wrapper">
      ${stageSvg}
    </div>
    <div class="caption-wrapper">
      <div class="beat-num">0${beatIdx + 1} / APT INFOSOFT CORE</div>
      <div class="caption-text">
        ${captionText}
      </div>
    </div>
  </div>
</body>
</html>`;
}
