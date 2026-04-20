/**
 * Theme tokens — the single source of truth for all MCP semantic token values.
 *
 * Every key in McpUiStyleVariableKey must be present in both lightTokens and
 * darkTokens. The TypeScript compiler enforces this: if the SDK adds a new key,
 * the build breaks until both maps are updated.
 *
 * Values are applied to :root via style.setProperty() before first paint
 * (see renderer.tsx). main.css only registers the variable names for Tailwind
 * class generation — it does NOT define values.
 *
 * These tokens serve two purposes:
 *  1. Dynamo desktop — applied to :root per resolved theme.
 *  2. MCP apps — encoded as light-dark() in hostContext.styles.variables.
 */
import type {
  McpUiHostStyles,
  McpUiStyleVariableKey,
  McpUiStyles,
} from '@modelcontextprotocol/ext-apps/app-bridge';

type ThemeTokens = Record<McpUiStyleVariableKey, string>;

// Subset of keys that are the same across both themes.
type BaseTokenKey = Extract<
  McpUiStyleVariableKey,
  `--font-${string}` | `--border-radius-${string}` | `--border-width-${string}`
>;

type ColorTokenKey = Exclude<McpUiStyleVariableKey, BaseTokenKey>;

// ---------------------------------------------------------------------------
// Base tokens — shared across light and dark themes
// ---------------------------------------------------------------------------
const baseTokens: Pick<ThemeTokens, BaseTokenKey> = {
  // Typography — families
  '--font-sans': "'Cash Sans', sans-serif",
  '--font-mono': 'monospace',

  // Typography — weights
  '--font-weight-normal': '400',
  '--font-weight-medium': '500',
  '--font-weight-semibold': '600',
  '--font-weight-bold': '700',

  // Typography — text sizes
  '--font-text-xs-size': '0.75rem',
  '--font-text-sm-size': '0.875rem',
  '--font-text-md-size': '1rem',
  '--font-text-lg-size': '1.125rem',

  // Typography — heading sizes
  '--font-heading-xs-size': '1rem',
  '--font-heading-sm-size': '1.125rem',
  '--font-heading-md-size': '1.25rem',
  '--font-heading-lg-size': '1.5rem',
  '--font-heading-xl-size': '1.875rem',
  '--font-heading-2xl-size': '2.25rem',
  '--font-heading-3xl-size': '3rem',

  // Typography — text line heights
  '--font-text-xs-line-height': '1rem',
  '--font-text-sm-line-height': '1.25rem',
  '--font-text-md-line-height': '1.5rem',
  '--font-text-lg-line-height': '1.75rem',

  // Typography — heading line heights
  '--font-heading-xs-line-height': '1.5rem',
  '--font-heading-sm-line-height': '1.75rem',
  '--font-heading-md-line-height': '1.75rem',
  '--font-heading-lg-line-height': '2rem',
  '--font-heading-xl-line-height': '2.25rem',
  '--font-heading-2xl-line-height': '2.5rem',
  '--font-heading-3xl-line-height': '3.5rem',

  // Border radius
  '--border-radius-xs': '2px',
  '--border-radius-sm': '4px',
  '--border-radius-md': '8px',
  '--border-radius-lg': '12px',
  '--border-radius-xl': '16px',
  '--border-radius-full': '9999px',

  // Border width
  '--border-width-regular': '1px',
};

// Theme-specific color/shadow tokens only.
type ColorTokens = Pick<ThemeTokens, ColorTokenKey>;

// ---------------------------------------------------------------------------
// Light theme — colors & shadows
// ---------------------------------------------------------------------------
const lightColorTokens: ColorTokens = {
  // Backgrounds
  '--color-background-primary': '#ffffff',
  '--color-background-secondary': '#f4f6f7',
  '--color-background-tertiary': '#e3e6ea',
  '--color-background-inverse': '#000000',
  '--color-background-ghost': 'transparent',
  '--color-background-info': '#5c98f9',
  '--color-background-danger': '#f94b4b',
  '--color-background-success': '#91cb80',
  '--color-background-warning': '#fbcd44',
  '--color-background-disabled': '#e3e6ea',

  // Text
  '--color-text-primary': '#3f434b',
  '--color-text-secondary': '#878787',
  '--color-text-tertiary': '#a7b0b9',
  '--color-text-inverse': '#ffffff',
  '--color-text-ghost': '#878787',
  '--color-text-info': '#5c98f9',
  '--color-text-danger': '#f94b4b',
  '--color-text-success': '#91cb80',
  '--color-text-warning': '#fbcd44',
  '--color-text-disabled': '#cbd1d6',

  // Borders
  '--color-border-primary': '#e3e6ea',
  '--color-border-secondary': '#e3e6ea',
  '--color-border-tertiary': '#cbd1d6',
  '--color-border-inverse': '#000000',
  '--color-border-ghost': 'transparent',
  '--color-border-info': '#5c98f9',
  '--color-border-danger': '#f94b4b',
  '--color-border-success': '#91cb80',
  '--color-border-warning': '#fbcd44',
  '--color-border-disabled': '#e3e6ea',

  // Rings
  '--color-ring-primary': '#e3e6ea',
  '--color-ring-secondary': '#cbd1d6',
  '--color-ring-inverse': '#ffffff',
  '--color-ring-info': '#5c98f9',
  '--color-ring-danger': '#f94b4b',
  '--color-ring-success': '#91cb80',
  '--color-ring-warning': '#fbcd44',

  // Shadows
  '--shadow-hairline': '0 0 0 1px rgba(0, 0, 0, 0.05)',
  '--shadow-sm': '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  '--shadow-md': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)',
  '--shadow-lg': '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)',
  
  // God Tier Accents
  '--color-fuchsia-500': '#d946ef',
  '--color-cyan-500': '#06b6d4',
};

