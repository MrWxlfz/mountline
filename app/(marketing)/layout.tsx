import type { Viewport } from "next"

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#fffcfb",
  viewportFit: "cover",
}

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return children
}
