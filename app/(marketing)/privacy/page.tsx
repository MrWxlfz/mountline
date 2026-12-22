import { PublicPage, pageMetadata } from "@/components/site/public-page"
import { mailtoHref, site } from "@/content/site"

const { privacy } = site
export const metadata = pageMetadata("/privacy", privacy.title, privacy.sections[0].join(" "))

export default function PrivacyPage() {
  return (
    <PublicPage>
      <div className="documentPage bound">
        <div className="documentContent">
          <h1>{privacy.title}</h1>
          {privacy.sections.map(([heading, text]) => {
            const [before, after] = text.split(site.contact.email)
            return (
              <section key={heading} className="sf-follow">
                <h2 className="sf-subhead">{heading.replace(/:$/, "")}</h2>
                <p className="sf-copy">{before}{after !== undefined && <><a className="sf-text sf-hit" href={mailtoHref}>{site.contact.email}</a>{after}</>}</p>
              </section>
            )
          })}
        </div>
      </div>
    </PublicPage>
  )
}
