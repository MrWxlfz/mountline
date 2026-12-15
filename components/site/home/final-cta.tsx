import { site } from "@/content/site"
import { Contours, HearSam, TrySam } from "./hero"

export function FinalCta() {
  return (
    <section className="closing rv">
      <Contours />
      <h2>{site.sam.closing}</h2>
      <div className="btns"><HearSam /><TrySam /></div>
    </section>
  )
}
