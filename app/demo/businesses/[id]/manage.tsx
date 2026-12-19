"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import { AudioLines, Copy, Share2 } from "lucide-react"
import { Ridge } from "@/components/mountline/ridge"
import { useAppearance } from "@/components/mountline/appearance"
import { displayPhone } from "@/lib/demo/phones"
import { Confirm } from "@/components/demo/confirm"
import type { Customer } from "@/lib/console/customers"
import type { Settings } from "@/lib/customer/runtime"
import { AI_RECORDING_DISCLOSURE } from "@/lib/demo/disclosure"
import { change } from "./actions"

type Detail = {
  settings: Settings | null
  email: string | null
  enabled: boolean
  paused: boolean
  usage: number
  alert: { state: string; failure: string | null; attempts: number; retry: string | null } | null
}
const labels = {
  trial: "Start trial",
  production: "Activate",
  suspend: "Suspend",
  archive: "Archive",
  invite: "Issue invitation",
  revoke: "Revoke access",
  verify: "Verify and apply",
  retry: "Retry notification",
}
type Action = keyof typeof labels
const explanations: Record<Action, string> = {
  trial:
    "This opens the dedicated route for the trial period. Resuming a trial preserves its original deadline and remaining minutes.",
  production:
    "Open this dedicated route for production calls. Existing trial access will end. Issue a new invitation after activation.",
  suspend: "Stop new calls and revoke owner sessions immediately. Existing calls can finish.",
  archive: "Close this workspace permanently and keep its address reserved.",
  invite: "This replaces the current password, invitation and owner sessions. Share the new credentials privately.",
  revoke: "The password, invitation and all owner sessions will stop working.",
  verify:
    "Check the dedicated resources and apply the saved revision to new eligible calls. A failed check blocks new calls.",
  retry: "Retry the most recent undelivered notification.",
}
export function Manage({ row, detail, staging }: { row: Customer; detail: Detail; staging: boolean }) {
  const { dark } = useAppearance()
  const [pending, start] = useTransition(),
    [prompt, ask] = useState<Action | null>(null)
  const [dirty, mark] = useState(false)
  const [message, tell] = useState(""),
    [error, fail] = useState("")
  const [issued, issue] = useState<{ link: string; code: string; expires: string } | null>(null)
  const [days, setDays] = useState("14"),
    [minutes, setMinutes] = useState("60")
  const state = row.lifecycle,
    c = row.configuration,
    active = ["trial", "production"].includes(state),
    closed = state === "archived"
  function submit(op: Action | "save", values: Record<string, string> = {}) {
    ask(null)
    tell("")
    fail("")
    start(async () => {
      try {
        const result = await change({ op, id: row.id, version: row.version, values })
        if (result.error) {
          fail(result.error)
          return
        }
        if (op === "save") mark(false)
        if (result.issued)
          issue({ ...result.issued, link: location.origin + "/w/" + row.slug + "?invite=1#" + result.issued.token })
        else if (["revoke", "production", "suspend", "archive"].includes(op)) issue(null)
        tell(result.message || "Saved.")
      } catch {
        fail("Update not confirmed. Refresh before trying again.")
      }
    })
  }
  function button(op: Action, primary = false) {
    return (
      <button
        type="button"
        disabled={pending || (dirty && ["verify", "trial", "production"].includes(op))}
        className={primary ? "dp-btn" : "dp-btn-line"}
        onClick={() => ask(op)}
      >
        {op === "invite" && (c?.access.startsWith("Granted") || c?.access.startsWith("Password"))
          ? "Replace invitation"
          : op === "trial" && row.trial_end
            ? "Resume trial"
            : labels[op]}
      </button>
    )
  }
  async function share(native: boolean) {
    if (!issued) return
    try {
      if (native && navigator.share) await navigator.share({ title: row.business_name, url: issued.link })
      else {
        await navigator.clipboard.writeText(issued.link)
        tell("Invitation copied.")
      }
    } catch {
      fail("Sharing was canceled or unavailable. Select the link to copy it manually.")
    }
  }
  return (
    <>
      <div className="dp-pagehead">
        <h1>{row.business_name}</h1>
        {state !== "draft" && (
          <Link
            href={"/demo/calls?scope=" + (row.activated_at ? "production" : "trial") + "&profile=" + row.id}
            className="dp-btn-line"
          >
            Call history
          </Link>
        )}
      </div>
      <section className="mc-onair">
        <Ridge ink={!dark} />
        <div>
          <p className="mc-caption">
            <AudioLines size={16} />
            {staging ? "Staging · " : ""}
            {state} · {row.timezone}
          </p>
          <h2>{c?.line ? displayPhone(c.line) : "Dedicated line pending"}</h2>
          <p className="mc-meta">
            {detail.paused ? "Paused by owner · " : ""}
            {c?.deployment} · Saved {c?.saved ?? "—"} · Verified {c?.verified ?? "—"}
          </p>
        </div>
      </section>
      <div role="status" className={error ? "dp-error" : "mc-count"}>
        {pending ? "Updating workspace…" : error || message}
      </div>
      <div className="dp-work customer-setup">
        <form
          method="post"
          onChange={() => mark(true)}
          className="dp-card mc-detail dp-stack"
          onSubmit={(e) => {
            e.preventDefault()
            submit("save", Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>)
          }}
        >
          <h2>Sam’s instructions</h2>
          <p className="mc-meta">{AI_RECORDING_DISCLOSURE}</p>
          {(
            [
              ["greeting", "Greeting after disclosure", 280],
              ["hours", "Business hours", 500],
              ["services", "Services", 1600],
              ["faqs", "Questions and answers", 3000],
              ["after", "After-hours instructions", 500],
            ] as const
          ).map(([key, label, len]) => (
            <label key={key}>
              {label}
              <textarea
                name={key}
                required={key !== "faqs"}
                maxLength={len}
                rows={key === "faqs" ? 4 : 2}
                disabled={closed}
                defaultValue={detail.settings?.[key] ?? ""}
              />
            </label>
          ))}
          <label>
            Verified owner email
            <input
              name="email"
              type="text"
              autoComplete="off"
              disabled={closed}
              defaultValue={detail.email || ""}
            />
          </label>
          <p className="mc-meta">Owners opt in to notifications. Changing the recipient turns them off.</p>
          {!closed && (
            <div className="dp-actions">
              <button disabled={pending} className="dp-btn">
                Save settings
              </button>
              {c?.saved && button("verify")}
            </div>
          )}
        </form>
        <div className="dp-stack">
          <section className="dp-card mc-detail dp-stack">
            <h2>Service</h2>
            {dirty && <p className="mc-meta">Save your edits before verification or activation.</p>}
            {row.trial_end && (
              <p>
                Trial through {new Date(row.trial_end).toLocaleDateString("en-US")} · {Math.ceil(detail.usage / 60)}{" "}
                of {(row.allowance_seconds || 0) / 60} min used or reserved
              </p>
            )}
            {state === "draft" && (
              <>
                <label>
                  Trial days
                  <input type="number" min="1" max="90" value={days} onChange={(e) => setDays(e.target.value)} />
                </label>
                <label>
                  Included minutes
                  <input
                    type="number"
                    min="1"
                    max="1440"
                    value={minutes}
                    onChange={(e) => setMinutes(e.target.value)}
                  />
                </label>
              </>
            )}
            <div className="dp-actions">
              {!closed &&
                !active &&
                c?.verified &&
                !row.activated_at &&
                (!row.trial_end || Date.parse(row.trial_end) > Date.now()) &&
                button("trial", true)}
              {!closed && state !== "production" && c?.verified && button("production")}
              {active && button("suspend")}
              {!closed && !active && button("archive")}
            </div>
            {!closed && !c?.verified && (
              <p className="mc-meta">Save instructions and verify the dedicated resources before activation.</p>
            )}
          </section>
          <section className="dp-card mc-detail dp-stack">
            <h2>Owner access</h2>
            <p>{c?.access}</p>
            {state === "production" && (
              <p className="mc-meta">
                The link or backup code sets a password once. To reset it, verify the owner’s identity and replace
                the invitation.
              </p>
            )}
            {issued && (
              <p className="mc-meta">
                Expires {new Date(issued.expires).toLocaleString("en-US", { timeZone: row.timezone })} ·{" "}
                {row.timezone}
              </p>
            )}
            {active ? (
              <div className="dp-actions">
                {button("invite", true)}
                {button("revoke")}
              </div>
            ) : (
              <p className="mc-meta">Start a trial or activate service to invite an owner.</p>
            )}
            {issued && active && (
              <>
                <label>
                  Private invitation
                  <input type="text" readOnly value={issued.link} onFocus={(e) => e.target.select()} />
                </label>
                <div className="dp-actions">
                  <button className="dp-btn-line" onClick={() => share(false)}>
                    <Copy size={14} /> Copy
                  </button>
                  <button className="dp-btn-line" onClick={() => share(true)}>
                    <Share2 size={14} /> Share
                  </button>
                </div>
                <details>
                  <summary>Show backup code</summary>
                  <code>{issued.code}</code>
                </details>
                <button
                  className="dp-btn-line"
                  onClick={() => {
                    issue(null)
                    tell("")
                  }}
                >
                  Hide credentials
                </button>
              </>
            )}
          </section>
          <section className="dp-card mc-detail dp-stack">
            <h2>Call notifications</h2>
            <p>
              {detail.enabled ? "Enabled" : "Off"} ·{" "}
              {detail.alert?.state === "accepted"
                ? "Accepted by mail server"
                : detail.alert?.state || "No delivery attempts"}
            </p>
            {detail.alert && (
              <p className="mc-meta">
                {detail.alert.attempts} of 3 attempts.{" "}
                {detail.alert.state === "unknown"
                  ? "Delivery uncertain. Check the mail log before contacting the owner."
                  : detail.alert.state === "failed"
                    ? detail.alert.attempts >= 3
                      ? "Retries stopped. Check the mail log and contact the owner."
                      : detail.alert.failure === "configuration"
                        ? "Check mail credentials before retrying."
                        : "Mail rejected. Check the recipient and mail log."
                    : detail.alert.retry
                      ? "Next retry at " +
                        new Date(detail.alert.retry).toLocaleTimeString("en-US", { timeZone: row.timezone }) +
                        " " +
                        row.timezone
                      : ""}
              </p>
            )}
            {detail.alert &&
              detail.alert.attempts < 3 &&
              (detail.alert.failure === "configuration" ||
                (detail.alert.state === "queued" && !detail.alert.retry)) &&
              button("retry")}
          </section>
        </div>
      </div>
      {prompt && (
        <Confirm
          title={labels[prompt] + " · " + row.business_name}
          description={explanations[prompt]}
          action={labels[prompt]}
          pending={pending}
          cancel={() => ask(null)}
          proceed={() => submit(prompt, { days, minutes })}
        />
      )}
    </>
  )
}
