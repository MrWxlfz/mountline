import { PlusIcon } from "@/components/site/icons"
import { site } from "@/content/site"
import { EarlyAccess } from "./hero"

const homeQuestions = [site.sam.faq[0], site.sam.faq[4], [site.websiteQuestion, site.websiteAnswer], site.websites.faq[6]] as const

export function Faq({ page }: { page: "home" | "sam" | "websites" }) {
  const questions = page === "home" ? homeQuestions : page === "sam" ? site.sam.faq : site.websites.faq
  return (
    <section className="block-space split grid-12 rv" id="faq">
      <div>
        {page !== "websites" && <EarlyAccess />}
        <h2>{site.faq}</h2>
        {page === "home" && <a className="text-link hit" href="/receptionist#faq">{site.allQuestions}</a>}
      </div>
      <div className="qs">
        {questions.map(([question, answer], i) => {
          const [before, after] = answer.split("/privacy")
          return (
            <details key={question} open={i === 0}>
              <summary>{question}<PlusIcon /></summary>
              <p>{before}{after !== undefined && <><a className="text-link" href="/privacy">/privacy</a>{after}</>}</p>
            </details>
          )
        })}
      </div>
    </section>
  )
}
