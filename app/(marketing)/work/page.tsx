import Image from "next/image"
import { ArrowUpRight } from "lucide-react"
import { OtherConcepts } from "@/components/mountline/services"
import { PublicPage, pageMetadata } from "@/components/site/public-page"
import { site } from "@/content/site"

const { brand } = site
export const metadata = pageMetadata("/work", "My work", brand.workLead)

function Project({ id, title, detail, href }: { id: string; title: string; detail: string; href: string }) {
  return <a className="projectLink" href={href}>
    <span className="portfolioImage">
      <Image src={`/work-previews/${id}.webp`} width={1280} height={820} unoptimized alt="" />
    </span>
    <strong>{title}<ArrowUpRight size={20} /></strong><small>{detail}</small>
  </a>
}

export default function WorkPage() {
  return <PublicPage active="work">
    <div className="journal bound">
      <div className="featureCopy">
        <span className="miniLabel">Mountline projects</span>
        <h1>{brand.workTitle}</h1>
        <p>{brand.workLead}</p>
      </div>
      <div className="portfolioPair">
        <Project id="sam" title="Meet Sam" detail="Product website · Interactive call walkthrough" href="/receptionist" />
        <Project id="inbox" title="Mountline call inbox" detail="Client application · Sample workspace with fictional calls" href="/sample/calls/maya" />
      </div>
      <div className="featureCopy chapter">
        <h2>Concept websites</h2>
        <p>I built these examples to show how a site can fit a particular trade. The content and booking flows are illustrative. These are independent concepts, without client endorsements.</p>
      </div>
      <div className="conceptGrid">
        {brand.concepts.map(([id,title,industry]) =>
          <Project key={id} id={id} title={title} detail={industry + " · Concept"} href={"/work/" + id} />
        )}
      </div>
      <div className="featureCopy chapter">
        <h2>More concepts</h2>
        <OtherConcepts />
      </div>
    </div>
    <aside className="secondService bound">
      <h2>Have a project in mind?</h2>
      <a className="action" href="/contact?interest=website">Talk to me <ArrowUpRight size={17} /></a>
    </aside>
  </PublicPage>
}
