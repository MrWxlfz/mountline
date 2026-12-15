import { site } from "@/content/site"
import { EarlyAccess, HearSam, TrySam } from "./hero"

export function FinalCta() {
  return (
    <section className="closing rv">
      <div><EarlyAccess /><h2>{site.sam.closing}</h2></div>
      <div className="btns"><HearSam /><TrySam /></div>
    </section>
  )
}