// ---------------------------------------------------------------------------
// Dark theme — colors & shadows
// ---------------------------------------------------------------------------
const darkColorTokens: ColorTokens = {
  // Backgrounds
  '--color-background-primary': '#0a0a0a',
  '--color-background-secondary': '#121212',
  '--color-background-tertiary': '#1a1a1a',
  '--color-background-inverse': '#ffffff',
  '--color-background-ghost': 'transparent',
  '--color-background-info': '#0070f3',
  '--color-background-danger': '#ef4444',
  '--color-background-success': '#00dfd8',
  '--color-background-warning': '#7928ca',
  '--color-background-disabled': '#1a1a1a',

  // Text
  '--color-text-primary': '#ffffff',
  '--color-text-secondary': '#a1a1aa',
  '--color-text-tertiary': '#71717a',
  '--color-text-inverse': '#000000',
  '--color-text-ghost': '#a1a1aa',
  '--color-text-info': '#0070f3',
  '--color-text-danger': '#ef4444',
  '--color-text-success': '#00dfd8',
  '--color-text-warning': '#7928ca',
  '--color-text-disabled': '#3f3f46',

  // Borders
  '--color-border-primary': '#1e1e1e',
  '--color-border-secondary': '#27272a',
  '--color-border-tertiary': '#3f3f46',
  '--color-border-inverse': '#ffffff',
  '--color-border-ghost': 'transparent',
  '--color-border-info': '#0070f3',
  '--color-border-danger': '#ef4444',
  '--color-border-success': '#00dfd8',
  '--color-border-warning': '#7928ca',
  '--color-border-disabled': '#1e1e1e',

  // Rings
  '--color-ring-primary': '#0070f3',
  '--color-ring-secondary': '#7928ca',
  '--color-ring-inverse': '#000000',
  '--color-ring-info': '#0070f3',
  '--color-ring-danger': '#ef4444',
  '--color-ring-success': '#00dfd8',
  '--color-ring-warning': '#7928ca',

  // Shadows (darker for dark mode)
  '--shadow-hairline': '0 0 0 1px rgba(255, 255, 255, 0.1)',
  '--shadow-sm': '0 1px 2px 0 rgba(0, 0, 0, 0.5)',
  '--shadow-md': '0 4px 6px -1px rgba(0, 0, 0, 0.7), 0 2px 4px -2px rgba(0, 0, 0, 0.5)',
  '--shadow-lg': '0 10px 15px -3px rgba(0, 0, 0, 0.8), 0 4px 6px -4px rgba(0, 0, 0, 0.5)',

  // God Tier Accents
  '--color-fuchsia-500': '#f0abfc',
  '--color-cyan-500': '#22d3ee',
};

// ---------------------------------------------------------------------------
// Cyber Punk theme — colors & shadows
// ---------------------------------------------------------------------------
const cyberpunkColorTokens: ColorTokens = {
  // Backgrounds
  '--color-background-primary': '#0d0221',
  '--color-background-secondary': '#1a0b2e',
  '--color-background-tertiary': '#240b36',
  '--color-background-inverse': '#00ffff',
  '--color-background-ghost': 'transparent',
  '--color-background-info': '#00ffff',
  '--color-background-danger': '#ff003c',
  '--color-background-success': '#39ff14',
  '--color-background-warning': '#f3ec19',
  '--color-background-disabled': '#240b36',

  // Text
  '--color-text-primary': '#ffffff',
  '--color-text-secondary': '#b026ff',
  '--color-text-tertiary': '#711c91',
  '--color-text-inverse': '#0d0221',
  '--color-text-ghost': '#b026ff',
  '--color-text-info': '#00ffff',
  '--color-text-danger': '#ff003c',
  '--color-text-success': '#39ff14',
  '--color-text-warning': '#f3ec19',
  '--color-text-disabled': '#4a1d6e',

  // Borders
  '--color-border-primary': '#ff00ff',
  '--color-border-secondary': '#b026ff',
  '--color-border-tertiary': '#711c91',
  '--color-border-inverse': '#00ffff',
  '--color-border-ghost': 'transparent',
  '--color-border-info': '#00ffff',
  '--color-border-danger': '#ff003c',
  '--color-border-success': '#39ff14',
  '--color-border-warning': '#f3ec19',
  '--color-border-disabled': '#240b36',

  // Rings
  '--color-ring-primary': '#ff00ff',
  '--color-ring-secondary': '#00ffff',
  '--color-ring-inverse': '#39ff14',
  '--color-ring-info': '#00ffff',
  '--color-ring-danger': '#ff003c',
  '--color-ring-success': '#39ff14',
  '--color-ring-warning': '#f3ec19',

  // Shadows (neon glows)
  '--shadow-hairline': '0 0 5px rgba(255, 0, 255, 0.3)',
  '--shadow-sm': '0 0 10px rgba(255, 0, 255, 0.2)',
  '--shadow-md': '0 0 20px rgba(255, 0, 255, 0.3), 0 0 40px rgba(0, 255, 255, 0.1)',
  '--shadow-lg': '0 0 30px rgba(255, 0, 255, 0.4), 0 0 60px rgba(0, 255, 255, 0.2)',

  // God Tier Accents
  '--color-fuchsia-500': '#ff00ff',
  '--color-cyan-500': '#00ffff',
};

