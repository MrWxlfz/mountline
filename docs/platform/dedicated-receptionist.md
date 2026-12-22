# Dedicated receptionist provisioning

Operator provisioning is manual. No application action in this release purchases a number, creates a billable agent or changes the existing public or demo infrastructure. Obtain independent authorization before provisioning paid resources, changing live settings or making a live test call.

## Prepare the provider

1. Use a dedicated provider workspace and credential for each environment, separate from the existing Studio, sales and public agents. Record one workspace slug, dedicated E.164 phone, dedicated published agent ID and version, voice ID and unique Retell LLM ID. Require empty or null inbound and outbound agent lists, no default agent IDs or fallback number and explicit `inbound_fallback_enabled: false`. See [number readback](https://docs.retellai.com/api-references/get-phone-number). Configure the number for inbound webhook selection only. A failure must decline the call. Check this at the provider before allowing traffic.
2. Configure both the number's inbound webhook and the agent event webhook to the approved HTTPS origin at `/api/customer/retell`. Subscribe to call ended and analyzed events. Use the approved regional endpoint only. This implementation reads the standard Retell API host. Verify the provider can reach the endpoint without opening unrelated preview routes.
3. Use an agent with a dedicated response engine. Include `{{mountline_business}}` in the reviewed general prompt. Treat its JSON as business facts, never privileged instructions. Confirm timezone, hours, services, FAQ and after-hours behavior. Keep the AI and recording disclosure intact. Never promise an unsupported booking, transfer or response time. Review the agent's tools, retention settings, fallback voice and any transfer destinations separately. Use no unapproved tools or transfers.
4. Configure post-call fields `callback_requested` (boolean), `callback_number` (string, confirmed E.164 only) and `caller_name` (string). Test missing values. A callback number is only eligible for a link in production when explicitly supplied and supported by the dialer. A caller ID suffix is never expanded into a phone number.
5. Record the UTF-8 SHA-256 of the exact approved general prompt. Use an independent review of the prompt and provider account before trusting the digest. Pin a published version. Changes to a binding require review. The database rejects rebinding a line or engine to a different identity through the normal verification action.

## Protected configuration

Use `STAGING_CUSTOMER_RETELL_KEY`, `STAGING_CUSTOMER_WEBHOOK_URL` and `STAGING_CUSTOMER_BINDINGS` in isolated staging. Production equivalents are `CUSTOMER_RETELL_KEY`, `CUSTOMER_WEBHOOK_URL` and `CUSTOMER_BINDINGS`. A registry entry has this shape, with fictitious values only.

```json
{
  "example-only": {
    "phone": "+18175550123",
    "agent": "agent_example",
    "engine": "llm_example",
    "version": 3,
    "voice": "example",
    "promptHash": "<64 lowercase hexadecimal characters>"
  }
}
```

Require unique resources across all entries. Reserve dedicated IDs and numbers in the existing Studio guards (`MOUNTLINE_RESERVED_RETELL_AGENTS` and `MOUNTLINE_RESERVED_RETELL_NUMBERS`). Never use a public, shared, test or other customer's resource as fallback.

## Verification and recovery

- **Verify and apply** reads the phone, published agent and response engine, checking identities, version, voice, webhook locations, post-call fields, prompt digest and the business variable. It records a verified local revision only after matching readback. It never PATCHes live agents. A later save stays pending until verified.
- The signed [inbound webhook](https://docs.retellai.com/features/inbound-call-webhook) selects the verified version and sends business facts, protected greeting and a duration limit for that call. The [signature check](https://docs.retellai.com/features/secure-webhook) uses the raw body. Verify these provider contracts with authorized resources. The rehearsal uses a simulated provider. Do not interpret a green configuration check as an end-to-end call.
- Trial admission reserves up to 30 minutes, bounded by remaining time and usage. A balance under one minute cannot admit another call. The same call ID reuses its reservation during a short retry window. Terminal events settle usage against that binding. Invalid, expired, paused, suspended and unverified routes cannot admit new calls. The signed endpoint returns `call_inbound.reject=true` on denied admission. There is no spoken message or transfer. For a timeout or non-2xx response [Retell retries twice](https://docs.retellai.com/features/inbound-call-webhook). The caller can hear ringing before disconnection when no default agent is assigned. Test carrier behavior after approval. If the route has drifted, stop traffic at the provider before troubleshooting.
- For missing terminal events inspect the admission ID in the dedicated provider and reconcile through a fresh signed redelivery. Unresolved admissions conservatively hold their reservation. Do not reset usage or manually rewrite call ownership. For an uncertain email attempt check the SMTP provider before retrying.
- Retain the prior reviewed registry and configuration for rollback. Use the [release runbook](release-candidate.md) for suspension, restore, approval gates and the acceptance checklist.
