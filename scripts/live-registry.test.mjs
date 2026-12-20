import assert from "node:assert/strict"
import { test } from "node:test"
import { gzipSync } from "node:zlib"
import { templateUrl } from "../packages/cli/templates.mjs"
import { verifyDeployment } from "./live-registry.mjs"

const template = "next-app"
const files = { "package.json": "{}" }
const archive = data => new Response(gzipSync(JSON.stringify({ version: 1, id: template, files: data })))
const preset = { url: "/presets/velvet.json", expected: { name: "velvet" } }
const item = { url: "/r/button.json", expected: { name: "button" } }
const project = { url: templateUrl(template), template, expected: files }

function clock() {
  let elapsed = 0
  const warnings = []
  return {
    now: () => elapsed,
    wait: async ms => { elapsed += ms },
    warn: message => warnings.push(message),
    warnings,
  }
}

test("release checks revalidate every resource and recover from a stale deployment", async () => {
  const timer = clock()
  const requests = []
  await verifyDeployment([preset, item, project], {
    ...timer,
    request: async (url, options) => {
      requests.push({ url, options })
      if (url === preset.url) return timer.now() ? Response.json(preset.expected) : new Response(null, { status: 404 })
      if (url === item.url) return Response.json(timer.now() < 20_000 ? {} : item.expected)
      if (timer.now() === 20_000) return new Response("invalid gzip")
      return archive(timer.now() < 40_000 ? { "package.json": "old" } : files)
    },
  })
  assert.equal(timer.now(), 40_000)
  assert.equal(requests.length, 15)
  for (const { options } of requests) {
    assert.equal(options.headers["Cache-Control"], "no-cache")
    assert.equal(options.headers.Pragma, "no-cache")
    assert.equal(options.redirect, "error")
    assert.ok(options.signal instanceof AbortSignal)
  }
  assert.match(timer.warnings[0], /velvet.json: HTTP 404/)
  assert.match(timer.warnings[1], /button.json: deployed content differs/)
  assert.match(timer.warnings[2], /Invalid Velvet template archive/)
  assert.match(timer.warnings[3], /next-app.json.gz: deployed content differs/)
})

test("a failed batch must be rechecked without combining different deployment attempts", async () => {
  const timer = clock()
  await assert.rejects(verifyDeployment([...Array(6).fill(preset), item], {
    ...timer,
    request: async url => {
      if (url === item.url && !timer.now()) throw new Error("network timeout")
      if (url === preset.url) return Response.json(timer.now() ? {} : preset.expected)
      return Response.json(item.expected)
    },
  }), /velvet.json: deployed content differs/)
  assert.match(timer.warnings[0], /button.json: network timeout/)
  assert.equal(timer.now(), 170_000)
})

test("slow requests share the retry budget and a persistent template failure blocks release", async t => {
  const timer = clock()
  const timeout = t.mock.method(AbortSignal, "timeout")
  await assert.rejects(verifyDeployment([project], {
    ...timer,
    request: async () => {
      // Advance the virtual clock by the actual timeout assigned to this fetch.
      await timer.wait(timeout.mock.calls.at(-1).arguments[0])
      return new Response(null, { status: 503 })
    },
  }), /next-app.json.gz: HTTP 503/)
  assert.equal(timeout.mock.calls.at(-1).arguments[0], 5_000)
  assert.equal(timer.now(), 180_000)
})
