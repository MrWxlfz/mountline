export const assets = {
  heroPuck: "/assets/sense-hero-puck.jpg",
  materialCloseup: "/assets/sense-material-closeup.jpg",
  explodedConcept: "/assets/sense-exploded-concept.jpg",
  onWasher: "/assets/sense-on-washer.jpg",
  onPetFood: "/assets/sense-on-pet-food.jpg",
  onMailbox: "/assets/sense-on-mailbox.jpg",
} as const

export const assetProvenance = {
  origin: "Original conceptual renders generated for this concept site. Not photographs of shipped hardware.",
  replace:
    "Replace files in public/assets using the same names, or update lib/assets.ts. A founder .glb can replace components/product-canvas.tsx.",
} as const
