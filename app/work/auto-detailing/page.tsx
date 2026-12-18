import type { Metadata } from "next"
import { AutoDetailingDemo } from "./auto-detailing-demo"

export const metadata: Metadata = {
  title: "Summit Auto Detail Concept | Mountline",
  description:
    "A premium sample website direction for a fictional mobile auto detailing business serving DFW. Created by Mountline.",
}

export default function AutoDetailingDemoPage() {
  return <AutoDetailingDemo />
}
