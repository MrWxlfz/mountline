"use client"
import { useEffect, useState, useTransition } from "react"
import { enter, leave, edit } from "../actions"
import { IdentityFrame } from "@/components/mountline/identity-frame"
import { Appearance } from "@/components/mountline/appearance"
import { Button } from "@/components/system/button"
import { Field, Textarea } from "@/components/system/field"
import { AI_RECORDING_DISCLOSURE } from "@/lib/demo/disclosure"
import type { Snapshot } from "@/lib/customer/view"

export function Entry({ slug }: { slug: string }) {
  const [token, set] = useState(""),
    [mode, switchMode] = useState<"invite" | "setup" | "password">("invite"),
    [error, fail] = useState(false),
    [busy, start] = useTransition()
  useEffect(() => {
    const capture = () => {
      const raw = location.hash.slice(1)
      if (raw) {
        history.replaceState(null, "", location.pathname)
        queueMicrotask(() => {
          set(raw)
          switchMode("invite")
          fail(false)
        })
      }
    }
    capture()
    window.addEventListener("hashchange", capture)
    return () => window.removeEventListener("hashchange", capture)
  }, [])
  return (
    <IdentityFrame>
      <h1>{mode === "setup" ? "Create a password" : "Open your workspace"}</h1>
      <p className="sub">
        {mode === "setup"
          ? "Use at least 15 characters. Save this page and sign in here with your password next time."
          : mode === "password"
            ? "Enter the password you created for this workspace."
            : token
              ? "Continue with your private Mountline invitation."
              : "Use your private invitation or enter the backup code from Mountline."}
      </p>
      <form
        method="post"
        className="fixtureEntry"
        onSubmit={(e) => {
          e.preventDefault()
          const form = new FormData(e.currentTarget)
          const code = token || String(form.get("code") || "").trim()
          const password = String(form.get("password") || "")
          fail(false)
          start(async () => {
            const result = await enter(slug, code, password).catch(() => false)
            if (result === "setup") {
              set(code)
              switchMode("setup")
            } else if (result) location.replace("/w/" + slug)
            else {
              fail(true)
              if (mode === "invite") set("")
            }
          })
        }}
      >
        {mode === "invite" && !token && (
          <label>
            Backup code
            <input
              className="fixtureEmail"
              name="code"
              type="password"
              required
              autoComplete="one-time-code"
              maxLength={16}
            />
          </label>
        )}
        {mode !== "invite" && <input hidden readOnly name="username" autoComplete="username" value={slug} />}
        {mode !== "invite" && (
          <label key={mode}>
            {mode === "setup" ? "New password" : "Password"}
            <input
              className="fixtureEmail"
              name="password"
              type="password"
              required
              autoComplete={mode === "setup" ? "new-password" : "current-password"}
              minLength={15}
              maxLength={128}
            />
          </label>
        )}
        {error && (
          <p role="alert">
            {mode === "password"
              ? "Sign-in failed. Check your password or try again in 15 minutes. Contact Mountline for a reset."
              : mode === "setup"
                ? "Check your password length and try again. If this invitation was used, sign in with your password."
                : "Access unavailable. Check your code or request a new invitation."}
          </p>
        )}
        <button className="btn" disabled={busy}>
          {busy
            ? "Checking…"
            : mode === "setup"
              ? "Save and sign in"
              : mode === "password"
                ? "Sign in"
                : token
                  ? "Accept invitation"
                  : "Continue"}
        </button>
        {(mode !== "setup" || error) && (
          <button
            type="button"
            className="btn light"
            disabled={busy}
            onClick={() => {
              set("")
              fail(false)
              switchMode(mode === "password" ? "invite" : "password")
            }}
          >
            {mode === "password" ? "Use a backup code" : "Sign in with a password"}
          </button>
        )}
      </form>
    </IdentityFrame>
  )
}
export function Preferences({ slug, data, sam }: { slug: string; data: Snapshot; sam: boolean }) {
  const [busy, start] = useTransition(),
    [notice, show] = useState("")
  function save(input: Record<string, unknown>, text: string) {
    start(async () => {
      const ok = await edit(slug, input).catch(() => false)
      show(ok ? text : "Couldn’t save. Check the fields and refresh to review your access.")
    })
  }
  return (
    <>
      <header className="app-title">
        <h1 className="t-title-1">{sam ? "Receptionist" : "Settings"}</h1>
      </header>
      {data.kind === "trial" && (
        <p className="list-footer">
          Trial ends {new Date(data.end).toLocaleDateString("en-US")} · {Math.floor((data.remaining || 0) / 60)}{" "}
          minutes available
        </p>
      )}
      {sam ? (
        <>
          <section className="group">
            <Button
              disabled={busy}
              onClick={() => {
                if (data.paused || window.confirm("Pause new calls? Calls will be declined until you resume."))
                  save({ op: "pause", value: !data.paused }, "Call handling updated.")
              }}
            >
              {data.paused ? "Resume calls" : "Pause calls"}
            </Button>
          </section>
          <form
            method="post"
            className="form-grid"
            key={data.version}
            onSubmit={(e) => {
              e.preventDefault()
              save(
                {
                  op: "settings",
                  version: data.version,
                  settings: Object.fromEntries(new FormData(e.currentTarget)),
                },
                "Saved for review. Current calls use the last verified settings.",
              )
            }}
          >
            <p>{AI_RECORDING_DISCLOSURE}</p>
            <p className="list-footer">
              {data.pending
                ? "Changes are awaiting verification."
                : "Mountline verifies changes before they take effect."}
            </p>
            {(
              [
                ["greeting", "Greeting after disclosure"],
                ["hours", "Business hours"],
                ["services", "Services"],
                ["faqs", "Questions and answers"],
                ["after", "After hours"],
              ] as const
            ).map(([k, label]) => (
              <Field key={k} label={label} htmlFor={k}>
                <Textarea id={k} name={k} defaultValue={data.draft[k]} rows={3} required={k !== "faqs"} />
              </Field>
            ))}
            <Button type="submit" loading={busy}>
              Save for review
            </Button>
          </form>
        </>
      ) : (
        <>
          <Appearance />
          <section className="group">
            <h2>Call notifications</h2>
            <p className="list-footer">{data.email || "Contact Mountline to confirm a notification address."}</p>
            <Button
              disabled={busy || !data.email}
              onClick={() => save({ op: "alerts", value: !data.alerts }, "Notification preference saved.")}
            >
              {data.alerts ? "Turn off email" : "Turn on email"}
            </Button>
          </section>
          <form
            method="post"
            className="form-grid"
            onSubmit={(e) => {
              e.preventDefault()
              save(
                { op: "support", message: new FormData(e.currentTarget).get("message") },
                "Your request is in Mountline Console.",
              )
            }}
          >
            <Field label="Ask Mountline for help" htmlFor="message">
              <Textarea id="message" name="message" rows={4} maxLength={4000} required />
            </Field>
            <Button type="submit" loading={busy}>
              Send request
            </Button>
          </form>
          <section className="group">
            <a className="text-link" href="/privacy">
              Privacy
            </a>
          </section>
          <Button
            onClick={() =>
              start(async () => {
                await leave(slug)
                location.replace("/w/" + slug)
              })
            }
            disabled={busy}
          >
            Sign out
          </Button>
        </>
      )}
      <p role="status">{busy ? "Saving…" : notice}</p>
    </>
  )
}
