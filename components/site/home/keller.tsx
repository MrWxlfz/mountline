import { site } from "@/content/site"

export function Keller() {
  const { story, towns } = site
  return (
    <section className="sf-section" id="keller">
      <div className="sf-wrap sf-split">
        <div className="rv">
          <h2>{story.kellerTitle}</h2>
          <p className="sf-lead">{towns.title}</p>
          <p className="sf-copy">{story.typesBefore} <em>{story.typesEm}</em></p>
          <p className="sf-mono sf-coord">{story.kellerCoord}</p>
        </div>
        <ul className="sf-towns rv">
          {towns.items.map((town) => (
            <li key={town.name}>
              <span>{town.name}</span>
              <span className="sf-mono">{town.zip}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