// ---------------------------------------------------------------------------
// Merged token maps — used by applyThemeTokens() and buildMcpHostStyles()
// ---------------------------------------------------------------------------
export const lightTokens: ThemeTokens = { ...baseTokens, ...lightColorTokens };
export const darkTokens: ThemeTokens = { ...baseTokens, ...darkColorTokens };
export const cyberpunkTokens: ThemeTokens = { ...baseTokens, ...cyberpunkColorTokens };

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

// @font-face rules passed to MCP apps so sandboxed iframes can load host fonts.
const HOST_FONT_CSS = `
@font-face {
  font-family: 'Cash Sans';
  src: url(https://cash-f.squarecdn.com/static/fonts/cashsans/woff2/CashSans-Light.woff2) format('woff2'),
       url(https://cash-f.squarecdn.com/static/fonts/cashsans/woff/CashSans-Light.woff) format('woff');
  font-weight: 300;
  font-style: normal;
}
@font-face {
  font-family: 'Cash Sans';
  src: url(https://cash-f.squarecdn.com/static/fonts/cashsans/woff2/CashSans-Regular.woff2) format('woff2'),
       url(https://cash-f.squarecdn.com/static/fonts/cashsans/woff/CashSans-Regular.woff) format('woff');
  font-weight: 400;
  font-style: normal;
}
@font-face {
  font-family: 'Cash Sans';
  src: url(https://cash-f.squarecdn.com/static/fonts/cashsans/woff2/CashSans-Medium.woff2) format('woff2'),
       url(https://cash-f.squarecdn.com/static/fonts/cashsans/woff/CashSans-Medium.woff) format('woff');
  font-weight: 500;
  font-style: normal;
}
@font-face {
  font-family: 'Cash Sans';
  src: url(https://cash-f.squarecdn.com/static/fonts/cashsans/woff2/CashSans-Bold.woff2) format('woff2'),
       url(https://cash-f.squarecdn.com/static/fonts/cashsans/woff/CashSans-Bold.woff) format('woff');
  font-weight: 700;
  font-style: normal;
}
`.trim();

/**
 * Build the McpUiHostStyles object for MCP apps.
 * Color keys use light-dark() so a single payload works for both themes.
 * Non-color keys (fonts, radii, shadows) use plain values from baseTokens
 * (or light as the default when values differ, e.g. shadows).
 * css.fonts provides @font-face rules so sandboxed apps can load host fonts.
 */
export function buildMcpHostStyles(): McpUiHostStyles {
  const variables: McpUiStyles = {} as McpUiStyles;
  for (const key of Object.keys(lightTokens) as McpUiStyleVariableKey[]) {
    const light = lightTokens[key];
    const dark = darkTokens[key];
    if (key.startsWith('--color-')) {
      variables[key] = `light-dark(${light}, ${dark})`;
    } else {
      variables[key] = light;
    }
  }
  return { variables, css: { fonts: HOST_FONT_CSS } };
}

export type ResolvedTheme = 'light' | 'dark' | 'cyberpunk';

/**
 * Resolve the current theme from localStorage / system preference.
 */
export function getResolvedTheme(): ResolvedTheme {
  const useSystem = localStorage.getItem('use_system_theme') !== 'false';
  if (useSystem) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  const theme = localStorage.getItem('theme') as ResolvedTheme;
  return ['light', 'dark', 'cyberpunk'].includes(theme) ? theme : 'light';
}

/**
 * Apply theme tokens to the document root as CSS custom properties.
 * When called without an argument, resolves the theme from localStorage.
 */
export function applyThemeTokens(theme?: ResolvedTheme): void {
  const resolved = theme ?? getResolvedTheme();
  let tokens: ThemeTokens;

  switch (resolved) {
    case 'dark':
      tokens = darkTokens;
      break;
    case 'cyberpunk':
      tokens = cyberpunkTokens;
      break;
    case 'light':
    default:
      tokens = lightTokens;
      break;
  }

  const root = document.documentElement;
  for (const [key, value] of Object.entries(tokens)) {
    root.style.setProperty(key, value);
  }
}

