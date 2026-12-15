import { Wordmark } from "@/components/brand/wordmark"
import { site } from "@/content/site"

export function FinalCta() {
  const { story, sam, websites } = site
  return (
    <section className="band forest closing">
      <div className="wrap">
        <p className="closing-mark"><Wordmark /></p>
        <h2>{story.closeBefore}<br />{story.closeAfter}<em>{story.closeEm}</em></h2>
        <div className="btns">
          <a className="btn btn-sam btn-lg hit" href="/receptionist#contact">{sam.try}</a>
          <a className="btn btn-ghost btn-lg hit" href="/websites">{websites.see}</a>
        </div>
      </div>
    </section>
  )
}
