import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"
import { test } from "node:test"
import { componentUrls, registry } from "./registry.mjs"

const run = (...args) => execFileSync(process.execPath, ["packages/cli/index.mjs", ...args], {
  encoding: "utf8",
  stdio: "pipe",
})

test("help and non-interactive input", () => {
  assert.match(run("add", "--help"), /--dry-run/)
  assert.match(run("init", "--help"), /--preset/)
  assert.throws(() => run("add"), /Specify component names/)
  assert.throws(() => run("add", "button", "--all"), /separately/)
})

test("resolve Velvet names, aliases and duplicates only", () => {
  assert.deepEqual(componentUrls(["trace", "@velvet/code-block", "stack-trace"]), [
    `${registry}/stack-trace.json`,
    `${registry}/code-block.json`,
  ])
  for (const invalid of ["../button", "https://example.com", "@other/button", "registry"]) {
    assert.throws(() => componentUrls([invalid]), /Invalid component/)
  }
})

test("all registry items provide their local imports", () => {
  const read = name => JSON.parse(readFileSync(`public/r/${name}.json`, "utf8"))
  const items = new Map(read("registry").items.map(({ name }) => [componentUrls([name])[0], read(name)]))

  function collect(url, files, visiting) {
    assert.ok(!visiting.has(url), `Circular dependency: ${url}`)
    const item = items.get(url)
    assert.ok(item, `Unknown registry dependency: ${url}`)
    visiting.add(url)
    for (const dep of item.registryDependencies ?? []) collect(dep, files, visiting)
    visiting.delete(url)
    for (const file of item.files) {
      files.set(file.path.replace(/^src\//, "@/").replace(/\.tsx?$/, ""), file.content)
    }
  }

  for (const [url, item] of items) {
    const files = new Map()
    collect(url, files, new Set())
    for (const source of files.values()) {
      for (const [, path] of source.matchAll(/from\s+["'](@\/[^"']+)["']/g)) {
        // shadcn init provides the project's cn helper.
        if (path !== "@/lib/utils") assert.ok(files.has(path), `${item.name} needs ${path}`)
      }
    }
  }
})
