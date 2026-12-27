export const assets = {
  puckAngle: "/assets/sense-puck-angle.png",
  puckTop: "/assets/sense-puck-top.png",
  puckPort: "/assets/sense-puck-port.png",
  explodedConcept: "/assets/sense-exploded-concept.jpg",
  onWasher: "/assets/sense-on-washer.jpg",
  onPetFood: "/assets/sense-on-pet-food.jpg",
  onMailbox: "/assets/sense-on-mailbox.jpg",
} as const

export const assetProvenance = {
  origin:
    "Puck views are founder renders with the studio background removed. Both full-object renders are three-quarter views. The port close-up fades at the top because the source frame crops the puck. The washing-machine photograph stays as the attach example. Other object photographs and the exploded view remain conceptual stand-ins. None of these are photographs of shipped hardware.",
  replace:
    "Replace files in public/assets using the same names, or update lib/assets.ts. A founder .glb can replace components/product-canvas.tsx.",
} as const
