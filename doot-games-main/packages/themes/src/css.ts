/**
 * Turn theme tokens into CSS. The TypeScript token objects are the single
 * source of truth; `themes.css` is generated from `allThemesCss()`. The
 * `ThemeProvider` component can also apply `themeToCssVars` inline.
 */
import { themeList } from './registry'
import { FONT_TOKENS, TOKEN_TO_CSS_VAR, type Theme, type ThemeTokens } from './tokens'

/** `{ '--bg': '#FBF1E4', ... }`, suitable for an inline `style` binding. */
export function themeToCssVars(tokens: ThemeTokens): Record<string, string> {
  const out: Record<string, string> = {}
  for (const key of Object.keys(TOKEN_TO_CSS_VAR) as Array<keyof ThemeTokens>) {
    out[TOKEN_TO_CSS_VAR[key]] = tokens[key]
  }
  return out
}

function declarationBlock(vars: Record<string, string>): string {
  return Object.entries(vars)
    .map(([name, value]) => `  ${name}: ${value};`)
    .join('\n')
}

/** A single `[data-theme="id"] { … }` rule. */
export function themeRuleCss(theme: Theme): string {
  return `[data-theme="${theme.id}"] {\n${declarationBlock(themeToCssVars(theme.tokens))}\n}`
}

const DOOT_SNOW_CSS = `:root[data-theme="doot"]::before {
  content: '';
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 9500;
  opacity: 0.55;
  background-image:
    radial-gradient(2.5px 2.5px at 25px 35px, #ffffff 70%, transparent 100%),
    radial-gradient(3px 3px at 105px 130px, #ffffff 70%, transparent 100%),
    radial-gradient(2px 2px at 180px 75px, #fff8e7 70%, transparent 100%),
    radial-gradient(2.5px 2.5px at 250px 190px, #ffffff 70%, transparent 100%),
    radial-gradient(1.5px 1.5px at 310px 45px, #ffffff 70%, transparent 100%);
  background-size:
    340px 260px,
    300px 300px,
    260px 220px,
    360px 280px,
    240px 200px;
  animation: doot-snowfall 18s linear infinite;
}

@keyframes doot-snowfall {
  0% {
    background-position: 0 0, 0 0, 0 0, 0 0, 0 0;
  }
  100% {
    background-position:
      340px 520px,
      -300px 600px,
      260px 440px,
      -360px 560px,
      240px 400px;
  }
}

@media (prefers-reduced-motion: reduce) {
  :root[data-theme="doot"]::before {
    animation: none;
  }
}`

/** The full stylesheet: `:root` font tokens plus every theme rule. */
export function allThemesCss(): string {
  const root = `:root {\n${declarationBlock({ ...FONT_TOKENS })}\n}`
  const dark = themeList
    .filter((t) => t.dark)
    .map((t) => `[data-theme="${t.id}"] { color-scheme: dark; }`)
    .join('\n')
  return [root, ...themeList.map(themeRuleCss), dark, DOOT_SNOW_CSS].join('\n\n')
}
