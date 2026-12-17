"use client"

import { useEffect, useRef } from "react"

// A cross-section of two overlapping ridges. Each line is a different moment in
// the wave. Keep the fibers continuous at mobile sizes and on high-DPI displays.
function paint(canvas: HTMLCanvasElement, stage: number, ink: boolean) {
  const rect = canvas.getBoundingClientRect()
  const scale = Math.min(2, window.devicePixelRatio)
  if (!rect.width || !rect.height) return
  canvas.width = Math.round(rect.width * scale)
  canvas.height = Math.round(rect.height * scale)
  const ctx = canvas.getContext("2d")
  if (!ctx) return
  ctx.scale(canvas.width / 960, canvas.height / 550)
  const gradient = ctx.createLinearGradient(0, 0, 960, 0)
  const stops: [number, string][] = ink ? [
    [0, "#6243be00"], [.15, "#7542cd"], [.31, "#6933bb"], [.46, "#9342c1"],
    [.57, "#af4398"], [.67, "#b42164"], [.80, "#ee526e"], [1, "#eb673b00"],
  ] : [
    [0, "#4d36af00"], [.15, "#8052ff"], [.31, "#bc89ff"], [.46, "#9a57fe"],
    [.57, "#f2acff"], [.67, "#fe97db"], [.80, "#fe477a"], [1, "#fe404900"],
  ]
  for (const [stop, color] of stops) gradient.addColorStop(stop, color)
  ctx.strokeStyle = gradient
  ctx.globalCompositeOperation = ink ? "source-over" : "lighter"
  const bump = (x: number, center: number, width: number) => Math.exp(-(((x - center) / width) ** 2))
  for (let layer = 0; layer < 3; layer++) {
    const count = layer === 0 ? 95 : 55
    for (let row = 0; row <= count; row++) {
      const t = row / count
      ctx.lineWidth = row % 8 === 0 ? 1.8 : 1.03
      ctx.globalAlpha = (.22 + .37 * (1 - t) ** 2) * (layer === 0 ? 1 : .65)
      ctx.beginPath()
      for (let x = 0; x <= 960; x += 3) {
        const u = x / 960
        const a = (u - .07 * (stage - 1)) * Math.PI * 2
        const spread = Math.sin(u * Math.PI) ** 2
        const depth = t * Math.PI
        let y = 314 + Math.sin(6 * a - depth) * 3
        if (layer === 0) {
          y += 135 * t * spread
          y -= (175 - t * 92) * bump(u, .33 + t * .17, .098 + t * .05)
          y -= (250 - t * 110) * bump(u, .625 - .1 * t, .085 + t * .045)
          y += 46 * Math.sin(2.4 * a + depth * 1.2) * spread
        } else if (layer === 1) {
          y += (130 * t - 24) * spread
          y += 104 * Math.sin(2.38 * a + 2.7 + depth * 1.25) * spread
          y -= 72 * bump(u, .72 + .1 * t, .1)
        } else {
          y += (45 + 40 * t) * Math.sin(a * 2 - depth) * Math.sin(Math.PI * u)
          y -= 135 * bump(u, .47 + .18 * t, .125)
          y += 70 * t * spread
        }
        ctx.lineTo(x, y)
      }
      ctx.stroke()
    }
  }
}

export function Ridge({ stage = 1, ink = false }: { stage?: number; ink?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const observer = new ResizeObserver(() => paint(canvas, stage, ink))
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [stage, ink])
  return <div className="ridge" aria-hidden="true"><canvas key={stage} ref={ref} /></div>
}
