import Link from "next/link"
import { ArrowUpRight, AudioLines, Cable, PhoneForwarded } from "lucide-react"
import { requireDemoAdmin } from "@/lib/auth/admin"
import { getNorthlineTeamAccess } from "@/lib/auth/team"
import { isolatedRuntime } from "@/lib/auth/isolation"
import { demoFixtureEnabled } from "@/lib/demo/fixture-mode"
import { demoRetellConfig } from "@/lib/demo/retell"
import { retellConfig } from "@/lib/receptionist/retell"
import { loadState, loadStudioState } from "@/lib/console/retell"
import { DemoShell } from "@/components/demo/shell"
import { Studio } from "@/components/receptionist-portal/studio/studio"
import { ReadyPortal } from "@/components/receptionist-portal/portal"
import "../../(marketing)/marketing.css"

export default async function Receptionist({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  await requireDemoAdmin("/demo/receptionist")
  const { view } = await searchParams
  const page = view === "studio" || view === "line" ? view : "overview"
  const isolated = demoFixtureEnabled() || isolatedRuntime()
  const team = !isolated && (await getNorthlineTeamAccess()).isTeamMember
  const connected = team && retellConfig().ready
  const portal = demoRetellConfig()
  const line = connected && page === "line" ? await loadState() : null
  const studio = connected && page === "studio" ? await loadStudioState() : null
  return (
    <DemoShell crumbs={[{ label: "Receptionist" }]}>
      <div className="dp-pagehead">
        <h1>Receptionist</h1>
        {team && (
          <Link href="/team/receptionist/staff" className="dp-btn-line">
            Staff simulator
            <ArrowUpRight size={15} />
          </Link>
        )}
      </div>
      <nav className="dp-tabs" aria-label="Receptionist tools">
        {["overview", "studio", "line"].map((tab, i) => (
          <Link
            href={"/demo/receptionist?view=" + tab}
            data-on={page === tab}
            key={tab}
            aria-current={page === tab ? "page" : undefined}
          >
            {["Overview", "Agent Studio", "Test line"][i]}
          </Link>
        ))}
      </nav>
      {page === "overview" ? (
        <>
          <section className="mc-onair">
            <div>
              <p className="mc-caption">
                <AudioLines size={18} />
                Sam · Sales demos
              </p>
              <h2>Shared receptionist</h2>
              <p className="mc-meta">
                {isolated
                  ? "Live calling is disabled in review."
                  : portal.ready
                    ? "Portal agent configured. Test a demo to check routing."
                    : portal.reason === "public_agent"
                      ? "Blocked. Assign a separate agent for sales demos."
                      : "Connect a dedicated demo agent to enable testing."}
              </p>
            </div>
            <Link href="/demo" className="dp-btn-line">
              Manage demos
              <ArrowUpRight size={15} />
            </Link>
          </section>
          <section className="mc-links">
            <Link href="/demo/receptionist?view=studio" className="mc-box">
              <Cable />
              <h2>Agent Studio</h2>
              <p>
                Manage the voice, personality, business knowledge and call handling for a Retell draft. Review assigned
                numbers before making changes.
              </p>
              <strong>
                Open Studio <ArrowUpRight size={16} />
              </strong>
            </Link>
            <Link href="/demo/receptionist?view=line" className="mc-box">
              <PhoneForwarded />
              <h2>Test line</h2>
              <p>
                Check the assigned agent, inspect the prompt and review recent calls. A saved draft alone does not
                confirm what callers hear.
              </p>
              <strong>
                Review line <ArrowUpRight size={16} />
              </strong>
            </Link>
          </section>
        </>
      ) : page === "studio" && demoFixtureEnabled() ? (
        <div className="mk-portal mc-studio">
          <p className="dp-note">
            Local review · Fictional business. Live voices, saves and phone numbers are disconnected.
          </p>
          <Studio
            review
            initial={{
              ok: true,
              data: {
                agents: [],
                agentOptions: [],
                numbers: [],
                voices: [
                  {
                    id: "review-voice",
                    name: "Sample voice",
                    provider: "platform",
                    gender: "female",
                    age: null,
                    accent: null,
                    previewUrl: null,
                  },
                ],
              },
            }}
          />
        </div>
      ) : !connected ? (
        <div className="mc-paper mc-empty">
          <AudioLines />
          <h2>{isolated ? "Live Retell tools are off in review" : "Retell tools unavailable"}</h2>
          <p>
            {isolated
              ? "You can edit a sales demo and preview its greeting here. Calls, agent writes and number changes require an authorized team environment."
              : "Check the team membership and Retell connection, then reload."}
          </p>
          <Link href="/demo/settings" className="dp-btn-line">
            View connections
          </Link>
        </div>
      ) : (
        <div className="mk-portal mc-studio">
          {studio && <Studio initial={studio} />}
          {line?.status === "ready" ? (
            <ReadyPortal state={line} />
          ) : (
            line && (
              <p className="dp-error" role="alert">
                {line.status === "error" ? line.error : "Retell is not configured."} Check the assignment and refresh.
              </p>
            )
          )}
        </div>
      )}
    </DemoShell>
  )
}
