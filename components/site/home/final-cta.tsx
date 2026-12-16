import { Aurora } from "@/components/surface/aurora"
import { Wordmark } from "@/components/brand/wordmark"
import { site } from "@/content/site"

export function FinalCta() {
  const { story, sam, websites } = site
  return (
    <section className="sf-close">
      <Aurora wash />
      <div className="sf-wrap">
        <p className="logo"><Wordmark /></p>
        <h2>{story.closeBefore}<br />{story.closeAfter}<em>{story.closeEm}</em></h2>
        <div className="sf-actions">
          <a className="sf-btn sf-hit" href="/receptionist#contact">{sam.try}</a>
          <a className="sf-btn sf-btn-quiet sf-hit" href="/websites">{websites.see}</a>
        </div>
      </div>
    </section>
  )
}
