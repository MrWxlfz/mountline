import { consoleAllowlist, databaseCredentials, isolatedRuntime, ownerSigningKey } from "@/lib/auth/isolation"
import { demoFixtureEnabled } from "@/lib/demo/fixture-mode"
import { customerStorage } from "@/lib/console/customers"
import { requireDemoAdmin } from "@/lib/auth/admin"
import { DemoShell } from "@/components/demo/shell"
import { demoPortalNumber, displayPhone } from "@/lib/demo/phones"
import { demoRetellConfig } from "@/lib/demo/retell"

export default async function DemoSettingsPage() {
  await requireDemoAdmin("/demo/settings")
  const retell = demoRetellConfig()
  const number = demoPortalNumber()
  const local = demoFixtureEnabled()
  const isolated = local || isolatedRuntime()
  const rows = [
    ["Admin allowlist", local ? "Local review" : consoleAllowlist() ? "Set" : "Missing"],
    ["Retell API key", isolated ? "Disabled" : process.env.RETELL_API_KEY?.trim() ? "Set" : "Missing"],
    [
      "Demo portal agent",
      isolated ? "Disabled" : retell.ready ? "Set" : retell.reason === "public_agent" ? "Blocked" : "Missing",
    ],
    ["Demo storage", local ? "In memory" : databaseCredentials() ? "Set" : "Missing"],
    ["Dial-in routing", process.env.DEMO_DIAL_IN_ENABLED === "1" ? "On" : "Off"],
    ["Owner session secret", local ? "Local review" : ownerSigningKey() ? "Set" : "Missing"],
    ["Customer storage", customerStorage()],
    ["Demo number", number ? displayPhone(number) : "Missing"],
  ]
  return (
    <DemoShell crumbs={[{ label: "Connections" }]}>
      <div className="dp-pagehead">
        <div>
          <h1>Connections</h1>
          <p>Configuration checks only. Verify deployments and routing in Receptionist.</p>
        </div>
      </div>
      <section className="dp-card">
        {rows.map(([label, value]) => (
          <div key={label} className="dp-set">
            <h3>{label}</h3>
            <p className="dp-status">
              <i className="dp-dot" data-tone={tone(value)} aria-hidden="true" />
              <span className={label === "Demo number" && value !== "Missing" ? "dp-mono" : undefined}>{value}</span>
            </p>
          </div>
        ))}
      </section>
    </DemoShell>
  )
}

function tone(value: string) {
  if (value === "Blocked") return "bad"
  if (value === "Missing") return "wait"
  if (value === "Off") return "idle"
  if (value === "Set" || value === "On") return "ok"
  return "idle"
}
