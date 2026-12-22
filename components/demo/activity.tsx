"use client"

import { useRouter } from "next/navigation"
import { useRef, useState } from "react"
import Link from "next/link"
import { ArrowLeft, ArrowRight, ArrowUpRight, Headphones, PhoneIncoming, Search } from "lucide-react"

export type ActivityItem = {
  id: string
  name: string
  source: string
  date: string
  subject: string
  message: string
  business: string
  href: string
  duration: string
  status: string
  facts: { label: string; value: string }[]
  transcript: { role: string; text: string }[]
}

export function Activity({
  items,
  base,
  scope,
  options,
  profile,
  older,
  first,
  offline,
}: {
  items: ActivityItem[]
  base: string
  scope: string
  options: { id: string; name: string }[]
  profile: string
  older: string | null
  first: string | null
  offline: boolean
}) {
  const [query, search] = useState("")
  const [id, pick] = useState(items[0]?.id)
  const modal = useRef<HTMLDialogElement>(null)
  const router = useRouter()
  const calls = base === "/demo/calls"
  const visible = items.filter((item) =>
    [item.name, item.business, item.subject, item.message, item.status]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  )
  const row = visible.find((item) => item.id === id) ?? visible[0]
  const Icon = calls ? PhoneIncoming : Headphones
  const detail = row && (
    <article key={row.id} className="mc-detail" aria-live="polite">
      <Link className="mc-caption" href={row.href}>
        {row.business}
        <ArrowUpRight size={15} />
      </Link>
      <h2>{calls ? row.name : "Owner request"}</h2>
      <p className="mc-meta">{[row.date + " CT", row.duration, row.source, row.status].filter(Boolean).join(" · ")}</p>
      <section>
        <h3>{calls ? "Summary" : "Message"}</h3>
        <p>{row.message || "No summary is available yet."}</p>
      </section>
      {row.facts.length > 0 && (
        <dl>
          {row.facts.map((f, i) => (
            <div key={i}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {calls && (
        <section>
          <h3>Transcript</h3>
          {!row.transcript.length && <p>No transcript is available for this call.</p>}
          {row.transcript.map((turn, i) => (
            <div className="mc-turn" key={i} data-sam={turn.role === "agent"}>
              <strong>
                {turn.role === "agent" ? "Sam" : turn.role === "caller" || turn.role === "user" ? "Caller" : turn.role}
              </strong>
              <p>{turn.text}</p>
            </div>
          ))}
        </section>
      )}
    </article>
  )
  return (
    <>
      <div className="dp-pagehead">
        <h1>{calls ? "Call history" : "Support requests"}</h1>
      </div>
      <nav className="dp-tabs" aria-label="Activity source">
        {["sales", "trial", "production"].map((s, i) => (
          <Link
            key={s}
            href={base + "?scope=" + s}
            data-on={s === scope}
            aria-current={s === scope ? "page" : undefined}
          >
            {["Sales demos", "Trials", "Production"][i]}
          </Link>
        ))}
      </nav>
      {offline ? (
        <div className="mc-empty mc-paper">
          <Icon />
          <h2>Customer storage is offline</h2>
          <p>Connect an isolated customer database to review this history.</p>
        </div>
      ) : (
        <>
          <div className="mc-tools">
            <label className="mc-search">
              <Search size={17} />
              <input
                type="search"
                placeholder="Search this page"
                aria-label="Search this page"
                value={query}
                onChange={(e) => search(e.target.value)}
              />
            </label>
            <label className="mc-filter">
              <select
                aria-label="Business"
                value={profile}
                onChange={(e) =>
                  router.push(base + "?scope=" + scope + "&profile=" + encodeURIComponent(e.target.value))
                }
              >
                <option value="">{scope === "sales" ? "All demos" : "Select business"}</option>
                {options.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {!row ? (
            <div className="mc-empty mc-paper">
              <Icon />
              <h2>
                {query
                  ? "No matches"
                  : scope !== "sales" && !profile
                    ? "Choose a business"
                    : calls
                      ? "No calls here yet"
                      : "No requests here yet"}
              </h2>
              {query ? (
                <button className="dp-btn-line" onClick={() => search("")}>
                  Clear search
                </button>
              ) : (
                <p>
                  {scope === "sales"
                    ? "Only recorded demo activity appears here. Fictional examples stay in the owner preview."
                    : "Customer history is scoped to one business and one stage."}
                </p>
              )}
            </div>
          ) : (
            <div className="mc-split">
              <div className="mc-list" aria-label={calls ? "Calls" : "Requests"}>
                {visible.map((item) => (
                  <button
                    key={item.id}
                    className="mc-activity-item"
                    aria-pressed={item.id === row.id}
                    onClick={() => {
                      pick(item.id)
                      if (window.matchMedia("(max-width: 680px)").matches) modal.current?.showModal()
                    }}
                  >
                    <span>
                      <strong>{item.name}</strong>
                      <small>{item.date}</small>
                    </span>
                    <span>{item.subject}</span>
                    <small>
                      {item.business} · {item.source}
                    </small>
                  </button>
                ))}
              </div>
              <div className="mc-desktop-detail">{detail}</div>
              <dialog className="mc-modal" aria-label={calls ? "Call details" : "Request details"} ref={modal}>
                <div>
                  <button className="dp-btn-line" onClick={() => modal.current?.close()}>
                    Close
                  </button>
                </div>
                {detail}
              </dialog>
            </div>
          )}
          <div className="dp-actions">
            {first && (
              <Link href={first} className="dp-btn-line">
                <ArrowLeft size={15} />
                Newest
              </Link>
            )}
            {older && (
              <Link href={older} className="dp-btn-line">
                Older
                <ArrowRight size={15} />
              </Link>
            )}
          </div>
        </>
      )}
    </>
  )
}
