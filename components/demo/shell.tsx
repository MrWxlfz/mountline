import { demoFixtureEnabled } from "@/lib/demo/fixture-mode"
import { isolatedRuntime } from "@/lib/auth/isolation"
import { ConsoleFrame, type FrameProps } from "./console-frame"

export function DemoShell(props: Omit<FrameProps, "environment">) {
  return (
    <ConsoleFrame
      {...props}
      environment={demoFixtureEnabled() ? "Local review" : isolatedRuntime() ? "Staging" : "Internal"}
    />
  )
}
