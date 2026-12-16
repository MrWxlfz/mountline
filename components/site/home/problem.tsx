import { site } from "@/content/site"

export function Problem() {
  const { story } = site
  return (
    <section className="sf-section">
      <div className="sf-wrap">
        <div className="rv">
          <h2>{story.problemBefore}<em>{story.problemEm}</em>{story.problemAfter}</h2>
          <p className="sf-lead">{story.problemLead}</p>
        </div>
        <p className="sf-kicker sf-follow rv">{story.exampleLocals}</p>
        <ul className="sf-rows rv">
          {story.locals.map((business) => (
            <li key={business.name}>
              <strong>{business.name}</strong>
              <span>{business.trade}</span>
              <span>{business.status}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
