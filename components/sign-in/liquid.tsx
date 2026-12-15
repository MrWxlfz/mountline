import "./liquid.css"

export function LiquidBackdrop() {
  return (
    <div className="liquid" aria-hidden="true">
      <span className="liquid-blob a" />
      <span className="liquid-blob b" />
      <span className="liquid-blob c" />
      <span className="liquid-blob d" />
    </div>
  )
}
