import { withoutWorkspaceData } from "./lib/workspaces/telemetry"
// This file configures the initialization of Sentry on the server.
// The config you add here will be used whenever the server handles a request.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from "@sentry/nextjs";

Sentry.init({
  enabled: process.env.VERCEL_ENV !== "preview" && (process.env.VERCEL_ENV === "production" || process.env.DEMO_PORTAL_FIXTURE !== "1"),
  beforeSend: withoutWorkspaceData,
  beforeSendTransaction: withoutWorkspaceData,
  beforeSendLog: withoutWorkspaceData,
  dsn: "https://f2eaec8dbbe3163aed34e47e82375073@o4511435126865920.ingest.us.sentry.io/4511435136172032",

  // Define how likely traces are sampled. Adjust this value in production, or use tracesSampler for greater control.
  tracesSampleRate: 1,

  // Enable logs to be sent to Sentry
  enableLogs: true,

  // Enable sending user PII (Personally Identifiable Information)
  // https://docs.sentry.io/platforms/javascript/guides/nextjs/configuration/options/#sendDefaultPii
  sendDefaultPii: true,
});
