import { TopoMap } from "@/components/site/drawings"
import { site } from "@/content/site"

export function Keller() {
  const { story, towns } = site
  return (
    <section className="band paper keller" id="keller">
      <div className="wrap keller-layout">
        <TopoMap />
        <div className="keller-copy rv">
          <h2>{story.kellerTitle}</h2>
          <p className="lead">{towns.title}</p>
          <p className="types">
            {story.typesBefore.replace(/boutiques…$/, "")}
            <span className="keep">boutiques… <em>{story.typesEm}</em></span>
          </p>
          <ul className="town-list">
            {towns.items.map((town) => (
              <li key={town.name}>{town.name}<small>{town.zip}</small></li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
