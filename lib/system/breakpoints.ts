/** JS mirror of DESIGN.md §3. CSS queries live in styles/tokens.css. */

export const breakpoints = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
} as const

export type Breakpoint = keyof typeof breakpoints

export function minWidth(name: Breakpoint) {
  return `(min-width: ${breakpoints[name]}px)`
}
