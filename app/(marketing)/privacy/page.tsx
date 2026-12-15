import { PublicPage, pageMetadata } from "@/components/site/public-page"
import { mailtoHref, site } from "@/content/site"

const { privacy } = site
export const metadata = pageMetadata("/privacy", privacy.title, privacy.sections[0].join(" "))

export default function PrivacyPage() {
  return (
    <PublicPage>
      <div className="privacy grid-12 split">
        <h1>{privacy.title}</h1>
        <div>
          {privacy.sections.map(([heading, text]) => {
            const [before, after] = text.split(site.contact.email)
            return (
              <section key={heading}>
                <h2>{heading}</h2>
                <p>{before}{after !== undefined && <><a className="text-link hit" href={mailtoHref}>{site.contact.email}</a>{after}</>}</p>
              </section>
            )
          })}
        </div>
      </div>
    </PublicPage>
  )
}
