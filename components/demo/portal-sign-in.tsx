"use client"

import { SignIn } from "@clerk/nextjs"

export function PortalSignIn({ redirectTo }: { redirectTo: string }) {
  const after = `/auth/redirect?redirect_url=${encodeURIComponent(redirectTo)}`
  return (
    <div className="liquid-clerk">
      <SignIn
        routing="hash"
        forceRedirectUrl={after}
        fallbackRedirectUrl="/demo"
        signUpUrl="/demo/sign-in"
        appearance={{
          variables: {
            colorBackground: "transparent",
            colorPrimary: "#163528",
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
