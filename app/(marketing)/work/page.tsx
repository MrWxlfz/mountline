import Image from "next/image"
import { OtherConcepts } from "@/components/mountline/services"
import { PublicPage, pageMetadata } from "@/components/site/public-page"
import { site } from "@/content/site"

const { brand } = site
export const metadata = pageMetadata("/work", "My work", brand.workLead)

function Project({ id, title, detail, href }: { id: string; title: string; detail: string; href: string }) {
  return <a className="projectLink" href={href}>
    <span className="portfolioImage">
      <Image src={`/work-previews/${id}.webp`} width={1280} height={820} unoptimized alt={`${title} preview`} />
    </span>
    <strong>{title}</strong>
    <small>{detail}</small>
  </a>
}

export default function WorkPage() {
  return <PublicPage active="work">
    <div className="journal bound">
      <div className="featureCopy">
        <h1>Tools I built,<br /><span>and concept sites.</span></h1>
        <p>{brand.workLead}</p>
      </div>
      <div className="workLead">
        <Project id="sam" title="Meet Sam" detail="Product website with an interactive call walkthrough" href="/receptionist" />
        <Project id="inbox" title="Mountline call inbox" detail="Sample workspace with fictional calls" href="/sample/calls/maya" />
      </div>
      <div className="featureCopy chapter">
        <h2>Concept websites</h2>
        <p>I built these examples to show how a site can fit a particular trade. The content and booking flows are illustrative. These are independent concepts, without client endorsements.</p>
      </div>
      <div className="conceptList">
        {brand.concepts.map(([id, title, industry]) =>
          <a key={id} className="conceptRow" href={"/work/" + id}>
            <span className="portfolioImage">
              <Image src={`/work-previews/${id}.webp`} width={1280} height={820} unoptimized alt={`${title} concept preview`} />
            </span>
            <span>
              <strong>{title}</strong>
              <small>{industry} · Concept</small>
            </span>
          </a>
        )}
      </div>
      <div className="featureCopy chapter">
        <h2>More concepts</h2>
        <OtherConcepts />
      </div>
    </div>
    <aside className="secondService bound">
      <h2>Have a project in mind?</h2>
      <a className="action" href="/contact?interest=website">Talk to me</a>
    </aside>
  </PublicPage>
}
