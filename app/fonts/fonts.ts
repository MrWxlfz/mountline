import localFont from "next/font/local"

/**
 * Only inside the Oak & Ember example mockups. Self-hosted copies of Google's latin files with the
 * optical-size axis at weight 500 (next/font/google can't request opsz without the full weight
 * range), so big headlines and tiny labels get the same cuts as the design reference.
 */
export const fraunces = localFont({
  src: [
    { path: "./fraunces-500.woff2", weight: "500", style: "normal" },
    { path: "./fraunces-500-italic.woff2", weight: "500", style: "italic" },
  ],
  variable: "--font-fraunces",
  display: "swap",
  preload: false,
  fallback: ["Georgia", "Times New Roman", "serif"],
})
