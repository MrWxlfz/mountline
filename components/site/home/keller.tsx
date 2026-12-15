import { TopoMap } from "@/components/site/drawings"
import { site } from "@/content/site"

export function Keller() {
  const { story, towns } = site
  return (
    <section className="band paper keller" id="keller">
      <div className="wrap">
        <TopoMap />
        <div className="keller-copy rv">
          <h2>{story.kellerTitle}</h2>
          <p className="lead">{towns.title}</p>
        </div>
        <p className="types rv">{story.typesBefore}</p>
        <p className="types you rv"><em>{story.typesEm}</em></p>
        <ul className="town-list">
          {towns.items.map((town) => (
            <li key={town.name}>{town.name}<small>{town.zip}</small></li>
          ))}
        </ul>
      </div>
    </section>
  )
}
