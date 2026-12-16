import { site } from "@/content/site"
import { isPlaceholder } from "@/lib/placeholders"

export function Pricing() {
  const { pricing } = site
  return (
    <section className="sf-section" id="pricing">
      <div className="sf-wrap">
        <div className="rv">
          <h2>{pricing.title}</h2>
        </div>
        <div className="sf-prices rv">
          {pricing.plans.map((plan) => (
            <div className="sf-price" key={plan.key}>
              <h3>{plan.name}</h3>
              <div className="sf-amt">
                {plan.before ? <small>{plan.before}</small> : null}
                <span className={isPlaceholder(plan.price) ? "ph-fill" : undefined}>{plan.price}</span>
                {plan.after ? <small>{plan.after}</small> : null}
              </div>
              <ul>
                {plan.includes.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="sf-note rv">{pricing.note}</p>
      </div>
    </section>
  )
}
