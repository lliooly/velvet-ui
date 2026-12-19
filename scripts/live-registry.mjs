import { setTimeout as delay } from "node:timers/promises"
import { isDeepStrictEqual } from "node:util"
import { downloadTemplate } from "../packages/cli/templates.mjs"

// Use a single deadline for the whole deployment, even if every URL is stale.
export async function verifyDeployment(resources, {
  request = fetch, now = Date.now, wait = delay, warn = console.warn,
} = {}) {
  const deadline = now() + 180_000
  const remaining = () => deadline - now()

  async function revalidate(url) {
    if (remaining() <= 0) throw new Error("verification deadline reached")
    const response = await request(url, {
      headers: { "Cache-Control": "no-cache", Pragma: "no-cache" },
      redirect: "error",
      signal: AbortSignal.timeout(Math.max(1, Math.min(15_000, remaining()))),
    })
    if (!response.ok) {
      await response.body?.cancel()
      throw new Error(`HTTP ${response.status}`)
    }
    return response
  }

  async function check({ url, template, expected }) {
    try {
      const actual = template
        ? await downloadTemplate(template, revalidate)
        : await (await revalidate(url)).json()
      if (!isDeepStrictEqual(actual, expected)) {
        throw new Error("deployed content differs from this release")
      }
    } catch (error) {
      throw new Error(`${url}: ${error.message}`, { cause: error })
    }
  }

  // Require a complete pass so a deployment switch cannot mix successful checks
  // from two different attempts. Stop after the first failing batch.
  for (let attempt = 1; ; attempt++) {
    let failure
    for (let i = 0; i < resources.length; i += 6) {
      const results = await Promise.allSettled(resources.slice(i, i + 6).map(check))
      failure = results.find(result => result.status === "rejected")
      if (failure) break
    }
    if (!failure) return
    const message = `Attempt ${attempt}: ${failure.reason.message}`
    if (remaining() <= 10_000) {
      throw new Error(`${message}. Check the production deployment before retrying.`, {
        cause: failure.reason,
      })
    }
    warn(`${message}. Retrying in 10s (${Math.ceil(remaining() / 1000)}s remaining).`)
    await wait(10_000)
  }
}
