// Test-only loopback adapter. SQL executes in the disposable engine, never in a hosted project.
import http from "node:http"
import net from "node:net"
import { once } from "node:events"
import { disposable } from "./release-db.mjs"
export async function fixture() {
  const db = await disposable()
  await db.exec("set role service_role")
  const counts = { mail: 0, fail: false }
  const routes = {
    save_workspace_draft: ["p_actor", "p_name", "p_slug", "p_timezone", "p_id", "p_version", "p_archive"],
    customer_command: ["wid", "expected", "actor", "op", "args"],
    customer_owner: ["address", "op", "args"],
    customer_detail: ["wid"],
    customer_event: ["op", "args"],
    customer_pending: [],
    customer_delivery: ["cid", "op"],
    workspace_call_page: ["p_workspace", "p_audience", "p_before", "p_size"],
  }
  const url = "http://127.0.0.1:3541/api/customer/retell"
  const adapter = http.createServer(async (req, res) => {
    const path = new URL(req.url, "http://localhost").pathname
    res.setHeader("Content-Type", "application/json")
    try {
      let data
      if (path.startsWith("/get-phone-number/"))
        data = {
          phone_number: "+18175550123",
          inbound_webhook_url: url,
          inbound_agents: null,
          outbound_agents: [],
          inbound_fallback_enabled: Boolean(counts.fallback),
        }
      else if (path.startsWith("/get-agent/"))
        data = {
          agent_id: "agent_cedar",
          voice_id: "review",
          is_published: !counts.fail,
          version: 3,
          webhook_url: url,
          post_call_analysis_data: [
            { name: "callback_requested", type: "boolean" },
            { name: "callback_number", type: "string" },
            { name: "caller_name", type: "string" },
          ],
          response_engine: { type: "retell-llm", llm_id: "llm_cedar" },
        }
      else if (path.startsWith("/get-retell-llm/"))
        data = { llm_id: "llm_cedar", general_prompt: "{{mountline_business}}" }
      else if (path === "/rest/v1/workspaces")
        data = (
          await db.query(`select w.*,
 (select coalesce(json_agg(s order by revision desc),'[]') from (select revision from workspace_settings where workspace_id=w.id) s) workspace_settings,
 (select coalesce(json_agg(l),'[]') from workspace_lines l where workspace_id=w.id) workspace_lines,
 (select coalesce(json_agg(g order by created_at desc),'[]') from workspace_access g where workspace_id=w.id) workspace_access
 from workspaces w`)
        ).rows
      else {
        const name = path.split("/").pop()
        if (!Object.hasOwn(routes, name)) throw new Error()
        let raw = ""
        for await (const chunk of req) raw += chunk
        const args = JSON.parse(raw)
        const sql = name + "(" + routes[name].map((_, i) => "$" + (i + 1)).join(",") + ")"
        const query = name === "workspace_call_page" ? "select * from " + sql : "select " + sql + " as value"
        const result = await db.query(
          query,
          routes[name].map((k) => args[k]),
        )
        data = name === "workspace_call_page" ? result.rows : result.rows[0].value
      }
      res.end(JSON.stringify(data))
    } catch (e) {
      res.statusCode = 400
      res.end(JSON.stringify({ code: e.code, message: "Local operation failed" }))
    }
  })
  const smtp = net.createServer((socket) => {
    socket.write("220 localhost\r\n")
    let buffer = "",
      body = false
    socket.on("data", (chunk) => {
      buffer += chunk.toString()
      while (buffer.includes("\r\n")) {
        const i = buffer.indexOf("\r\n"),
          line = buffer.slice(0, i)
        buffer = buffer.slice(i + 2)
        if (body) {
          if (line !== ".") continue
          counts.mail++
          if (counts.disconnect) return socket.destroy()
          body = false
        }
        if (line === "DATA" && counts.transient) {
          counts.transient--
          socket.write("451 Temporary test rejection\r\n")
        } else if (line === "DATA") {
          body = true
          socket.write("354 send\r\n")
        } else if (line === "QUIT") socket.end("221 bye\r\n")
        else socket.write("250 OK\r\n")
      }
    })
  })
  for (const [server, port] of [
    [adapter, 3541],
    [smtp, 3542],
  ]) {
    server.listen(port, "127.0.0.1")
    await once(server, "listening")
  }
  return {
    counts,
    db,
    close: async () => {
      smtp.close()
      adapter.close()
      await db.close()
    },
  }
}
