import { cn } from "@/lib/utils"

/**
 * The liquid purple, red, and black wash behind sign-in.
 * `wash` is the quieter crop for a header or a live card.
 */
export function Aurora({ wash = false, className }: { wash?: boolean; className?: string }) {
  return (
    <div className={cn("ml-aurora", wash && "is-wash", className)} aria-hidden="true">
      <span className="a" />
      <span className="b" />
      <span className="c" />
    </div>
  )
}
