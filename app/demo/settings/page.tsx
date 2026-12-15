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
    ["Demo number", number ? displayPhone(number) : "Missing"],
  ]
  return (
    <DemoShell current="settings">
      <div className="dp-bar">
        <div>
          <h1>Settings</h1>
          <p>What’s connected. Values stay on the server.</p>
        </div>
      </div>
      <div className="dp-list">
        {rows.map(([label, value]) => (
          <div key={label} className="dp-card">
            <div>
              <h2>{label}</h2>
              <p>{value}</p>
            </div>
          </div>
        ))}
      </div>
    </DemoShell>
  )
}
