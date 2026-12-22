import Link from "next/link"
import { BrandPage } from "@/components/mountline/marketing"

export default function NotFound() {
  return <BrandPage track={false}>
    <section className="documentPage bound">
      <div className="featureCopy">
        <span className="miniLabel">404</span>
        <h1>I can’t find that page.</h1>
        <p>The link may have changed. You can start from the homepage or contact me for help.</p>
        <div className="heroChoices"><Link className="action" href="/">Back to Mountline</Link><a className="textLink" href="/contact">Contact me</a></div>
      </div>
    </section>
  </BrandPage>
}
