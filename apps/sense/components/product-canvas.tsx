"use client"

import { useEffect, useRef, useState } from "react"
import * as THREE from "three"

type ProductCanvasProps = {
  exploded?: boolean
  label: string
}

export function ProductCanvas({ exploded = false, label }: ProductCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      queueMicrotask(() => setFailed(true))
      return
    }

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 40)
    camera.position.set(exploded ? 4.8 : 2.4, exploded ? 2.6 : 1.7, exploded ? 6.2 : 3.1)
    camera.lookAt(0, exploded ? 0.12 : 0, 0)

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    host.appendChild(renderer.domElement)

    const ceramic = new THREE.MeshStandardMaterial({
      color: "#f4f1ea",
      roughness: 0.62,
      metalness: 0.04,
    })
    const metal = new THREE.MeshStandardMaterial({
      color: "#b7b1a6",
      roughness: 0.35,
      metalness: 0.55,
    })
    const brass = new THREE.MeshStandardMaterial({
      color: "#8d6a3b",
      roughness: 0.4,
      metalness: 0.3,
      emissive: "#8d6a3b",
      emissiveIntensity: 0.25,
    })

    const group = new THREE.Group()
    const body = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.28, 72), ceramic)
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.035, 12, 72), ceramic)
    lip.rotation.x = Math.PI / 2
    lip.position.y = 0.12
    const mount = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.96, 0.06, 72), metal)
    mount.position.y = -0.17
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 16), brass)
    led.position.set(0, 0.15, 0)
    const port = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.04), metal)
    port.position.set(0, -0.02, 1.0)

    const internals = new THREE.Mesh(
      new THREE.CylinderGeometry(0.72, 0.72, 0.05, 48),
      new THREE.MeshStandardMaterial({ color: "#d9d3c7", roughness: 0.7, metalness: 0.1 }),
    )
    const cell = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.08, 32), metal)

    group.add(body, lip, mount, led, port)
    if (exploded) {
      body.position.y = 0.95
      lip.position.y = 1.12
      internals.position.y = 0.38
      cell.position.y = -0.18
      mount.position.y = -0.78
      port.position.y = 0.93
      group.add(internals, cell)
    }
    scene.add(group)

    scene.add(new THREE.AmbientLight("#fff7ea", 0.85))
    const key = new THREE.DirectionalLight("#fffaf2", 1.35)
    key.position.set(2.4, 3.2, 2.2)
    scene.add(key)
    const fill = new THREE.DirectionalLight("#e7e0d2", 0.45)
    fill.position.set(-2.2, 1.2, -1.4)
    scene.add(fill)

    let dragging = false
    let lastX = 0
    let yaw = 0.4
    let raf = 0

    const resize = () => {
      const width = host.clientWidth
      const height = host.clientHeight
      renderer.setSize(width, height, false)
      camera.aspect = width / Math.max(height, 1)
      camera.updateProjectionMatrix()
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(host)

    const onPointerDown = (event: PointerEvent) => {
      dragging = true
      lastX = event.clientX
      host.setPointerCapture(event.pointerId)
    }
    const onPointerMove = (event: PointerEvent) => {
      if (!dragging) return
      yaw += (event.clientX - lastX) * 0.008
      lastX = event.clientX
    }
    const onPointerUp = () => {
      dragging = false
    }
    host.addEventListener("pointerdown", onPointerDown)
    host.addEventListener("pointermove", onPointerMove)
    host.addEventListener("pointerup", onPointerUp)

    const tick = () => {
      if (!reduce && !dragging) yaw += 0.003
      group.rotation.y = yaw
      renderer.render(scene, camera)
      raf = window.requestAnimationFrame(tick)
    }
    tick()

    return () => {
      window.cancelAnimationFrame(raf)
      observer.disconnect()
      host.removeEventListener("pointerdown", onPointerDown)
      host.removeEventListener("pointermove", onPointerMove)
      host.removeEventListener("pointerup", onPointerUp)
      renderer.dispose()
      ceramic.dispose()
      metal.dispose()
      brass.dispose()
      host.replaceChildren()
    }
  }, [exploded])

  if (failed) {
    return (
      <p className="note" role="status">
        The interactive model could not start. The conceptual photograph remains available.
      </p>
    )
  }

  return (
    <div
      ref={hostRef}
      className="product-canvas"
      role="img"
      aria-label={label}
      tabIndex={0}
    />
  )
}
