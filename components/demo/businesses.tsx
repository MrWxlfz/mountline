"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import { Building2, Plus, Search } from "lucide-react"
import { provisionDraft } from "@/app/demo/businesses/actions"
import type { Customer } from "@/lib/console/customers"
import { Confirm } from "./confirm"

export function Businesses({
  rows,
  mode,
}: {
  rows: Customer[]
  mode: "local" | "production" | "staging" | "offline"
}) {
  const [query, search] = useState("")
  const [state, filter] = useState("All states")
  const [selected, select] = useState<string | null>(rows[0]?.id ?? null)
  const [pending, start] = useTransition()
  const [message, notify] = useState("")
  const [error, fail] = useState("")
  const [archive, confirm] = useState(false)
  const current = rows.find((r) => r.id === selected)
  const editable = (!current || current.lifecycle === "draft") && mode !== "offline"
  const visible = rows.filter(
    (r) =>
      (state === "All states" || r.lifecycle === state) &&
      (r.business_name + " " + r.slug).toLowerCase().includes(query.trim().toLowerCase()),
  )
  function choose(id: string | null) {
    select(id)
    notify("")
    fail("")
  }
  function save(form?: FormData) {
    fail("")
    notify("")
    const remove = !form
    const input = {
      name: form?.get("name") ?? current?.business_name,
      slug: form?.get("slug") ?? current?.slug,
      timezone: form?.get("timezone") ?? current?.timezone,
      id: current?.id ?? null,
      version: current?.version ?? null,
      archive: remove,
    }
    start(async () => {
      try {
        const result = await provisionDraft(input)
        if (result) return fail(result)
        notify(remove ? "Draft archived." : "Draft saved. No line or owner access was created.")
        search("")
        filter("All states")
        if (!current) document.querySelector<HTMLFormElement>("#business-draft")?.reset()
      } catch {
        fail("Couldn’t confirm the change. Refresh the directory before retrying.")
      } finally {
        confirm(false)
      }
    })
  }
  return (
    <>
      <div className="dp-pagehead mc-heading">
        <h1>Businesses</h1>
        {mode !== "offline" && (
          <button className="dp-btn" disabled={pending} onClick={() => choose(null)}>
            <Plus size={16} />
            New business
          </button>
        )}
      </div>
      <div className="mc-tools">
        <label className="mc-search">
          <Search size={17} />
          <input
            aria-label="Search businesses"
            placeholder="Search businesses"
            type="search"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <label className="mc-filter">
          <select aria-label="Lifecycle" value={state} onChange={(e) => filter(e.target.value)}>
            {["All states", "draft", "trial", "production", "suspended", "archived"].map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </label>
      </div>
      {mode === "offline" ? (
        <div className="mc-paper mc-empty">
          <Building2 />
          <h2>Customer storage is offline</h2>
          <p>Connect the approved staging database to create a draft. Sales demos stay separate.</p>
        </div>
      ) : (
        <section className="mc-split">
          <div className="mc-list">
            {visible.map((r) => (
              <button
                className="mc-activity-item"
                key={r.id}
                aria-pressed={selected === r.id}
                disabled={pending}
                onClick={() => choose(r.id)}
              >
                <strong>{r.business_name}</strong>
                <small>
                  {r.slug} · {r.lifecycle}
                </small>
              </button>
            ))}
            {!visible.length && (
              <div className="mc-empty">
                <Building2 />
                <h2>{rows.length ? "No matches" : "No businesses yet"}</h2>
                <p>Trial and production accounts appear here.</p>
              </div>
            )}
          </div>
          <div className="mc-detail">
            <p className="mc-caption">
              {mode === "local"
                ? "Local review · Temporary records"
                : mode === "production"
                  ? "Customer workspace"
                  : "Isolated staging"}
            </p>
            <h2>{current?.business_name || "New business"}</h2>
            {current && (mode === "staging" || mode === "production") && (
              <Link className="dp-btn" href={"/demo/businesses/" + current.id}>
                Manage workspace
              </Link>
            )}
            {current?.configuration && (
              <dl>
                <div>
                  <dt>Owner access</dt>
                  <dd>{current.configuration.access}</dd>
                </div>
                <div>
                  <dt>Saved settings</dt>
                  <dd>{current.configuration.saved ? "Revision " + current.configuration.saved : "None"}</dd>
                </div>
                <div>
                  <dt>Dedicated line</dt>
                  <dd>{current.configuration.line || "Unassigned"}</dd>
                </div>
                <div>
                  <dt>Deployment</dt>
                  <dd>{current.configuration.deployment}</dd>
                </div>
                <div>
                  <dt>Last verified</dt>
                  <dd>
                    {current.configuration.verified ? "Revision " + current.configuration.verified : "Unverified"}
                  </dd>
                </div>
              </dl>
            )}
            {editable ? (
              <form
                method="post"
                key={selected ?? "new"}
                id="business-draft"
                onSubmit={(event) => {
                  event.preventDefault()
                  save(new FormData(event.currentTarget))
                }}
              >
                <label>
                  Business name
                  <input
                    name="name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    defaultValue={current?.business_name}
                  />
                </label>
                <label>
                  Workspace address
                  <input
                    name="slug"
                    type="text"
                    required
                    minLength={2}
                    maxLength={64}
                    pattern="[a-z0-9]+(-[a-z0-9]+)*"
                    defaultValue={current?.slug}
                  />
                  <small>Use lowercase letters, numbers and hyphens.</small>
                </label>
                <label>
                  Time zone
                  <select name="timezone" defaultValue={current?.timezone ?? "America/Chicago"}>
                    {["UTC", ...Intl.supportedValuesOf("timeZone")].map((zone) => (
                      <option key={zone}>{zone}</option>
                    ))}
                  </select>
                </label>
                <div className="dp-actions">
                  <button className="dp-btn" disabled={pending}>
                    {pending ? "Saving…" : "Save draft"}
                  </button>
                  {current && (
                    <button className="dp-btn-line" type="button" disabled={pending} onClick={() => confirm(true)}>
                      Archive
                    </button>
                  )}
                </div>
                <p className="mc-count">
                  Drafts reserve a workspace address. Activation requires a dedicated line, a verified configuration
                  and separate owner access.
                </p>
              </form>
            ) : (
              current && (
                <>
                  <p>
                    {current.lifecycle} · {current.timezone}
                  </p>
                  {current.trial_end && (
                    <p>
                      Trial ends {new Date(current.trial_end).toLocaleDateString("en-US")} ·{" "}
                      {current.allowance_seconds} seconds allowed
                    </p>
                  )}
                  {(mode === "staging" || mode === "production") && (
                    <div className="dp-actions">
                      {(["trial", "production"] as const).map((scope) => (
                        <Link
                          className="dp-btn-line"
                          key={scope}
                          href={`/demo/calls?scope=${scope}&profile=${current.id}`}
                        >
                          {scope === "trial" ? "Trial calls" : "Production calls"}
                        </Link>
                      ))}
                    </div>
                  )}
                </>
              )
            )}
            {message && (
              <p className="mc-count" role="status">
                {message}
              </p>
            )}
            {error && (
              <p className="dp-error" role="alert">
                {error}
              </p>
            )}
          </div>
        </section>
      )}
      {archive && (
        <Confirm
          title={`Archive ${current?.business_name}?`}
          description="The draft will stay in the directory and its address will remain reserved."
          action="Archive draft"
          pending={pending}
          cancel={() => confirm(false)}
          proceed={() => save()}
        />
      )}
    </>
  )
}
