"use client"

import { ConnectionStatus } from "@/components/auth/connection-status"
import { TryAnotherAccountButton } from "@/app/no-account/try-another-account-button"
import { SignIn, useClerk } from "@clerk/nextjs"

export function PortalSignIn({ redirectTo }: { redirectTo: string }) {
  const { session } = useClerk()
  if (session?.status === "pending") return (
    <>
      <p role="status">Your sign-in is verified. Contact your Mountline administrator to finish account setup.</p>
      <TryAnotherAccountButton />
    </>
  )
  const after = `/auth/redirect?redirect_url=${encodeURIComponent(redirectTo)}`
  return (
    <div className="portalClerk">
      <ConnectionStatus />
      <SignIn
        routing="hash"
        forceRedirectUrl={after}
        fallbackRedirectUrl="/demo"
        withSignUp={false}
        appearance={{
          variables: {
            colorBackground: "transparent",
            colorPrimary: "var(--btn)",
            colorPrimaryForeground: "var(--btn-text)",
            colorForeground: "var(--ink)",
            colorInputForeground: "var(--ink)",
            colorInput: "var(--id-field)",
            colorMutedForeground: "var(--muted)",
            borderRadius: "12px",
            fontFamily: "inherit",
          },
          elements: {
            rootBox: { width: "100%" },
            cardBox: { width: "100%", boxShadow: "none" },
            card: { background: "transparent", boxShadow: "none", padding: 0, width: "100%" },
            header: { display: "none" },
            footer: { display: "none" },
            footerAction: { display: "none" },
          },
        }}
      />
    </div>
  )
}
