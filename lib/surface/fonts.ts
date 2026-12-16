import { Geist, Geist_Mono } from "next/font/google"

/**
 * The surface type. The owner app uses it now. A later page can use the same
 * variables (`--ml-sans`, `--ml-mono`) without loading a second face.
 */
export const surfaceSans = Geist({
  subsets: ["latin"],
  display: "swap",
  variable: "--ml-sans",
})

export const surfaceMono = Geist_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--ml-mono",
})
