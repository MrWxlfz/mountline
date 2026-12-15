import { site } from "@/content/site"

const icons = [
  { d: "M5 3.5 3.2 8.2h3.2L5 3.5Zm6 0L9.2 8.2h3.2L11 3.5ZM4 9.2h8v1.2c0 1.6-1.6 2.6-4 2.6s-4-1-4-2.6V9.2Z", color: "#C43B73" },
  { d: "M4 6.2h8v2.2a4 4 0 0 1-8 0V6.2Zm1.2-2h1.4M9.4 4.2h1.4", color: "#D16A2A" },
  { d: "M3.4 9.2 8 3.4l4.6 5.8M6.2 9.2v3.2h3.6V9.2", color: "#C8881A" },
  { d: "M8 2.8c1.2 1.4 2.4 2.2 2.4 4.2a2.4 2.4 0 0 1-4.8 0C5.6 5 6.8 4.2 8 2.8Z", color: "#2F6FCB" },
  { d: "M3.2 7.2 8 3.2l4.8 4M4.4 7v5.2h7.2V7", color: "#1F8A4C" },
  { d: "M4 5.2h8l-.8 7.2H4.8L4 5.2Zm2-.8a2 2 0 0 1 4 0", color: "#6E45C2" },
]

export function Problem() {
  const { story } = site
  return (
    <section className="band forest problem">
      <div className="wrap">
        <div className="problem-copy rv">
          <h2>{story.problemBefore}<em>{story.problemEm}</em>{story.problemAfter}</h2>
          <p className="lead">{story.problemLead}</p>
        </div>
        <div className="search-pill rv" aria-hidden="true">
          <svg viewBox="0 0 16 16"><circle cx="7" cy="7" r="4.2" /><path d="M10.4 10.4 13.2 13.2" /></svg>
          <span>{story.search}</span>
        </div>
        <p className="eyebrow locals-label rv">{story.exampleLocals}</p>
        <ul className="local-grid rv">
          {story.locals.map((business, index) => (
            <li className="local-card" key={business.name}>
              <span className="local-icon" style={{ background: icons[index].color }} aria-hidden="true">
                <svg viewBox="0 0 16 16"><path d={icons[index].d} /></svg>
              </span>
              <span className="local-name">
                <strong>{business.name}</strong>
                <small>{business.trade}</small>
              </span>
              <span className="status"><i />{business.status}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
