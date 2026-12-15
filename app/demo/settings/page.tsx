import { requireDemoAdmin } from "@/lib/auth/admin"
import { DemoShell } from "@/components/demo/shell"
import { demoPortalNumber, displayPhone } from "@/lib/demo/phones"
import { demoRetellConfig } from "@/lib/demo/retell"

export default async function DemoSettingsPage() {
  await requireDemoAdmin("/demo/settings")
  const retell = demoRetellConfig()
  const number = demoPortalNumber()
  const rows = [
    ["Admin allowlist", process.env.MOUNTLINE_ADMIN_CLERK_USER_ID?.trim() ? "Set" : "Missing"],
    ["Retell API key", process.env.RETELL_API_KEY?.trim() ? "Set" : "Missing"],
    ["Demo portal agent", retell.ready ? "Set" : retell.reason === "public_agent" ? "Blocked" : "Missing"],
    ["Demo storage", process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY ? "Set" : "Missing"],
    ["Dial-in routing", process.env.DEMO_DIAL_IN_ENABLED === "1" ? "On" : "Off"],
    ["Owner session secret", process.env.DEMO_OWNER_SESSION_SECRET?.trim() ? "Set" : "Missing"],
    ["Demo number", number ? displayPhone(number) : "Missing"],
  ]
  return (
    <DemoShell crumbs={[{ label: "Settings" }]}>
      <div className="dp-pagehead">
        <div>
          <h1>Settings</h1>
          <p>What’s connected. Values stay on the server.</p>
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
  return "ok"
}
