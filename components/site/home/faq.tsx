import { site } from "@/content/site"

const homeQuestions = [site.sam.faq[0], site.sam.faq[4], [site.websiteQuestion, site.websiteAnswer], site.websites.faq[6]] as const

export function Faq({ page }: { page: "home" | "sam" | "websites" }) {
  const questions = page === "home" ? homeQuestions : page === "sam" ? site.sam.faq : site.websites.faq
  return (
    <section className="sf-section" id="faq">
      <div className="sf-wrap">
        <div className="rv">
          <h2>{site.faq}</h2>
          {page === "home" && <p className="sf-note"><a className="sf-text sf-hit" href="/receptionist#faq">{site.allQuestions}</a></p>}
        </div>
        <div className="sf-faq rv">
          {questions.map(([question, answer], i) => {
            const [before, after] = answer.split("/privacy")
            return (
              <details key={question} open={i === 0}>
                <summary>{question}</summary>
                <p>{before}{after !== undefined && <><a className="sf-text sf-hit" href="/privacy">/privacy</a>{after}</>}</p>
              </details>
            )
          })}
        </div>
      </div>
    </section>
  )
}
