window.__ModuleLoader__.load({
  id: '@local/overdrive-skin',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    /* ---------------------------------------------------------------------
     * Tactical HUD skin — a Division-style reskin.
     *
     * One warm signal orange over cold charcoal, hairline white dividers,
     * square geometry, and fast "digital" motion: wipe-in panels, glitch
     * entrances, a scanning readout. Palette lives in theme tokens (light =
     * html body, dark = the data-ds-dark-theme attribute the boot script
     * toggles on body); motion rides the shipped --ds-* curve tokens plus
     * slot-anchored keyframes.
     * ------------------------------------------------------------------- */
    // Seeded, static turbulence: uneven strata spacing and local curls.
    // A shared warp plus an explicit minimum gap prevents line crossings.
    let terrainSeed = 78231;
    const terrainRandom = () => {
      terrainSeed = (Math.imul(1664525, terrainSeed) + 1013904223) >>> 0;
      return terrainSeed / 4294967296;
    };
    const knots = Array.from({ length: 7 }, () => ({
      x: terrainRandom() * 1440,
      y: terrainRandom() * 1100 - 100,
      radius: 110 + terrainRandom() * 180,
      strength: (terrainRandom() - 0.5) * 150,
      phase: terrainRandom() * Math.PI * 2,
    }));
    const contourPaths = [];
    const previous = [];
    let baseline = -240;
    for (let layer = 0; layer < 48; layer += 1) {
      baseline += 22 + terrainRandom() * 25;
      const points = [];
      for (let x = 0, sample = 0; x <= 1440; x += 12, sample += 1) {
        const hill = 95 * Math.exp(-Math.pow((x - 380) / 310, 2));
        const valley = -72 * Math.exp(-Math.pow((x - 1090) / 360, 2));
        let warp = 22 * Math.sin(x * 0.004 + baseline * 0.008)
          + 10 * Math.sin(x * 0.013 + baseline * 0.017);
        for (const knot of knots) {
          const dx = (x - knot.x) / knot.radius;
          const dy = (baseline - knot.y) / knot.radius;
          warp += knot.strength * Math.exp(-(dx * dx + dy * dy))
            * Math.sin(dx * 2.8 + dy * 1.4 + knot.phase);
        }
        const candidate = baseline + hill + valley + warp;
        const y = layer === 0 ? candidate : Math.max(candidate, previous[sample] + 9);
        previous[sample] = y;
        points.push((x === 0 ? 'M' : 'L') + x + ',' + y.toFixed(2));
      }
      contourPaths.push('<path d="' + points.join(' ') + '" stroke-width="' + (layer % 6 === 0 ? '1' : '0.65') + '"/>');
    }
    const contourSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="900" viewBox="0 0 1440 900"><g fill="none" stroke="#b3bdc6" stroke-linejoin="round">' + contourPaths.join('') + '</g></svg>';
    const contourUrl = 'url("data:image/svg+xml,' + encodeURIComponent(contourSvg) + '")';
    const CSS = `
/* ============ 1. Geometry + motion primitives ============ */
/* Near-square corners, short snappy durations: hardware UI, not app UI. */
html:root {
  --dsw-radius-xs: 0px !important;
  --dsw-radius-sm: 1px !important;
  --dsw-radius-md: 2px !important;
  --dsw-radius-lg: 3px !important;
  --dsw-radius-xl: 4px !important;
  --dsw-radius-panel: 6px !important;
  --ds-ease-in-out: cubic-bezier(0.33, 1, 0.68, 1) !important;
  --ds-transition-duration: 0.14s !important;
  --ds-transition-duration-fast: 0.08s !important;
  --ds-transition-duration-slow: 0.26s !important;
  --shd-ease-out: cubic-bezier(0.22, 1, 0.36, 1);
}

/* ============ 2. Palette — light (daylight tactical) ============ */
html body {
  --dsw-alias-bg-base: #eef0f2 !important;
  --dsw-alias-bg-layer-1: #ffffff !important;
  --dsw-alias-bg-layer-2: #f5f6f7 !important;
  --dsw-alias-bg-layer-3: #e6e9ec !important;
  --dsw-alias-bg-overlay: #ffffff !important;
  --dsw-alias-bg-module-platform: #e9ecef !important;
  --dsw-alias-bg-multi-select: #e3e7ea !important;
  --dsw-alias-bg-skeleton: rgba(15, 19, 22, 0.08) !important;
  --dsw-alias-bg-mask-1: rgba(12, 15, 18, 0.46) !important;
  --dsw-alias-bg-mask-2: rgba(12, 15, 18, 0.2) !important;
  --dsw-alias-bg-mask-3: rgba(12, 15, 18, 0.38) !important;

  --dsw-alias-border-l1: rgba(15, 19, 22, 0.1) !important;
  --dsw-alias-border-l2: rgba(15, 19, 22, 0.16) !important;
  --dsw-alias-border-l3: rgba(15, 19, 22, 0.22) !important;
  --dsw-alias-border-l4: rgba(15, 19, 22, 0.28) !important;
  --dsw-alias-border-selected: rgba(194, 74, 0, 0.62) !important;
  --dsw-alias-border-inverted: rgba(255, 255, 255, 0.08) !important;
  --dsw-alias-border-inverted2: rgba(255, 255, 255, 0.12) !important;

  --dsw-alias-brand-primary: #c24a00 !important;
  --dsw-alias-brand-primary-invert: #c24a00 !important;
  --dsw-alias-brand-text: #c24a00 !important;
  --dsw-alias-link: #a94300 !important;

  --dsw-alias-label-primary: #0f1316 !important;
  --dsw-alias-label-primary-bluish: #0f1316 !important;
  --dsw-alias-label-primary-foreground: #ffffff !important;
  --dsw-alias-label-primary-inverted: #ffffff !important;
  --dsw-alias-label-primary-dimmed: #232a30 !important;
  --dsw-alias-label-secondary: #434b52 !important;
  --dsw-alias-label-tertiary: #5c646b !important;
  --dsw-alias-label-caption: #6b7379 !important;
  --dsw-alias-label-dimmed: #c3c9ce !important;
  --dsw-alias-label-on-color: #ffffff !important;
  --dsw-alias-label-shimmer: rgba(255, 255, 255, 0.5) !important;

  --dsw-alias-interactive-bg-hover: rgba(15, 19, 22, 0.06) !important;
  --dsw-alias-interactive-bg-active: rgba(15, 19, 22, 0.12) !important;
  --dsw-alias-interactive-bg-hover-solid: #dfe3e6 !important;
  --dsw-alias-interactive-bg-hover-accent: rgba(194, 74, 0, 0.2) !important;
  --dsw-alias-interactive-bg-hover-danger: rgba(192, 48, 31, 0.14) !important;

  --dsw-alias-button-primary-fill: #c24a00 !important;
  --dsw-alias-button-primary-hover: #a53f00 !important;
  --dsw-alias-button-primary-dimmed: #c9cfd4 !important;
  --dsw-alias-button-elevated-fill: #e9ecf0 !important;
  --dsw-alias-button-floating-fill: #ffffff !important;
  --dsw-alias-button-floating-hover: #f2f4f6 !important;
  --dsw-alias-button-ghost-active-fill: #e3e7ea !important;
  --dsw-alias-button-ghost-active-border: #a9b1b7 !important;
  --dsw-alias-button-ghost-active-hover: #d8dde1 !important;
  --dsw-alias-button-tool-bar-fill: rgba(240, 242, 244, 0.72) !important;
  --dsw-alias-button-tool-bar-fill-invisible: rgba(240, 242, 244, 0.4) !important;
  --dsw-alias-button-tool-bar-hover: rgba(224, 228, 232, 0.9) !important;

  --dsw-alias-state-success-primary: #12854d !important;
  --dsw-alias-state-success-secondary: #17995a !important;
  --dsw-alias-state-success-tertiary: #d8efe2 !important;
  --dsw-alias-state-warn-primary: #a65b00 !important;
  --dsw-alias-state-warn-secondary: #c77410 !important;
  --dsw-alias-state-warn-tertiary: #f6e6cf !important;
  --dsw-alias-state-warn-label: #844700 !important;
  --dsw-alias-state-error-primary: #c0301f !important;
  --dsw-alias-state-error-secondary: #d5452f !important;
  --dsw-alias-state-idle-primary: #98a0a6 !important;
  --dsw-alias-state-done-primary: #6b45b8 !important;
  --dsw-alias-state-business-primary: #a94300 !important;
  --dsw-alias-state-business-tertiary: #f3dccf !important;

  --dsw-alias-card-fill: #ffffff !important;
  --dsw-alias-card-fill-hover: #f5f6f7 !important;
  --dsw-alias-card-tile-fill: rgba(15, 19, 22, 0.04) !important;

  --dsw-alias-hovercard-bg: #ffffff !important;
  --dsw-alias-hovercard-label-primary: #0f1316 !important;
  --dsw-alias-hovercard-label-secondary: #434b52 !important;
  --dsw-alias-hovercard-label-tertiary: #5c646b !important;

  --dsw-alias-markdown-code-block: #f3f5f6 !important;
  --dsw-alias-markdown-code-block-banner: #e9ecef !important;
  --dsw-alias-markdown-inline-code: #eaedef !important;
  --dsw-alias-markdown-citation: #e9ecef !important;
  --dsw-alias-markdown-tag: #e9ecef !important;
  --dsw-alias-markdown-placeholder: #e3e7ea !important;

  --dsw-alias-scrollbar-bg-l1: #c2c8cd !important;
  --dsw-alias-scrollbar-bg-l2: #a9b1b7 !important;
  --dsw-alias-scrollbar-hover-l1: #b3bac0 !important;
  --dsw-alias-scrollbar-hover-l2: #97a0a7 !important;

  --dsw-alias-switch-thumb: #ffffff !important;
  --dsw-focus-ring-color: var(--dsw-alias-brand-primary) !important;
  --dsw-alias-toast-bg: #14181c !important;
  --dsw-alias-toast-label: #ffffff !important;
  --dsw-alias-toast-action: #ff9a4d !important;
  --dsw-alias-tooltip-bg: #14181c !important;
  --dsw-alias-tooltip-label: #ffffff !important;
  --dsw-alias-trajectory-accent: #c24a00 !important;

  --dsw-specific-sidebar-fill: #e3e6e9 !important;
  --dsw-specific-sidebar-nav-item-active: rgba(15, 19, 22, 0.08) !important;
  --dsw-specific-sidebar-nav-item-active-accent: rgba(194, 74, 0, 0.5) !important;
  --dsw-specific-input-major: #ffffff !important;
  --dsw-specific-login-input: #ffffff !important;
  --dsw-specific-selector: #f0f2f4 !important;
  --dsw-specific-bubble: #f2f4f6 !important;
  --dsw-specific-bubble-highlight: #e5e9ec !important;
  --dsw-specific-menu: rgba(255, 255, 255, 0.95) !important;
  --dsw-menu-surface-fill: rgba(255, 255, 255, 0.95) !important;
  --dsw-specific-tip: #e9ecef !important;
  --dsw-specific-guide-hero: #dfe3e6 !important;
}

/* ============ 3. Palette — dark (night operation) ============ */
html body[data-ds-dark-theme] {
  --dsw-alias-bg-base: #0e1013 !important;
  --dsw-alias-bg-layer-1: #15181c !important;
  --dsw-alias-bg-layer-2: #1b1f24 !important;
  --dsw-alias-bg-layer-3: #23282e !important;
  --dsw-alias-bg-overlay: #191d22 !important;
  --dsw-alias-bg-module-platform: #1b1f24 !important;
  --dsw-alias-bg-multi-select: #23282e !important;
  --dsw-alias-bg-skeleton: rgba(255, 255, 255, 0.07) !important;
  --dsw-alias-bg-mask-1: rgba(4, 5, 7, 0.66) !important;
  --dsw-alias-bg-mask-2: rgba(4, 5, 7, 0.34) !important;
  --dsw-alias-bg-mask-3: rgba(4, 5, 7, 0.58) !important;

  --dsw-alias-border-l1: rgba(255, 255, 255, 0.07) !important;
  --dsw-alias-border-l2: rgba(255, 255, 255, 0.12) !important;
  --dsw-alias-border-l2-darkmode-thin: rgba(255, 255, 255, 0.08) !important;
  --dsw-alias-border-l3: rgba(255, 255, 255, 0.18) !important;
  --dsw-alias-border-l4: rgba(255, 255, 255, 0.26) !important;
  --dsw-alias-border-selected: rgba(255, 122, 28, 0.6) !important;
  --dsw-alias-border-inverted: rgba(255, 255, 255, 0.06) !important;
  --dsw-alias-border-inverted2: rgba(255, 255, 255, 0.1) !important;

  --dsw-alias-brand-primary: #ff7a1c !important;
  --dsw-alias-brand-primary-invert: #0b0d0f !important;
  --dsw-alias-brand-text: #ffb07a !important;
  --dsw-alias-link: #ff9a4d !important;

  --dsw-alias-label-primary: #edf1f4 !important;
  --dsw-alias-label-primary-bluish: #e8edf1 !important;
  --dsw-alias-label-primary-foreground: #0b0d0f !important;
  --dsw-alias-label-primary-inverted: #23282e !important;
  --dsw-alias-label-primary-dimmed: #c9d1d7 !important;
  --dsw-alias-label-secondary: #a6afb6 !important;
  --dsw-alias-label-tertiary: #868f96 !important;
  --dsw-alias-label-caption: #818a91 !important;
  --dsw-alias-label-dimmed: #3a4148 !important;
  --dsw-alias-label-on-color: #ffffff !important;
  --dsw-alias-label-shimmer: rgba(255, 255, 255, 0.5) !important;

  --dsw-alias-interactive-bg-hover: rgba(255, 255, 255, 0.06) !important;
  --dsw-alias-interactive-bg-active: rgba(255, 255, 255, 0.12) !important;
  --dsw-alias-interactive-bg-hover-solid: #23282e !important;
  --dsw-alias-interactive-bg-hover-accent: rgba(255, 122, 28, 0.2) !important;
  --dsw-alias-interactive-bg-hover-danger: rgba(229, 72, 61, 0.16) !important;

  --dsw-alias-button-primary-fill: #ff7a1c !important;
  --dsw-alias-button-primary-hover: #ff9552 !important;
  --dsw-alias-button-primary-dimmed: #2a2f35 !important;
  --dsw-alias-button-elevated-fill: #24292f !important;
  --dsw-alias-button-floating-fill: #191d22 !important;
  --dsw-alias-button-floating-hover: #22272d !important;
  --dsw-alias-button-ghost-active-fill: #23282e !important;
  --dsw-alias-button-ghost-active-border: rgba(255, 255, 255, 0.22) !important;
  --dsw-alias-button-ghost-active-hover: #2a3037 !important;
  --dsw-alias-button-tool-bar-fill: rgba(14, 16, 19, 0.52) !important;
  --dsw-alias-button-tool-bar-fill-invisible: rgba(14, 16, 19, 0.3) !important;
  --dsw-alias-button-tool-bar-hover: rgba(27, 31, 36, 0.78) !important;

  --dsw-alias-state-success-primary: #74d68f !important;
  --dsw-alias-state-success-secondary: #8ce4a5 !important;
  --dsw-alias-state-success-tertiary: #1b3324 !important;
  --dsw-alias-state-warn-primary: #ffb347 !important;
  --dsw-alias-state-warn-secondary: #ffc978 !important;
  --dsw-alias-state-warn-tertiary: #3a2a10 !important;
  --dsw-alias-state-warn-label: #ffc06a !important;
  --dsw-alias-state-error-primary: #e5483d !important;
  --dsw-alias-state-error-secondary: #ff6a5c !important;
  --dsw-alias-state-idle-primary: #4a5258 !important;
  --dsw-alias-state-done-primary: #b49bff !important;
  --dsw-alias-state-business-primary: #ff9a4d !important;
  --dsw-alias-state-business-tertiary: #33240f !important;

  --dsw-alias-card-fill: #15181c !important;
  --dsw-alias-card-fill-hover: #1b1f24 !important;
  --dsw-alias-card-tile-fill: rgba(255, 255, 255, 0.05) !important;

  --dsw-alias-hovercard-bg: #1b1f24 !important;
  --dsw-alias-hovercard-label-primary: #edf1f4 !important;
  --dsw-alias-hovercard-label-secondary: #a6afb6 !important;
  --dsw-alias-hovercard-label-tertiary: #868f96 !important;

  --dsw-alias-markdown-code-block: #0b0d10 !important;
  --dsw-alias-markdown-code-block-banner: #15181c !important;
  --dsw-alias-markdown-inline-code: #1e2328 !important;
  --dsw-alias-markdown-citation: #1b1f24 !important;
  --dsw-alias-markdown-tag: #1b1f24 !important;
  --dsw-alias-markdown-placeholder: #1b1f24 !important;

  --dsw-alias-scrollbar-bg-l1: #2a3037 !important;
  --dsw-alias-scrollbar-bg-l2: #363d45 !important;
  --dsw-alias-scrollbar-hover-l1: #333a42 !important;
  --dsw-alias-scrollbar-hover-l2: #424a53 !important;

  --dsw-alias-switch-thumb: #a6afb6 !important;
  --dsw-focus-ring-color: var(--dsw-alias-brand-primary) !important;
  --dsw-alias-toast-bg: #1b1f24 !important;
  --dsw-alias-toast-label: #ffffff !important;
  --dsw-alias-toast-action: #ff9a4d !important;
  --dsw-alias-tooltip-bg: #1b1f24 !important;
  --dsw-alias-tooltip-label: #ffffff !important;
  --dsw-alias-trajectory-accent: #ff7a1c !important;

  --dsw-specific-sidebar-fill: #090b0d !important;
  --dsw-specific-sidebar-nav-item-active: rgba(255, 255, 255, 0.08) !important;
  --dsw-specific-sidebar-nav-item-active-accent: rgba(255, 122, 28, 0.55) !important;
  --dsw-specific-input-major: #15181c !important;
  --dsw-specific-login-input: #101215 !important;
  --dsw-specific-selector: #1b1f24 !important;
  --dsw-specific-bubble: #171b20 !important;
  --dsw-specific-bubble-highlight: #1f242a !important;
  --dsw-specific-menu: rgba(16, 19, 23, 0.94) !important;
  --dsw-menu-surface-fill: rgba(16, 19, 23, 0.94) !important;
  --dsw-alias-menu-group-header-fill: rgba(16, 19, 23, 0.98) !important;
  --dsw-specific-tip: #1b1f24 !important;
  --dsw-specific-guide-hero: #1b1f24 !important;
  --dsw-specific-sidebar-right-flash: #ff7a1c !important;
}

/* ============ 4. Surface treatment ============ */
/* A hard-edged orange wash marks selected text; the caret follows the brand. */
::selection {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 36%, transparent);
}
html body[data-ds-dark-theme] textarea,
html body[data-ds-dark-theme] [contenteditable="true"] {
  caret-color: var(--dsw-alias-brand-primary);
}

/* ---- 5. Hardware click response ---- */
/* The standalone 'scale' property composes with a host's own transform, so a
   centred or sliding button keeps its position while it depresses. */
button:not(:disabled):active,
[role="button"]:not([aria-disabled="true"]):active {
  scale: 0.985;
}

/* ---- 6. Slot-anchored entrance motion ---- */
@media (prefers-reduced-motion: no-preference) {
  /* Chat row geometry and entrance timing belong to the transcript viewport.
     Skin effects must not animate these measured scroll-anchor descendants. */
  /* Panels wipe in from the leading edge, like a HUD handing off a screen.
     The fill is 'backwards' on purpose: a persistent inset(0) clip would
     confine every popover and shadow that the page opens later. */
  [data-slot="settings.section"] > * {
    animation: shd-wipe-in 240ms var(--shd-ease-out) backwards;
  }
  /* The resident composer participates in viewport sizing; keep it stationary. */
  [data-slot="conversation.composer.bar"] > * { animation: none; }
  /* The blank-session emblem carries a warm instrument glow. */
  [data-slot="conversation.hero.brand.mark"] > * {
    filter: drop-shadow(0 0 10px color-mix(in srgb, var(--dsw-alias-brand-primary) 38%, transparent));
  }
}

@keyframes shd-glitch-in {
  0% {
    opacity: 0.25;
    transform: translate3d(-3px, 0, 0);
  }
  35% {
    opacity: 0.9;
    transform: translate3d(1px, 0, 0);
  }
  62% {
    opacity: 0.7;
    transform: translate3d(-1px, 0, 0);
  }
  100% {
    opacity: 1;
    transform: none;
  }
}
@keyframes shd-wipe-in {
  from {
    opacity: 0.55;
    clip-path: inset(0 100% 0 0);
  }
  to {
    opacity: 1;
    clip-path: inset(0 0 0 0);
  }
}
@keyframes shd-snap-in {
  from {
    opacity: 0;
    transform: translate3d(0, 10px, 0);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

/* ============ 7. HUD frame (shell.overlay) ============ */
/* Painted first inside the overlay layer (registered with order -100) so menus,
   toasts and drag feedback stay above it; pointer-events: none makes every
   pixel click-through. */
.shd-layer {
  position: fixed;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}
/* Tactical map grid, strongest in the corners and gone behind content. */
.shd-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(to right, rgba(255, 255, 255, 0.035) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255, 255, 255, 0.035) 1px, transparent 1px);
  background-size: 34px 34px;
  mask-image: radial-gradient(120% 90% at 50% 50%, transparent 42%, #000 100%);
  -webkit-mask-image: radial-gradient(120% 90% at 50% 50%, transparent 42%, #000 100%);
}
.shd-scan {
  position: absolute;
  inset: 0;
  background-image: repeating-linear-gradient(
    to bottom,
    rgba(255, 255, 255, 0.045) 0 1px,
    transparent 1px 3px
  );
  opacity: 0.5;
}
.shd-sweep {
  position: absolute;
  left: 0;
  right: 0;
  height: 24vh;
  background: linear-gradient(
    to bottom,
    transparent,
    color-mix(in srgb, var(--dsw-alias-brand-primary) 6%, transparent),
    transparent
  );
  animation: shd-sweep 9s linear infinite;
  will-change: transform;
}
/* Edge falloff from the top and sides only: the bottom band belongs to the
   composer, so nothing here touches it. */
.shd-vignette {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(to bottom, rgba(0, 0, 0, 0.26), transparent 13%),
    linear-gradient(
      to right,
      rgba(0, 0, 0, 0.16),
      transparent 11%,
      transparent 89%,
      rgba(0, 0, 0, 0.16)
    );
}
/* Sharp corner brackets with an inner tick: the standard HUD reticle frame. */
.shd-corner {
  position: absolute;
  width: 20px;
  height: 20px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 55%, transparent);
  opacity: 0.9;
}
.shd-corner::after {
  content: '';
  position: absolute;
  width: 4px;
  height: 4px;
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 78%, transparent);
}
.shd-corner-tl {
  top: 9px;
  left: 9px;
  border-right: 0;
  border-bottom: 0;
}
.shd-corner-tl::after {
  top: -1px;
  left: 26px;
}
.shd-corner-tr {
  top: 9px;
  right: 9px;
  border-left: 0;
  border-bottom: 0;
}
.shd-corner-tr::after {
  top: -1px;
  right: 26px;
}
.shd-corner-bl {
  bottom: 9px;
  left: 9px;
  border-right: 0;
  border-top: 0;
}
.shd-corner-bl::after {
  bottom: -1px;
  left: 26px;
}
.shd-corner-br {
  bottom: 9px;
  right: 9px;
  border-left: 0;
  border-top: 0;
}
.shd-corner-br::after {
  bottom: -1px;
  right: 26px;
}
body:not([data-ds-dark-theme]) .shd-grid {
  background-image:
    linear-gradient(to right, rgba(15, 19, 22, 0.045) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(15, 19, 22, 0.045) 1px, transparent 1px);
}
body:not([data-ds-dark-theme]) .shd-scan {
  background-image: repeating-linear-gradient(
    to bottom,
    rgba(15, 19, 22, 0.055) 0 1px,
    transparent 1px 3px
  );
  opacity: 0.26;
}
body:not([data-ds-dark-theme]) .shd-vignette {
  background:
    linear-gradient(to bottom, rgba(12, 15, 18, 0.1), transparent 13%),
    linear-gradient(
      to right,
      rgba(12, 15, 18, 0.06),
      transparent 11%,
      transparent 89%,
      rgba(12, 15, 18, 0.06)
    );
}
body:not([data-ds-dark-theme]) .shd-corner {
  opacity: 0.62;
}

/* One-shot power-on: a flickering wash plus a single horizontal scan seam. */
.shd-boot-flash {
  position: absolute;
  inset: 0;
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent);
  opacity: 0;
  animation: shd-flicker 420ms steps(1, end) 1 both;
}
.shd-boot-line {
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  height: 1px;
  transform-origin: center;
  background: linear-gradient(
    to right,
    transparent,
    var(--dsw-alias-brand-primary),
    transparent
  );
  box-shadow: 0 0 18px 1px color-mix(in srgb, var(--dsw-alias-brand-primary) 50%, transparent);
  opacity: 0;
  animation: shd-boot-seam 620ms var(--shd-ease-out) 1 both;
}

@keyframes shd-sweep {
  from {
    transform: translateY(-30vh);
  }
  to {
    transform: translateY(105vh);
  }
}
@keyframes shd-flicker {
  0% {
    opacity: 0.5;
  }
  12% {
    opacity: 0.08;
  }
  28% {
    opacity: 0.32;
  }
  44% {
    opacity: 0.04;
  }
  68% {
    opacity: 0.16;
  }
  100% {
    opacity: 0;
  }
}
@keyframes shd-boot-seam {
  0% {
    opacity: 0;
    transform: scaleX(0.02);
  }
  22% {
    opacity: 1;
    transform: scaleX(1);
  }
  100% {
    opacity: 0;
    transform: scaleX(1);
  }
}

/* ============ 8. Signal readout under the composer ============ */
.shd-dock {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  height: 10px;
  padding: 0 24px;
  margin: 0 0 2px;
  opacity: 0.78;
  pointer-events: none;
}
.shd-rule {
  flex: 1 1 auto;
  max-width: 190px;
  height: 1px;
  background: linear-gradient(
    to right,
    transparent,
    var(--dsw-alias-border-l3),
    transparent
  );
}
/* A static tick ladder with one highlight scanning across it. */
.shd-signal {
  position: relative;
  display: flex;
  gap: 3px;
  width: 74px;
  height: 8px;
  overflow: hidden;
}
.shd-tick {
  flex: 1 1 auto;
  height: 100%;
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 42%, transparent);
}
.shd-signal::after {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  left: -26px;
  width: 26px;
  background: linear-gradient(to right, transparent, var(--dsw-alias-brand-primary), transparent);
  animation: shd-ping 2.8s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
@keyframes shd-ping {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(100px);
  }
}

/* ============ 9. Sidebar selection: illuminated projection plate ============ */
/* The shipped sidebar marks the active panel row with aria-current="page" and
   the active session row with role="treeitem" aria-selected="true". Both get a
   solid orange plate with an outer glow instead of the faint wash. */
html body {
  --shd-selected-fill: #9c3800;
  --shd-selected-ink: #ffffff;
  --shd-selected-glow: rgba(194, 74, 0, 0.4);
}
html body[data-ds-dark-theme] {
  --shd-selected-fill: #ff7a1c;
  --shd-selected-ink: #0b0d0f;
  --shd-selected-glow: rgba(255, 122, 28, 0.5);
}
[data-slot="sidebar"] button[aria-current="page"],
[data-slot="sidebar"] [role="treeitem"][aria-selected="true"] {
  background:
    repeating-linear-gradient(0deg, transparent 0 3px, rgba(255,255,255,0.08) 3px 4px),
    linear-gradient(100deg, color-mix(in srgb, var(--shd-selected-fill) 82%, #fff) 0%, var(--shd-selected-fill) 62%, color-mix(in srgb, var(--shd-selected-fill) 76%, #251d17) 100%) !important;
  color: var(--shd-selected-ink) !important;
  box-shadow:
    inset 3px 0 0 color-mix(in srgb, var(--shd-selected-ink) 64%, var(--shd-selected-fill)),
    inset 0 1px 0 rgba(255,255,255,0.36),
    0 0 0 1px color-mix(in srgb, var(--shd-selected-fill) 62%, transparent),
    0 0 16px -4px var(--shd-selected-glow) !important;
}
/* Ink must reach labels, icons and the time stamp inside the plate. */
[data-slot="sidebar"] button[aria-current="page"] :is(span, div, svg),
[data-slot="sidebar"] [role="treeitem"][aria-selected="true"] :is(span, div, svg) {
  color: inherit;
}

/* ============ 10. Mission-complete signal ============ */
/* One completion cue per stop: a single orange light-up and a single scan
   sweep, followed by a smooth recovery. No repeated or stepped flashing. */
.shd-flash {
  position: fixed;
  inset: 0;
  z-index: 30;
  pointer-events: none;
  /* A short bright hold, then a smooth fade back to the interface. */
  animation: shd-flash-recover 1.65s cubic-bezier(0.22, 0.61, 0.36, 1) both;
}
.shd-flash::before {
  content: '';
  position: absolute;
  inset: 0;
  background:
    radial-gradient(
      120% 84% at 50% 0%,
      color-mix(in srgb, var(--dsw-alias-brand-primary) 46%, transparent),
      transparent 64%
    ),
    linear-gradient(to bottom, rgba(255, 233, 209, 0.34), transparent 34%),
    linear-gradient(
      to bottom,
      color-mix(in srgb, var(--dsw-alias-brand-primary) 30%, transparent),
      transparent 58%
    );
  animation: shd-flash-pulse 180ms ease-out 1 both;
}
/* A white-hot seam with a wide bloom, so the cue reads as a light event. */
.shd-flash::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 3px;
  background: color-mix(in srgb, #fff 62%, var(--dsw-alias-brand-primary));
  box-shadow:
    0 0 30px 3px color-mix(in srgb, var(--dsw-alias-brand-primary) 80%, transparent),
    0 0 90px 12px color-mix(in srgb, var(--dsw-alias-brand-primary) 40%, transparent);
  animation: shd-flash-seam 620ms cubic-bezier(0.16, 1, 0.3, 1) 1 both;
}
body:not([data-ds-dark-theme]) .shd-flash::before {
  background:
    radial-gradient(
      120% 84% at 50% 0%,
      color-mix(in srgb, var(--dsw-alias-brand-primary) 30%, transparent),
      transparent 64%
    ),
    linear-gradient(to bottom, rgba(255, 238, 220, 0.22), transparent 34%),
    linear-gradient(
      to bottom,
      color-mix(in srgb, var(--dsw-alias-brand-primary) 18%, transparent),
      transparent 58%
    );
}

/* The corner notification window is drawn by the Host half (notify.ps1) as an
   always-on-top desktop window, so it can leave the page: no in-page copy of it
   is rendered here. */


@keyframes shd-flash-recover {
  0% {
    opacity: 1;
  }
  25% {
    opacity: 1;
  }
  100% {
    opacity: 0;
  }
}
@keyframes shd-flash-pulse {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes shd-flash-seam {
  from {
    transform: translateY(0);
    opacity: 1;
  }
  to {
    transform: translateY(100vh);
    opacity: 0.15;
  }
}
/* Completion-only scan. Ambient layers stay static: no permanent animation,
   canvas loop, polling, or full-screen will-change allocation. */
.shd-sweep { display: none; animation: none; will-change: auto; }
.shd-signal::after { display: none; animation: none; }
.shd-flash {
  overflow: hidden;
  animation: shd-scan-envelope 2000ms ease-out 1 both;
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dsw-alias-brand-primary) 30%, transparent), inset 0 0 64px -30px color-mix(in srgb, var(--dsw-alias-brand-primary) 65%, transparent);
}
.shd-flash::before,
body:not([data-ds-dark-theme]) .shd-flash::before {
  content: none;
  display: none;
  animation: none;
}
.shd-flash::after { content: none; display: none; animation: none; }
/* The line leads by 160ms and stays below the text's full height. */
.shd-scan-carrier {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 5.8em;
  font-size: clamp(38px, calc(4vw + 10px), 62px);
  pointer-events: none;
  animation: shd-completion-scroll 1700ms linear 1 both;
}
.shd-scan-wave {
  position: absolute;
  top: calc(100% + 14px);
  left: -1%;
  width: 102%;
  height: 26px;
  margin-top: -13px;
  overflow: visible;
  filter: drop-shadow(0 0 6px rgba(255,122,28,0.55));
  animation: shd-wave-jitter 1700ms steps(1,end) 1 both;
}
.shd-scan-wave path { fill: none; stroke: #ffb56c; stroke-width: 1.6; vector-effect: non-scaling-stroke; }
.shd-scan-wave path + path { stroke: #ff7029; stroke-width: 1; stroke-dasharray: 35 80 12 140; opacity: 0.65; }
@keyframes shd-wave-jitter {
  0%, 14%, 28%, 52%, 70%, 88%, 100% { translate: 0 0; }
  10%, 46% { translate: 5px -2px; }
  20%, 59% { translate: -4px 2px; }
  79% { translate: 3px -1px; }
}
@keyframes shd-scan-envelope {
  0% { opacity: 0; }
  10%, 65% { opacity: 1; }
  100% { opacity: 0; }
}

.shd-completion-text {
  position: absolute;
  top: 0;
  right: clamp(18px, 3vw, 48px);
  writing-mode: vertical-rl;
  text-orientation: upright;
  text-align: center;
  color: #ff8b2f;
  font-size: clamp(38px, calc(4vw + 10px), 62px);
  line-height: 1.3;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-shadow:
    0 2px 5px rgba(0,0,0,0.8),
    0 0 5px rgba(255,177,94,0.8),
    0 0 18px rgba(255,122,28,0.6),
    0 0 32px rgba(255,122,28,0.24);
  pointer-events: none;
  animation: shd-completion-scroll 1700ms linear 160ms 1 both;
}
/* Two clipped copies create brief digital tears. Transform on the parent owns
   travel; copies only displace pixels, and never change the layout or text. */
.shd-completion-text::before,
.shd-completion-text::after {
  content: attr(data-text);
  position: absolute;
  inset: 0;
  writing-mode: inherit;
  text-orientation: inherit;
  color: #ffd09b;
  text-shadow: none;
  opacity: 0;
  animation: shd-text-tear 1700ms steps(1,end) 160ms 1 both;
}
.shd-completion-text::after {
  color: #ff6224;
  animation-name: shd-text-tear-alt;
}
@keyframes shd-completion-scroll {
  0% {
    transform: translateY(-100%); opacity: 0;
    animation-timing-function: cubic-bezier(0.12,0.78,0.25,1);
  }
  22% {
    transform: translateY(calc(43vh - 50%)); opacity: 1;
    animation-timing-function: cubic-bezier(0.4,0,0.6,1);
  }
  68% {
    transform: translateY(calc(57vh - 50%)); opacity: 1;
    animation-timing-function: cubic-bezier(0.65,0,0.9,0.3);
  }
  100% { transform: translateY(100vh); opacity: 0; }
}
@keyframes shd-text-tear {
  0%, 13%, 23%, 49%, 62%, 82%, 100% { opacity: 0; transform: none; }
  10%, 20% { opacity: 0.85; clip-path: inset(14% 0 65% 0); transform: translate(5px,-2px); }
  46% { opacity: 0.7; clip-path: inset(48% 0 33% 0); transform: translate(-4px,1px); }
  59% { opacity: 0.7; clip-path: inset(74% 0 8% 0); transform: translate(3px,0); }
  79% { opacity: 0.85; clip-path: inset(26% 0 53% 0); transform: translate(-5px,-1px); }
}
@keyframes shd-text-tear-alt {
  0%, 16%, 26%, 52%, 65%, 85%, 100% { opacity: 0; transform: none; }
  12%, 22% { opacity: 0.75; clip-path: inset(64% 0 17% 0); transform: translate(-4px,2px); }
  49% { opacity: 0.65; clip-path: inset(25% 0 59% 0); transform: translate(4px,0); }
  62% { opacity: 0.6; clip-path: inset(7% 0 78% 0); transform: translate(-3px,1px); }
  82% { opacity: 0.75; clip-path: inset(53% 0 28% 0); transform: translate(5px,0); }
}

/* Unified cards for navigation entries and their existing menu actions.
   Semantic selectors retain labels, handlers and keyboard navigation. */
[data-slot="sidebar"] button:not([aria-current="page"]):not([role="treeitem"] button):not([data-slot="sidebar.settings"] button):not([data-slot="sidebar.toggle.badge"] button),
[data-slot="sidebar.session.action"] button,
[data-slot="sidebar.panellist.actions"] [role="menuitem"],
[data-slot="contextMenu.content"] [role="menuitem"] {
  border-radius: 4px;
  background-color: var(--dsw-alias-bg-layer-1);
  box-shadow: inset 0 1px var(--shd-hairline), 0 4px 8px -5px rgba(0,0,0,0.75);
  outline-offset: -3px;
}
[data-slot="sidebar"] button:not([aria-current="page"]):hover,
[data-slot="contextMenu.content"] [role="menuitem"]:hover {
  background-color: var(--dsw-alias-bg-layer-2);
  box-shadow: inset 2px 0 var(--dsw-alias-brand-primary), 0 5px 10px -5px rgba(0,0,0,0.8);
}
/* Workspace/folder header controls and panel launchers share the same plane. */
[data-slot="sidebar.session.action"] button,
[data-slot="sidebar"] button[aria-current="page"],
[data-slot="sidebar"] button[aria-haspopup="menu"]:not([role="treeitem"] button):not([data-slot="sidebar.settings"] button) {
  transform-origin: 6px center;
  transform: perspective(620px) rotateY(0deg) rotateZ(0deg) scaleX(1);
}

/* Panel navigation has no aria-current until selected. Match its semantic nav
   and labelled content, excluding the icon-only unpin button. Paint the actual
   button because the shipped wide-entry rule explicitly resets its background. */
[data-slot="sidebar"] nav button:has(> span) {
  position: relative;
  display: flex;
  min-height: 36px;
  border-radius: 4px;
  background: var(--dsw-alias-bg-layer-1) !important;
  color: var(--dsw-alias-label-primary);
  box-shadow: inset 0 1px var(--shd-hairline), 0 5px 10px -5px rgba(0,0,0,0.8);
  transform-origin: 6px center;
  transform: perspective(620px) rotateY(0deg) rotateZ(0deg) scaleX(1);
  transition: transform 240ms var(--shd-ease-out), box-shadow 180ms;
}
[data-slot="sidebar"] nav button:has(> span)[aria-current="page"] {
  background: linear-gradient(100deg, color-mix(in srgb, var(--shd-selected-fill) 82%, #fff), var(--shd-selected-fill)) !important;
  color: var(--shd-selected-ink);
}
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  [data-slot="sidebar"] nav button:has(> span):hover {
    transform: perspective(620px) rotateY(0deg) rotateZ(0deg) scaleX(1);
  }
}
@media (prefers-reduced-motion: reduce) {
  [data-slot="sidebar"] nav button:has(> span) { transform: none; transition: none; }
}

/* Reserve breathing room for the projected navigation plate. The host gives
   wide panel rows width:100%; with scaleX(1), hover used to overrun that box.
   Its wrapper also painted a second untransformed hover slab. */
[data-slot="sidebar"] nav {
  gap: 7px;
  padding-block: 3px;
}
[data-slot="sidebar"] nav > div:has(button) {
  background: transparent !important;
}
[data-slot="sidebar"] [data-sidebar-scrollport] nav button:has(> span) {
  box-sizing: border-box;
  width: 100% !important;
  max-width: 100%;
  flex: 1 1 auto !important;
  margin-inline: 0 !important;
}
/* Shared upper-card boundaries; retain the host's compact rail geometry. */
[data-slot="sidebar"] [data-sidebar-scrollport] nav {
  margin-inline: 4px;
}
[data-slot="sidebar"] [data-sidebar-scrollport] nav > div {
  border-inline: 0;
}
[data-slot="sidebar"] [data-sidebar-scrollport] nav button:has(> span) {
  border-inline: 0;
}
[data-slot="sidebar.session.action"] button {
  max-width: 100%;
  min-width: 0;
}
/* Lower cards share the same trailing inset; child rows retain their 20px lead. */
[data-slot="sidebar.workspaces"] [role="treeitem"][data-row-key^="workspace:"],
[data-slot="sidebar.workspaces"] [role="treeitem"][aria-selected] {
  box-sizing: border-box;
  min-width: 0;
  width: auto;
  max-width: 100%;
  margin-inline-end: 8px;
}
/* A small gap for individual cards, with a larger lead-in per workspace. */
[data-slot="sidebar.workspaces"] [role="treeitem"][aria-selected] {
  margin-block: 3px;
}
[data-slot="sidebar.workspaces"] [role="treeitem"][data-row-key^="workspace:"] {
  margin-block-start: 11px;
  margin-block-end: 5px;
}

/* ---- 11. Composer reticle: focus glow while typing ---- */
[data-slot="conversation.composer.bar"] > *:focus-within {
  border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 55%, transparent);
  box-shadow:
    inset 3px 0 var(--dsw-alias-brand-primary),
    0 0 0 1px color-mix(in srgb, var(--dsw-alias-brand-primary) 40%, transparent),
    0 12px 24px -9px rgba(0,0,0,0.9),
    0 0 26px -12px var(--dsw-alias-brand-primary);
}

/* Speaker cards target published flow-kind attributes, so tools, process
   rows and hidden reasoning keep their own surfaces. No overflow clipping. */
[data-chat-flow-kind="assistant-step"]:not([data-chat-group-part="reasoning"]) > [data-slot="conversation.chat.node"] > * {
  box-sizing: border-box;
  min-width: 0;
  padding: 0;
  overflow-wrap: anywhere;
  rotate: 0deg;
  transform: none;
  transform-origin: center center;
  margin-block: 0;
  border: 0;
  border-radius: 6px;
  background: var(--dsw-alias-bg-layer-1);
  /* Paint-only edges keep an empty streaming/reasoning shell at zero height. */
  box-shadow: inset 0 0 0 1px var(--shd-plane-edge), inset 2px 0 color-mix(in srgb, var(--dsw-alias-label-secondary) 65%, transparent), 0 6px 16px -9px rgba(0,0,0,0.75);
}
[data-slot="conversation.chat.flow"] [data-message-bubble] {
  box-sizing: border-box;
  rotate: 0deg;
  transform: none;
  transform-origin: center center;
  margin-block: 0;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 40%, var(--shd-plane-edge));
  border-right: 3px solid var(--dsw-alias-brand-primary);
  border-radius: 6px;
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 9%, var(--dsw-alias-bg-layer-1));
  box-shadow: inset 0 1px var(--shd-hairline), 0 6px 16px -9px rgba(0,0,0,0.75);
}
/* Paint card clearance outside the measured reply, instead of adding/removing
   padding as reasoning/tool/text children mount. Outline and spread shadow do
   not change offsetHeight, unlike conditional padding. */
[data-chat-flow-kind="assistant-step"]:not([data-chat-group-part="reasoning"]) > [data-slot="conversation.chat.node"] > * {
  outline: 1px solid var(--shd-plane-edge);
  outline-offset: 6px;
  box-shadow: 0 0 0 6px var(--dsw-alias-bg-layer-1);
}
[data-chat-flow-kind="assistant-step"][data-turn-process-member="true"] > [data-slot="conversation.chat.node"] > * {
  outline: none;
  box-shadow: none;
}
/* Wide Markdown tables normally break out into the transcript gutter. Within
   a painted reply card they must scroll inside the card instead. */
[data-chat-flow-kind="assistant-step"] .md-table-wide {
  width: 100%;
  max-width: 100%;
  margin-left: 0;
  padding-left: 0;
}

/* Right workspace: raised panes and tab chips. Geometry stays owned by the
   dock layout; no transforms on editor/terminal roots or drag handles. */
[data-slot="rightbar.session"] {
  --dsw-alias-border-l1: var(--shd-plane-edge);
}
[data-slot="sidebar.right.pane.tab"] > * {
  box-sizing: border-box;
  border: 1px solid var(--shd-plane-edge);
  border-top-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 45%, var(--shd-plane-edge));
  border-radius: 5px;
  background-color: var(--shd-plane);
  box-shadow:
    inset 0 1px 0 var(--shd-hairline),
    0 8px 20px -8px rgba(0,0,0,0.85),
    0 0 12px -8px var(--dsw-alias-brand-primary);
}
[data-slot="rightbar"] [role="tab"],
[data-slot="rightbar"] [data-dockkit-tab] {
  border-radius: 4px;
  background-color: var(--dsw-alias-bg-layer-1);
  box-shadow: inset 0 1px var(--shd-hairline), 0 3px 7px -4px rgba(0,0,0,0.75);
}
[data-slot="rightbar"] [role="tab"][aria-selected="true"],
[data-slot="rightbar"] [data-dockkit-tab][aria-selected="true"] {
  color: var(--dsw-alias-label-primary);
  background: linear-gradient(to bottom, color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, var(--dsw-alias-bg-layer-1)), var(--dsw-alias-bg-layer-1));
  box-shadow: inset 0 2px var(--dsw-alias-brand-primary), 0 4px 9px -4px rgba(0,0,0,0.8);
}
[data-slot="sidebar.right.pane.tab"] > *:focus-within {
  border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 65%, var(--shd-plane-edge));
}

/* Reference study: translucent grey projection planes, fine white rules and
   sparse orange instrumentation. Text stays flat for long reading sessions. */
html body {
  --shd-plane: rgba(255,255,255,0.92);
  --shd-plane-edge: rgba(79,94,107,0.26);
  --shd-hairline: rgba(79,94,107,0.14);
}
html body[data-ds-dark-theme] {
  --shd-plane: rgba(15,17,20,0.97);
  --shd-plane-edge: rgba(213,226,235,0.22);
  --shd-hairline: rgba(213,226,235,0.10);
  --dsw-alias-bg-base: #08090b !important;
  --dsw-alias-bg-layer-1: #101215 !important;
  --dsw-alias-bg-layer-2: #171a1e !important;
  --dsw-alias-bg-layer-3: #20242a !important;
  --dsw-alias-bg-overlay: #15181c !important;
  --dsw-specific-sidebar-fill: #060709 !important;
  --dsw-specific-input-major: #101215 !important;
  --dsw-alias-card-fill: #101215 !important;
  --dsw-alias-card-fill-hover: #171a1e !important;
  --dsw-alias-label-tertiary: #a3afb9 !important;
  --dsw-alias-label-caption: #9cabb6 !important;
}
[data-slot="sidebar"] button[aria-current="page"] {
  font-weight: 400;
  letter-spacing: 0.025em;
}
[data-slot="sidebar"] button[aria-current="page"]:focus-visible,
[data-slot="sidebar"] [role="treeitem"][aria-selected="true"]:focus-visible {
  outline: 2px solid var(--shd-selected-ink);
  outline-offset: -4px;
}
[data-slot="conversation.composer.bar"] > * {
  background: var(--shd-plane);
  border: 1px solid var(--shd-plane-edge);
  border-radius: 2px;
  border-top: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 52%, var(--shd-plane-edge));
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,0.08),
    0 12px 24px -9px rgba(0,0,0,0.9),
    0 -5px 22px -12px color-mix(in srgb, var(--dsw-alias-brand-primary) 45%, transparent);
}
/* The clickable brand shell stays a transparent hit/drag target. Paint the
   whole card on its transformed identity, not on the untransformed button. */
[data-slot="sidebar"] :is(button,span):has(> span[aria-hidden="true"] > span > [data-slot="sidebar.brand.mark"]) {
  background: transparent !important;
  border-color: transparent !important;
  box-shadow: none !important;
  overflow: visible;
}
/* Brand banner shares the sidebar card plane without replacing its contents. */
[data-slot="sidebar"] span[aria-hidden="true"]:has(> span > [data-slot="sidebar.brand.mark"]):has(> span > [data-slot="sidebar.brand.name"]) {
  box-sizing: border-box;
  flex: 1 1 auto;
  min-width: 0;
  height: 30px;
  margin-block: 5px;
  max-width: calc(100% - 6px);
  padding: 3px 5px;
  border: 1px solid var(--shd-plane-edge);
  border-radius: 4px;
  background: var(--dsw-alias-bg-layer-1);
  box-shadow: inset 0 1px var(--shd-hairline), 0 5px 10px -5px rgba(0,0,0,0.8);
  transform-origin: 6px center;
  transform: perspective(620px) rotateY(0deg) rotateZ(0deg);
}
@media (prefers-reduced-motion: reduce) {
  [data-slot="sidebar"] span[aria-hidden="true"]:has(> span > [data-slot="sidebar.brand.mark"]):has(> span > [data-slot="sidebar.brand.name"]) { transform: none; }
}

/* Keep projected banner corners within the clipping logo row. */
[data-slot="sidebar"] [data-window-drag]:has([data-slot="sidebar.brand.name"]) {
  overflow: visible;
}
/* Preserve the inset card geometry; compensate the title text only. The
   leading status span remains its original cell, as do time and row actions. */
[data-slot="sidebar.workspaces"] [role="treeitem"][aria-selected] {
  margin-inline-start: 20px;
  padding-inline-start: 9px;
}
[data-slot="sidebar.workspaces"] [role="treeitem"][aria-selected] > span:nth-of-type(2) {
  position: relative;
  inset-inline-start: -20px;
}
/* The leading status cell keeps its 16px layout reservation, but its painted
   indicator sits outside the inset conversation card on the left. The title,
   timestamp and card geometry stay in their original positions. */
[data-slot="sidebar.workspaces"] [role="treeitem"][aria-selected] > span:first-of-type {
  position: relative;
  inset-inline-start: -25px;
  color: var(--dsw-alias-brand-primary);
  --dsw-alias-state-business-primary: var(--dsw-alias-brand-primary);
}
[data-slot="sidebar.workspaces"] [role="treeitem"][aria-selected] > span:first-of-type > * {
  color: var(--dsw-alias-brand-primary) !important;
  scale: 0.75;
  transform-origin: right center;
}
/* The painted selection layer clips only itself; it does not clip the state
   cell shifted into the gutter outside the card. */
[data-slot="sidebar.workspaces"] [role="treeitem"][aria-selected] {
  overflow: visible;
}
/* Existing transcript spacing variable is consumed by the viewport fold clock. */
[data-slot="conversation.chat.flow"] > [data-chat-flow-kind="assistant-step"][data-chat-group-part="response"] {
  --dsh-chat-flow-gap: 16px;
}
/* The resident primary control publishes aria-busy even while idle. */
[data-slot="conversation.composer.bar"] button[aria-busy],
[data-slot="conversation.input.model"] button[aria-haspopup] {
  background: var(--dsw-alias-bg-layer-1) !important;
  border: 1px solid var(--shd-plane-edge);
  border-radius: 4px;
  box-shadow: inset 0 1px var(--shd-hairline), 0 4px 8px -5px rgba(0,0,0,0.75);
  transition: background-color 140ms, box-shadow 140ms;
}
[data-slot="conversation.composer.bar"] button[aria-busy] {
  color: var(--dsw-alias-brand-primary) !important;
}
[data-slot="conversation.input.model"] button[aria-haspopup] {
  color: var(--dsw-alias-label-primary);
}
@media (hover: hover) {
  [data-slot="conversation.composer.bar"] button[aria-busy]:not(:disabled):hover,
  [data-slot="conversation.input.model"] button[aria-haspopup]:not(:disabled):hover {
    background: var(--dsw-alias-bg-layer-2) !important;
    box-shadow: inset 2px 0 var(--dsw-alias-brand-primary), inset 0 1px var(--shd-hairline), 0 5px 10px -5px rgba(0,0,0,0.8);
  }
}
[data-slot="conversation.composer.bar"] button[aria-busy]:disabled {
  opacity: 0.45;
}

/* Portal-safe menu option treatment. Paint-only rings avoid changing row
   dimensions while moving keyboard focus. Disabled options keep host styling. */
:where([role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"], [role="option"]) {
  border-radius: 4px;
  transition: box-shadow 140ms ease-out, background-color 140ms ease-out;
}
:where([role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"], [role="option"]):not(:disabled):not([aria-disabled="true"]):is(:focus-visible, [data-highlighted="true"], [data-highlighted=""], [data-active="true"], [aria-selected="true"], [aria-checked="true"]) {
  background-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 8%, var(--dsw-alias-bg-layer-1)) !important;
  box-shadow: inset 4px 0 var(--dsw-alias-brand-primary), inset 0 0 0 1px color-mix(in srgb, var(--dsw-alias-brand-primary) 72%, transparent), 0 0 12px -5px color-mix(in srgb, var(--dsw-alias-brand-primary) 60%, transparent) !important;
}
@media (hover: hover) {
  :where([role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"], [role="option"]):not(:disabled):not([aria-disabled="true"]):hover {
    background-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 8%, var(--dsw-alias-bg-layer-1)) !important;
    box-shadow: inset 4px 0 var(--dsw-alias-brand-primary), inset 0 0 0 1px color-mix(in srgb, var(--dsw-alias-brand-primary) 72%, transparent), 0 0 12px -5px color-mix(in srgb, var(--dsw-alias-brand-primary) 60%, transparent) !important;
  }
}
@media (prefers-reduced-motion: reduce) {
  :where([role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"], [role="option"]) { transition: none; }
}

/* Active tick in the right-hand turn navigator. Its shipped mark uses
   aria-current="true" and data-index; recolor only that painted pseudo-element,
   leaving the inactive ticks and virtualized 10px row geometry untouched. */
nav button[data-index][aria-current="true"]::before {
  background: var(--dsw-alias-brand-primary) !important;
  box-shadow: 0 0 8px 1px color-mix(in srgb, var(--dsw-alias-brand-primary) 58%, transparent);
}

/* Fine segmented rulers frame the view without a dark vignette over text. */
.shd-layer::before,
.shd-layer::after {
  content: '';
  position: absolute;
  top: 22%;
  bottom: 22%;
  width: 5px;
  background: repeating-linear-gradient(to bottom, var(--dsw-alias-brand-primary) 0 1px, transparent 1px 12px);
  opacity: 0.32;
}
.shd-layer::before { left: 5px; }
.shd-layer::after { right: 5px; }
/* Static map layer: fine contour rings are masked out below the main text. */
.shd-grid {
  background-image: ${contourUrl};
  background-size: 100% 100%;
  background-repeat: no-repeat;
  background-position: center;
  opacity: 0.10;
  mask-image: none;
  -webkit-mask-image: none;
}
body:not([data-ds-dark-theme]) .shd-grid {
  background-image: ${contourUrl};
  opacity: 0.10;
}
/* One continuous grain field: no stacked map centres or secondary stipple. */
.shd-layer { background-image: none; }
@media (prefers-reduced-transparency: reduce) {
  .shd-layer { background-image: none; }
}
/* Workspace folders expose expansion rather than selection, so they need
   their own semantic card selector. Never transform their child action buttons. */
[data-slot="sidebar.workspaces"] [role="treeitem"][data-row-key^="workspace:"] {
  position: relative;
  border-radius: 4px;
  background: var(--dsw-alias-bg-layer-1);
  box-shadow: inset 0 1px var(--shd-hairline), 0 5px 10px -5px rgba(0,0,0,0.8);
  transform-origin: 6px center;
  transform: perspective(620px) rotateY(0deg) rotateZ(0deg) scaleX(1);
  transition: transform 240ms var(--shd-ease-out), box-shadow 180ms;
}
[data-slot="sidebar.workspaces"] [role="treeitem"][data-row-key^="workspace:"][aria-expanded="true"] {
  box-shadow: inset 2px 0 var(--dsw-alias-brand-primary), inset 0 1px var(--shd-hairline), 0 5px 10px -5px rgba(0,0,0,0.8);
}
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  [data-slot="sidebar.workspaces"] [role="treeitem"][data-row-key^="workspace:"]:hover {
    transform: perspective(620px) rotateY(0deg) rotateZ(0deg) scaleX(1);
  }
}
@media (prefers-reduced-motion: reduce) {
  [data-slot="sidebar.workspaces"] [role="treeitem"][data-row-key^="workspace:"] { transform: none; transition: none; }
}
/* A separate static glow is not dimmed by the map's 10% opacity or its mask. */
.shd-ambient-glow {
  position: absolute;
  inset: 0;
  pointer-events: none;
  display: block;
  opacity: 1;
  /* Static tint, deliberately independent of transparency accessibility media:
     no backdrop blur, flashing or transparent application window is involved. */
  background: linear-gradient(180deg,
    rgba(255,139,47,0.16) 0%,
    rgba(255,122,28,0.0867) 18%,
    rgba(255,122,28,0.0367) 40%,
    rgba(255,122,28,0.008) 65%,
    rgba(255,122,28,0) 85%);
}

/* Projected cards: shallow perspective around the left edge keeps the right
   edge inside the sidebar's scroll clip rather than pushing it out of bounds. */
[data-slot="sidebar"] button[aria-current="page"],
[data-slot="sidebar"] [role="treeitem"][aria-selected] {
  position: relative;
  border-radius: 4px;
  transform-origin: 6px center;
  transform: perspective(620px) rotateY(0deg) rotateZ(0deg) scaleX(1);
  transition: transform 240ms var(--shd-ease-out), box-shadow 180ms var(--shd-ease-out), translate 180ms var(--shd-ease-out), background-color 180ms;
}
[data-slot="sidebar"] [role="treeitem"][aria-selected="false"] {
  background-color: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 78%, transparent);
  box-shadow: inset 0 1px var(--shd-hairline), 0 3px 7px -4px rgba(0,0,0,0.6);
}
[data-slot="sidebar"] button[aria-current="page"],
[data-slot="sidebar"] [role="treeitem"][aria-selected="true"] {
  translate: 0 -1px;
  box-shadow:
    inset 3px 0 color-mix(in srgb, var(--shd-selected-ink) 64%, var(--shd-selected-fill)),
    inset 0 1px rgba(255,255,255,0.45),
    0 0 0 1px color-mix(in srgb, var(--shd-selected-fill) 70%, transparent),
    0 7px 12px -5px rgba(0,0,0,0.85),
    0 0 16px -6px var(--shd-selected-glow) !important;
}
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  [data-slot="sidebar"] [role="treeitem"][aria-selected]:hover {
    translate: 0 -2px;
    transform: perspective(620px) rotateY(0deg) rotateZ(0deg) scaleX(1);
  }
  [data-slot="sidebar"] button[aria-current="page"]:hover {
    transform: perspective(620px) rotateY(0deg) rotateZ(0deg) scaleX(1);
  }
}
@media (prefers-reduced-motion: reduce) {
  [data-slot="sidebar"] button[aria-current="page"],
  [data-slot="sidebar"] [role="treeitem"][aria-selected] {
    translate: none;
    transform: none;
    transition: none;
  }
  [data-slot="sidebar.session.action"] button,
  [data-slot="sidebar"] button[aria-haspopup="menu"] { transform: none; }
}
.shd-scan { display: none; }
body:not([data-ds-dark-theme]) .shd-scan { display: none; }
.shd-vignette { opacity: 0.3; }
.shd-sweep { opacity: 0.45; }
.shd-corner { width: 15px; height: 15px; }
.shd-dock { gap: 12px; height: 12px; }
.shd-signal { width: 88px; height: 5px; }
.shd-signal::after { animation-duration: 3.6s; }
@media (prefers-reduced-motion: no-preference) {
  /* Never replay an entrance on paged-in or newly revealed transcript rows. */
  [data-slot="conversation.chat.node"] > * { animation: none; }
}
@keyframes shd-project-in {
  from { opacity: 0.68; transform: translateX(4px); }
  to { opacity: 1; transform: none; }
}
@media (prefers-reduced-transparency: reduce) {
  html body { --shd-plane: #ffffff; }
  html body[data-ds-dark-theme] { --shd-plane: #101215; }
  .shd-layer::before, .shd-layer::after { display: none; }
}

/* ===== SIDEBAR DEPTH EXPERIMENT: remove this block to roll back =====
   Paint-only layers preserve the shipped row dimensions and scroll geometry.
   The snapshot is rollback/sidebar-depth-before.client.js. */
html body {
  --shd-depth-surface: #f7f8f9;
  --shd-depth-seam: rgba(25,33,40,0.12);
  --shd-depth-shadow: rgba(22,27,34,0.17);
  --shd-depth-glint: rgba(255,255,255,0.82);
}
html body[data-ds-dark-theme] {
  --shd-depth-surface: #111519;
  --shd-depth-seam: rgba(0,0,0,0.63);
  --shd-depth-shadow: rgba(0,0,0,0.86);
  --shd-depth-glint: rgba(235,244,249,0.13);
}
/* The sidebar root has a viewport height; its internal list scrolls alone.
   Paint the stationary wash here so long lists cannot push the seam away. */
[data-slot="sidebar"] > * {
  background-color: var(--dsw-specific-sidebar-fill);
  background-image: linear-gradient(180deg,
    color-mix(in srgb, var(--dsw-alias-brand-primary) 5%, transparent),
    transparent 31%, var(--shd-depth-seam) 76%, transparent 100%);
}
[data-slot="sidebar"] nav button:has(> span):not([aria-current="page"]),
[data-slot="sidebar.session.action"] button:not([aria-current="page"]),
[data-slot="sidebar.workspaces"] [role="treeitem"][data-row-key^="workspace:"],
[data-slot="sidebar.workspaces"] [role="treeitem"][aria-selected="false"] {
  background-color: var(--shd-depth-surface) !important;
  box-shadow: inset 0 1px var(--shd-depth-glint),
    inset 0 0 0 1px var(--shd-hairline),
    0 2px 3px -2px var(--shd-depth-seam),
    0 6px 12px -7px var(--shd-depth-shadow) !important;
}
[data-slot="sidebar.workspaces"] [role="treeitem"][data-row-key^="workspace:"] {
  background-color: color-mix(in srgb, var(--shd-depth-surface) 86%, var(--dsw-alias-bg-layer-2)) !important;
  box-shadow: inset 2px 0 color-mix(in srgb, var(--dsw-alias-brand-primary) 42%, transparent),
    inset 0 1px var(--shd-depth-glint),
    0 -3px 6px -5px var(--shd-depth-seam),
    0 7px 12px -7px var(--shd-depth-shadow) !important;
}
[data-slot="sidebar"] button[aria-current="page"],
[data-slot="sidebar.workspaces"] [role="treeitem"][aria-selected="true"] {
  box-shadow: inset 3px 0 color-mix(in srgb, var(--shd-selected-ink) 64%, var(--shd-selected-fill)),
    inset 0 1px var(--shd-depth-glint),
    0 0 0 1px color-mix(in srgb, var(--shd-selected-fill) 58%, transparent),
    0 3px 5px -2px var(--shd-depth-shadow),
    0 9px 16px -6px var(--shd-depth-shadow),
    0 0 17px -8px var(--shd-selected-glow) !important;
}
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  [data-slot="sidebar"] nav button:has(> span):not([aria-current="page"]):hover,
  [data-slot="sidebar.workspaces"] [role="treeitem"]:hover {
    translate: 0 -1px;
    box-shadow: inset 2px 0 color-mix(in srgb, var(--dsw-alias-brand-primary) 42%, transparent),
      inset 0 1px var(--shd-depth-glint),
      0 4px 5px -3px var(--shd-depth-seam),
      0 10px 17px -7px var(--shd-depth-shadow) !important;
  }
  [data-slot="sidebar.workspaces"] [role="treeitem"][data-row-key^="workspace:"]:hover {
    box-shadow: inset 2px 0 var(--dsw-alias-brand-primary),
      inset 0 1px var(--shd-depth-glint),
      0 5px 8px -4px var(--shd-depth-seam),
      0 10px 17px -7px var(--shd-depth-shadow) !important;
  }
  [data-slot="sidebar.workspaces"] [role="treeitem"][aria-selected="true"]:hover {
    box-shadow: inset 3px 0 var(--shd-selected-ink),
      inset 0 1px var(--shd-depth-glint),
      0 5px 8px -3px var(--shd-depth-shadow),
      0 0 18px -7px var(--shd-selected-glow) !important;
  }
}
@media (prefers-reduced-motion: reduce) {
  [data-slot="sidebar"] nav button:has(> span),
  [data-slot="sidebar.session.action"] button,
  [data-slot="sidebar.workspaces"] [role="treeitem"] {
    transition: none;
    translate: none;
  }
}
/* ===== END SIDEBAR DEPTH EXPERIMENT ===== */

/* Selection fade: gradients cannot interpolate on an aria state change.
   Keep each row's base paint stable and fade an inert orange layer instead;
   neither row size nor the list's scroll geometry changes. */
[data-slot="sidebar"] nav button:has(> span),
[data-slot="sidebar.workspaces"] [role="treeitem"][aria-selected] {
  position: relative;
  isolation: isolate;
  background: var(--shd-depth-surface, var(--dsw-alias-bg-layer-1)) !important;
  transition: color 240ms ease-out, box-shadow 240ms ease-out,
    translate 180ms var(--shd-ease-out);
}
/* The shipped selected gradient used a higher-specificity !important rule;
   override its paint on BOTH kinds of card so only ::before carries orange. */
[data-slot="sidebar"] nav button:has(> span)[aria-current="page"],
[data-slot="sidebar.workspaces"] [role="treeitem"][aria-selected="true"] {
  background: var(--shd-depth-surface, var(--dsw-alias-bg-layer-1)) !important;
  box-shadow: inset 0 1px var(--shd-depth-glint),
    0 2px 3px -2px var(--shd-depth-seam),
    0 6px 12px -7px var(--shd-depth-shadow) !important;
}
[data-slot="sidebar"] nav button:has(> span)::before,
[data-slot="sidebar.workspaces"] [role="treeitem"][aria-selected]::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: repeating-linear-gradient(0deg, transparent 0 3px, rgba(255,255,255,0.08) 3px 4px),
    linear-gradient(100deg, color-mix(in srgb, var(--shd-selected-fill) 82%, #fff),
      var(--shd-selected-fill) 62%, color-mix(in srgb, var(--shd-selected-fill) 76%, #251d17));
  opacity: 0;
  box-shadow: inset 3px 0 0 color-mix(in srgb, var(--shd-selected-ink) 64%, var(--shd-selected-fill)),
    inset 0 1px rgba(255,255,255,0.36),
    0 0 0 1px color-mix(in srgb, var(--shd-selected-fill) 58%, transparent),
    0 0 17px -8px var(--shd-selected-glow);
  pointer-events: none;
  z-index: 0;
  transition: opacity 240ms ease-out;
}
[data-slot="sidebar"] nav button:has(> span) > *,
[data-slot="sidebar.workspaces"] [role="treeitem"][aria-selected] > * {
  position: relative;
  z-index: 1;
}

[data-slot="sidebar"] nav button[aria-current="page"]::before,
[data-slot="sidebar.workspaces"] [role="treeitem"][aria-selected="true"]::before {
  opacity: 1;
}
[data-slot="sidebar"] nav button[aria-current="page"],
[data-slot="sidebar.workspaces"] [role="treeitem"][aria-selected="true"] {
  color: var(--shd-selected-ink) !important;
}
/* Selected-row action glyphs stay dark and distinct on the orange card. Their
   hover plate uses exactly the row's orange, only at lower alpha; keep the
   button box and the row's own selection fade untouched. */
[data-slot="sidebar.workspaces"] [role="treeitem"][aria-selected="true"] > span:last-of-type button {
  color: var(--shd-selected-ink) !important;
}
[data-slot="sidebar.workspaces"] [role="treeitem"][aria-selected="true"] > span:last-of-type button svg {
  color: inherit !important;
}
[data-slot="sidebar.workspaces"] [role="treeitem"][aria-selected="true"] > span:last-of-type button:is(:hover, :focus-visible) {
  background: color-mix(in srgb, var(--shd-selected-fill) 35%, transparent) !important;
  box-shadow: inset 2px 0 var(--shd-selected-ink);
}
@media (prefers-reduced-motion: reduce) {
  [data-slot="sidebar"] nav button:has(> span),
  [data-slot="sidebar.workspaces"] [role="treeitem"][aria-selected],
  [data-slot="sidebar"] nav button:has(> span)::before,
  [data-slot="sidebar.workspaces"] [role="treeitem"][aria-selected]::before {
    transition: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  [data-slot="conversation.chat.node"] > *,
  [data-slot="settings.section"] > *,
  [data-slot="conversation.composer.bar"] > * {
    animation: none;
  }
  .shd-sweep,
  .shd-signal::after {
    animation: none;
  }
  .shd-boot-flash,
  .shd-boot-line {
    display: none;
  }
  .shd-flash {
    display: none;
  }
  button:not(:disabled):active,
  [role="button"]:not([aria-disabled="true"]):active {
    scale: 1;
  }
}

/* Transparency-sensitive readers keep the brackets and the readout but lose
   the two full-frame washes and the grid. */
@media (prefers-reduced-transparency: reduce) {
  .shd-scan,
  .shd-vignette,
  .shd-sweep,
  .shd-boot-flash {
    display: none;
  }
}
`;

    /** Frame-wide HUD overlay: map grid, scanlines, sweep, vignette, brackets, boot seam. */
    function HudFrame() {
      return h(
        'div',
        { className: 'shd-layer', 'aria-hidden': 'true' },
        h('div', { className: 'shd-grid' }),
        h('div', { className: 'shd-scan' }),
        h('div', { className: 'shd-sweep' }),
        h('div', { className: 'shd-vignette' }),
        h('div', { className: 'shd-ambient-glow' }),
        h('div', { className: 'shd-boot-flash' }),
        h('div', { className: 'shd-boot-line' }),
        h('div', { className: 'shd-corner shd-corner-tl' }),
        h('div', { className: 'shd-corner shd-corner-tr' }),
        h('div', { className: 'shd-corner shd-corner-bl' }),
        h('div', { className: 'shd-corner shd-corner-br' }),
      );
    }

    /** Tick ladder with a scanning highlight, seated under the composer card. */
    function SignalReadout() {
      const ticks = [];
      for (let index = 0; index < 14; index += 1) {
        ticks.push(h('span', { key: index, className: 'shd-tick' }));
      }
      return h(
        'div',
        { className: 'shd-dock', 'aria-hidden': 'true' },
        h('span', { className: 'shd-rule' }),
        h('span', { className: 'shd-signal' }, ticks),
        h('span', { className: 'shd-rule' }),
      );
    }

    /** Previous running flags per Session, so only a real stop raises the cue. */
    let lastStatuses = null;
    let flashSeq = 0;

    /** True unless the window is minimized or hidden. Occlusion is not reported
     *  by the platform, so a visible-but-unfocused window still flashes: the cue
     *  belongs to "on this screen", not "holding focus". */
    function windowIsVisible() {
      if (typeof document === 'undefined') return false;
      return document.visibilityState !== 'hidden';
    }

    /** Flashes the frame when a Session stops; the corner window itself is the
     *  Host half's desktop window (notify.ps1), not an in-page replica. */
    function MissionComplete(props) {
      const useSessionStatus = props.useSessionStatus;
      if (typeof useSessionStatus !== 'function') return null;
      return h(StatusWatcher, { useSessionStatus });
    }

    function StatusWatcher(props) {
      const statuses = props.useSessionStatus((map) => map);
      const [flash, setFlash] = React.useState(0);
      React.useEffect(() => {
        if (statuses === undefined || statuses === null) return;
        if (lastStatuses === null) {
          lastStatuses = statuses;
          return;
        }
        let completed = false;
        for (const [id, next] of statuses) {
          const before = lastStatuses.get(id);
          if (before !== undefined && before.running === true && next.running === false && next.pendingInteraction === undefined) {
            completed = true;
            break;
          }
        }
        lastStatuses = statuses;
        if (!completed) return;
        // The desktop window always fires; the in-interface flash only needs the
        // window to be on screen, not to hold focus.
        if (!windowIsVisible()) return;
        flashSeq += 1;
        setFlash(flashSeq);
      }, [statuses]);
      React.useEffect(() => {
        if (flash === 0) return undefined;
        const timer = setTimeout(() => setFlash(0), 2100);
        return () => clearTimeout(timer);
      }, [flash]);
      if (flash === 0) return null;
      return h('div', { className: 'shd-flash', key: 'flash' + flash, 'aria-hidden': 'true' },
        h('div', { className: 'shd-scan-carrier' },
          h('svg', { className: 'shd-scan-wave', viewBox: '0 0 1200 26', preserveAspectRatio: 'none', 'aria-hidden': 'true' },
            h('path', { d: 'M0 13 H1200' }),
            h('path', { d: 'M0 15 H1200' }))),
        h('div', { className: 'shd-completion-text', 'data-text': '任务结束' }, '任务结束'));
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ctx.effect(() => {
          const selector = 'style[data-plugin-css="@local/overdrive-skin/skin.css"]';
          for (const stale of document.head.querySelectorAll(selector)) {
            stale.remove();
          }
          const tag = document.createElement('style');
          tag.dataset.plugin = '@local/overdrive-skin';
          tag.dataset.pluginCss = '@local/overdrive-skin/skin.css';
          tag.textContent = CSS;
          document.head.appendChild(tag);
          return () => {
            tag.remove();
          };
        }, 'overdrive: skin stylesheet');

        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay',
          id: 'overdrive-frame',
          order: -100,
        }, HudFrame));

        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay',
          id: 'overdrive-completion',
          order: 50,
        }, MissionComplete));

        ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
          name: 'conversation.composer.dock',
          id: 'overdrive-meter',
          order: 40,
        }, SignalReadout));
      },
    };
  },
});
