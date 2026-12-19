import assert from "node:assert/strict"
import { execFileSync, spawnSync } from "node:child_process"
import fs, { existsSync, cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { syncBuiltinESMExports } from "node:module"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { test } from "node:test"
import { gzipSync } from "node:zlib"
import { templateIds, withTemplate } from "./templates.mjs"
import { encodeTemplate, templateFiles } from "../../scripts/templates.mjs"
import { backupIds, saveBackups } from "./backups.mjs"
import { planConflicts, rewriteFile, sameSource } from "./conflicts.mjs"
import { createInstaller } from "./engine.mjs"
import { withRollback } from "./rollback.mjs"
import { preflightAdd } from "./preflight.mjs"
import { printPreview } from "./terminal.mjs"
import { upstream } from "./upstream.mjs"
import { createProgram } from "./commands.mjs"
import { componentUrls, registry, missingMessage, collectItems } from "./registry.mjs"

const { version } = JSON.parse(readFileSync("package.json", "utf8"))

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

test("resolve Velvet names and deduplicate namespaced components", () => {
  assert.deepEqual(componentUrls(["stack-trace", "@velvet/code-block", "@velvet/stack-trace"]), [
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

function fixture(t, answers = []) {
  const calls = []
  t.mock.method(globalThis, "fetch", async url => {
    assert.equal(new URL(url).origin, new URL(registry).origin)
    return new Response(readFileSync(`public${new URL(url).pathname}`))
  })
  const execute = (...args) => createProgram({
    version,
    run: args => calls.push(args),
    interactive: answers.length > 0,
    ask: async () => answers.shift(),
  }).parseAsync(args, { from: "user" })
  return { calls, execute }
}

test("init and add use the same registry and preserve flags", async t => {
  const { execute, calls } = fixture(t)
  await execute("init", "button", "--no-monorepo", "--rtl")
  await execute("add", "button", "@velvet/button", "-c", ".", "--path", "ui files", "--dry-run")
  assert.equal(globalThis.fetch.mock.callCount(), 0)
  assert.deepEqual(calls, [
    { action: "init", names: ["button"], cwd: process.cwd(), monorepo: false, rtl: true },
    { action: "add", names: ["button"], cwd: process.cwd(), path: "ui files", dryRun: true },
  ])
})

function temporaryDirectory(t) {
  const cwd = mkdtempSync(join(tmpdir(), "velvet-add-"))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  return cwd
}

function unconfiguredApp(t) {
  const cwd = temporaryDirectory(t)
  writeFileSync(join(cwd, "package.json"), "{}")
  return cwd
}

test("each project downloads only its Velvet archive and cleans up after use", async t => {
  const request = t.mock.method(globalThis, "fetch", async url => {
    const match = url.match(/^https:\/\/velvet\.shishishi\.cc\/templates\/([a-z-]+)\.json\.gz$/)
    assert.ok(match)
    return new Response(encodeTemplate(match[1]))
  })
  for (const id of templateIds) {
    const dir = await withTemplate(id, root => {
      for (const [file, text] of Object.entries(templateFiles(id))) {
        assert.equal(readFileSync(join(root, id, file), "utf8"), text)
      }
      return root
    })
    assert.equal(existsSync(dir), false)
  }
  assert.equal(request.mock.callCount(), 10)
})

test("bad archives and missing templates stop before the installer", async t => {
  const install = () => assert.fail("unexpected installation")
  const request = t.mock.method(globalThis, "fetch", async () => new Response("", { status: 404 }))
  await assert.rejects(withTemplate("next-app", install), /HTTP 404/)
  request.mock.mockImplementationOnce(async () => new Response("invalid"))
  await assert.rejects(withTemplate("next-app", install), /Invalid Velvet template archive/)
  for (const path of ["../outside", "/absolute", "C:\\outside", ".git/config"]) {
    request.mock.mockImplementationOnce(async () => new Response(gzipSync(JSON.stringify({
      version: 1, id: "next-app", files: { "package.json": "{}", [path]: "" },
    }))))
    await assert.rejects(withTemplate("next-app", install), /Invalid file/)
  }
  let temp
  request.mock.mockImplementationOnce(async () => new Response(encodeTemplate("next-app")))
  await assert.rejects(withTemplate("next-app", root => {
    temp = root
    throw new Error("cancelled")
  }), /cancelled/)
  assert.equal(existsSync(temp), false)
})

test("all monorepo templates provide the Velvet homepage and shared UI exports", () => {
  for (const [template, entry] of Object.entries({
    next: "app/page.tsx", vite: "src/App.tsx", start: "src/routes/index.tsx",
    astro: "src/pages/index.astro", "react-router": "app/routes/home.tsx",
  })) {
    const root = `templates/${template}-monorepo`
    assert.match(readFileSync(join(root, "apps/web", entry), "utf8"), /VelvetExample/)
    const config = JSON.parse(readFileSync(join(root, "apps/web/components.json"), "utf8"))
    assert.equal(config.aliases.ui, "@workspace/ui/components/ui")
    const ui = JSON.parse(readFileSync(join(root, "packages/ui/package.json"), "utf8"))
    assert.equal(ui.exports["./lib/motion"], "./src/lib/motion.tsx")
    assert.equal(ui.exports["./lib/i18n"], "./src/lib/i18n.tsx")
  }
})

test("add scaffolds a selected framework and installs into the new app only", async t => {
  const cwd = temporaryDirectory(t)
  const app = join(cwd, "demo")
  const calls = []
  const answers = [{ template: "vite" }, { name: "demo" }]
  await createProgram({
    version, interactive: true, ask: async () => answers.shift(),
    run: args => {
      calls.push(args)
      if (args.action === "init") {
        cpSync("templates/vite-app", app, { recursive: true })
        for (const file of ["package.json", "components.json"]) writeFileSync(join(app, file), "{}")
      }
    },
  }).parseAsync(["add", "button", "dialog", "-c", cwd, "--path", "widgets", "--silent"], { from: "user" })
  assert.equal(calls[0].id, "vite-app")
  assert.deepEqual(calls[0].names, ["badge", "button", "card", "kbd", "separator"])
  assert.deepEqual(calls.slice(1), [
    { action: "add", names: ["button", "dialog"], cwd: app, path: "widgets", silent: true },
  ])
  assert.match(readFileSync(join(app, "src/App.tsx"), "utf8"), /VelvetExample as App/)
})

test("empty directory add respects cancellation, previews and project boundaries", async t => {
  const cwd = temporaryDirectory(t)
  const next = { template: "next" }
  const { execute, calls } = fixture(t, [{}, next, {}, next, { name: "../bad" }, next, { name: "taken" }])
  const args = ["add", "button", "-c", cwd]
  await assert.rejects(execute(...args, "--dry-run"), /Preview requires/)
  await execute(...args)
  await execute(...args)
  await assert.rejects(execute(...args), /directory separators/)
  mkdirSync(join(cwd, "taken"))
  await assert.rejects(execute(...args), /already exists/)
  await assert.rejects(execute(...args, "--yes"), /velvet-cli create/)
  assert.deepEqual(calls, [])
})

test("create and init install the interactive starter once across framework entries", async t => {
  const cwd = temporaryDirectory(t)
  for (const [template, entry] of Object.entries({
    next: "app/page.tsx", vite: "src/App.tsx", start: "src/routes/index.tsx",
    astro: "src/pages/index.astro", "react-router": "app/routes/home.tsx",
  })) {
    const app = join(cwd, template)
    const calls = []
    await createProgram({
      version, interactive: false,
      run: args => {
        calls.push(args)
        if (args.action !== "init") return
        assert.equal(args.id, template + "-app")
        cpSync(`templates/${template}-app`, app, { recursive: true })
        for (const file of ["package.json", "components.json"]) writeFileSync(join(app, file), "{}")
      },
    }).parseAsync([template === "next" ? "init" : "create", "button", "dialog", "-c", cwd,
      "--template", template, "--name", template], { from: "user" })
    assert.ok(!calls[0].monorepo)
    assert.equal(calls.length, 1)
    assert.deepEqual(calls[0].names, ["badge", "button", "card", "kbd", "separator", "dialog"])
    assert.equal(calls[0].overwrite, true)
    const page = readFileSync(join(app, entry), "utf8")
    assert.match(page, /VelvetExample/)
    if (template === "astro") assert.match(page, /layouts[\s\S]*client:load/)
    if (template === "start") assert.match(page, /createFileRoute/)
    const source = readFileSync(join(app, entry.split("/")[0], "velvet-example.tsx"), "utf8")
    for (const item of ["Badge", "Button", "Card", "Kbd", "Separator"]) assert.ok(source.includes("<" + item))
  }
})

test("only explicit --monorepo scaffolds a workspace and targets apps/web", async t => {
  for (const action of ["create", "init", "add"]) {
    const cwd = temporaryDirectory(t)
    const app = join(cwd, "demo/apps/web")
    const calls = []
    const answers = [{ template: "next" }, { name: "demo" }, { preset: "velvet" }]
    const flags = action === "add" ? [] : ["--template", "next", "--name", "demo"]
    await createProgram({
      version, interactive: action === "add", ask: async () => answers.shift(),
      run: args => {
        calls.push(args)
        if (args.action !== "init") return
        assert.equal(args.id, "next-monorepo")
        cpSync("templates/next-monorepo", join(cwd, "demo"), { recursive: true })
      },
    }).parseAsync([action, "dialog", "-c", cwd, "--monorepo", ...flags], { from: "user" })
    assert.ok(calls[0].monorepo)
    assert.equal(calls.length, 1)
    assert.deepEqual(calls[0].names, ["badge", "button", "card", "kbd", "separator", "dialog"])
    assert.equal(calls[0].overwrite, true)
    const source = readFileSync(join(app, "app/velvet-example.tsx"), "utf8")
    assert.ok(source.includes("@workspace/ui/components/ui/button"))
    assert.ok(!source.includes("@/components/ui/"))
  }
})

test("existing project pages are never replaced by the starter", async t => {
  const cwd = unconfiguredApp(t)
  const page = join(cwd, "src/App.tsx")
  mkdirSync(join(cwd, "src"))
  writeFileSync(page, "my page")
  const { execute, calls } = fixture(t)
  await execute("init", "--template", "vite", "-c", cwd)
  assert.equal(calls.length, 1)
  assert.equal(readFileSync(page, "utf8"), "my page")
})

test("first add confirms and selects a preset, initializes the selected app and preserves add flags", async t => {
  const cwd = unconfiguredApp(t)
  const calls = []
  const ask = t.mock.fn(async q => q.name === "preset" ? { preset: "iris" } : { proceed: true })
  await createProgram({
    version, interactive: true, ask,
    run: args => calls.push(args),
  }).parseAsync(["add", "button", "dialog", "-c", cwd, "--path", "widgets"], { from: "user" })
  assert.equal(ask.mock.callCount(), 2)
  assert.equal(ask.mock.calls[0].arguments[0].initial, true)
  assert.deepEqual(calls, [
    { action: "init", cwd, yes: true, preset: "iris", names: ["button", "dialog"], path: "widgets" },
  ])
})

test("first add never initializes on cancellation, missing consent or preview", async t => {
  const cwd = unconfiguredApp(t)
  const { execute, calls } = fixture(t, [{ proceed: false }, {}])
  const args = ["add", "button", "-c", cwd]
  await execute(...args)
  await execute(...args)
  await assert.rejects(execute(...args), /add --yes/)
  for (const flag of ["--dry-run", "--diff", "--view"]) {
    await assert.rejects(execute(...args, "--yes", flag), /Preview requires components.json/)
  }
  assert.deepEqual(calls, [])
})

test("a missing second component stops first add before setup or package installation", async t => {
  const cwd = temporaryDirectory(t)
  cpSync("templates/vite-app", cwd, { recursive: true })
  const css = readFileSync(join(cwd, "src/index.css"))
  const requests = t.mock.method(globalThis, "fetch", async url => {
    if (url.endsWith("/dialg.json")) return new Response(null, { status: 404 })
    return new Response(readFileSync("public" + new URL(url).pathname))
  })
  await assert.rejects(createProgram({ version, interactive: false, run: createInstaller() })
    .parseAsync(["add", "button", "dialg", "--yes", "-c", cwd], { from: "user" }), /Did you mean dialog/)
  assert.ok(requests.mock.calls.every(call => !call.arguments[0].includes("/presets/")))
  assert.equal(existsSync(join(cwd, "components.json")), false)
  assert.equal(existsSync(join(cwd, "src/lib/utils.ts")), false)
  assert.equal(existsSync(join(cwd, "src/components/ui/button.tsx")), false)
  assert.deepEqual(readFileSync(join(cwd, "src/index.css")), css)
})

test("interactive launcher opens the picker and respects cancellation", async t => {
  const { execute, calls } = fixture(t, [{ action: "add" }, { selected: ["button", "dialog"] }, {}])
  await execute()
  await execute("add")
  assert.deepEqual(calls, [{ action: "add", names: ["button", "dialog"], cwd: process.cwd() }])
})

test("add --all expands only Velvet URLs", async t => {
  const { execute, calls } = fixture(t)
  await execute("add", "--all", "--dry-run")
  const { items } = JSON.parse(readFileSync("public/r/registry.json"))
  assert.deepEqual(componentUrls(calls[0].names).sort(), componentUrls(items.map(i => i.name)).sort())
  assert.equal(calls[0].dryRun, true)
})

test("view fetches the index only after a missing component", async t => {
  const { execute, calls } = fixture(t)
  globalThis.fetch.mock.mockImplementationOnce(async () => new Response("", { status: 404 }))
  await assert.rejects(execute("view", "dialg"), /Did you mean dialog/)
  assert.deepEqual(globalThis.fetch.mock.calls.map(call => call.arguments[0]), [
    `${registry}/dialg.json`, `${registry}/registry.json`,
  ])
  assert.deepEqual(calls, [])
})

test("installer uses Velvet suggestions on a missing item", async t => {
  fixture(t)
  globalThis.fetch.mock.mockImplementationOnce(async () => new Response("", { status: 404 }))
  await assert.rejects(createInstaller()({ action: "add", cwd: process.cwd(), names: ["trace"], dryRun: true }), /stack-trace/)
  assert.equal(globalThis.fetch.mock.callCount(), 2)
  assert.match(await missingMessage("button"), /listed but its source is unavailable/)
})

test("add requires an explicit overwrite flag to force replacement", async t => {
  const { execute, calls } = fixture(t)
  await execute("add", "button", "--diff", "button.tsx")
  await execute("add", "button", "--diff")
  await execute("add", "button", "--dry-run")
  await execute("add", "button", "--yes")
  await execute("add", "button", "--overwrite")
  const base = { action: "add", names: ["button"], cwd: process.cwd() }
  assert.deepEqual(calls, [
    { ...base, diff: "button.tsx" }, { ...base, diff: true }, { ...base, dryRun: true },
    { ...base, yes: true }, { ...base, overwrite: true },
  ])
})

test("search, view and offline info provide machine-readable output", async t => {
  const { execute } = fixture(t)
  const output = []
  t.mock.method(console, "log", text => output.push(JSON.parse(text)))
  await execute("search", "CODE", "block", "--type", "ui", "--json")
  await execute("view", "button", "--json")
  await execute("info", "--json")
  assert.ok(output[0].some(item => item.name === "code-block"))
  assert.match(output[1][0].files[0].content, /Button/)
  assert.equal(output[2].project, "velvet-ui")
  assert.equal(globalThis.fetch.mock.callCount(), 2)
})

test("registry errors stop before invoking the engine", async t => {
  const { execute, calls } = fixture(t)
  globalThis.fetch.mock.mockImplementationOnce(async () => new Response("", { status: 503 }))
  globalThis.fetch.mock.mockImplementationOnce(async () => new Response("", { status: 503 }), 1)
  await assert.rejects(execute("add", "--all"), /HTTP 503/)
  globalThis.fetch.mock.mockImplementationOnce(async () => new Response("<html>"))
  await assert.rejects(execute("add", "--all"), /Invalid registry response/)
  assert.deepEqual(calls, [])
})

test("Velvet headings stay out of machine-readable output", () => {
  assert.match(run("add", "--help"), /◆ Velvet UI/)
  assert.match(run("info"), /◆ Velvet UI/)
  assert.equal(JSON.parse(run("info", "--json")).project, "velvet-ui")
  assert.equal(run("--version").trim(), version, "Run node scripts/sync-cli-version.mjs")
  assert.equal(JSON.parse(run("info", "--json")).version, version)
  assert.ok(run("--help").includes(`v${version}`))
})

test("installer failures retain Velvet guidance and a nonzero exit status", t => {
  const result = spawnSync(process.execPath, [
    "--import", "data:text/javascript," + encodeURIComponent(offlineRegistry),
    "packages/cli/index.mjs", "init", "-c", unconfiguredApp(t),
  ], { encoding: "utf8" })
  assert.equal(result.status, 1)
  assert.match(result.stderr, /Velvet CLI.*No supported framework/)
  assert.match(result.stderr, /Tailwind CSS/)
  assert.match(result.stderr, /No import alias/)
  assert.doesNotMatch(result.stderr, /GET /)
  assert.doesNotMatch(result.stderr, /shadcn@/)
})

test("Velvet is the default preset and matches the site configuration", async t => {
  const { execute, calls } = fixture(t)
  await execute("init", "--preset", "velvet")
  assert.deepEqual(calls, [{ action: "init", cwd: process.cwd(), names: [], preset: "velvet" }])
  assert.throws(() => run("init", "--preset", "nova"), /velvet/)
  const preset = JSON.parse(readFileSync("public/presets/velvet.json", "utf8"))
  const site = JSON.parse(readFileSync("components.json", "utf8"))
  for (const key of ["style", "iconLibrary", "menuColor", "menuAccent"]) assert.equal(preset.config[key], site[key])
  assert.equal(preset.config.tailwind.baseColor, site.tailwind.baseColor)
  const css = readFileSync("src/app/globals.css", "utf8")
  for (const [selector, mode] of [[":root", "light"], [".dark", "dark"], ["@theme inline", "theme"]]) {
    const block = css.split(selector + " {")[1].split("}")[0]
    for (const [,key,value] of block.matchAll(/--([\w-]+): ([^;]+);/g)) {
      if (mode === "theme" && !key.startsWith("radius-")) continue
      assert.equal(preset.cssVars[mode][mode === "theme" ? "--" + key : key], value, key)
    }
  }
  assert.equal(preset.files[0].content, readFileSync("src/lib/utils.ts", "utf8"))
})

test("concurrent suggestions share one index request and retry a transient failure", async t => {
  fixture(t)
  globalThis.fetch.mock.mockImplementationOnce(async () => new Response("", { status: 502 }))
  const [first, second] = await Promise.all([missingMessage("buton"), missingMessage("dialg")])
  assert.match(first, /button/)
  assert.match(second, /dialog/)
  assert.equal(globalThis.fetch.mock.callCount(), 2)
})

test("diff and update are no longer standalone commands", () => {
  assert.doesNotMatch(run("--help"), /^  (diff|update)\b/m)
})

test("dependency traversal rejects external URLs and cycles before installation", async () => {
  await assert.rejects(collectItems(["button"], async () => ({
    registryDependencies: ["https://other.example/r/button.json"],
  })), /external/)
  await assert.rejects(collectItems(["button"], async () => ({
    registryDependencies: componentUrls(["button"]),
  })), /Circular/)
})

const offlineRegistry = `
    import { readFileSync } from "node:fs"
    globalThis.fetch = async input => {
      const url = new URL(input)
      if (url.origin !== "${new URL(registry).origin}") throw new Error("Unexpected URL " + url)
      console.error("GET " + url.pathname)
      if (url.pathname.startsWith("/templates/")) {
        const { encodeTemplate } = await import("${new URL("../../scripts/templates.mjs", import.meta.url).href}")
        return new Response(encodeTemplate(url.pathname.split("/").pop().split(".")[0]))
      }
      return Response.json(JSON.parse(readFileSync("public" + url.pathname, "utf8")))
    }
  `

test("real init writes Velvet tokens, fonts and helpers without upstream requests", { skip: process.platform === "win32" }, t => {
  const root = temporaryDirectory(t)
  const cwd = join(root, "web")
  cpSync("templates/vite-app", cwd, { recursive: true })
  for (const manager of ["npm", "pnpm", "yarn", "bun"]) {
    writeFileSync(join(root, manager), "#!/bin/sh\nexit 0\n", { mode: 0o755 })
  }
  const result = spawnSync(process.execPath, [
    "--import", "data:text/javascript," + encodeURIComponent(offlineRegistry),
    "packages/cli/index.mjs", "init", "--cwd", cwd,
    "--preset", "velvet", "--yes", "--template", "vite",
  ], { encoding: "utf8", timeout: 15000, env: { ...process.env, PATH: root } })
  const output = result.stdout + result.stderr
  assert.equal(result.status, 0, output)
  assert.match(result.stdout, /✓ Verifying framework. Found Vite\./)
  assert.match(result.stdout, /✓ Validating Tailwind CSS. Found v4\./)
  assert.match(result.stdout, /✓ Validating import aliases\./)
  assert.equal(output.split("GET /presets/velvet.json").length - 1, 1)
  const config = JSON.parse(readFileSync(join(cwd, "components.json"), "utf8"))
  assert.equal(config.style, "base-luma")
  assert.equal(config.iconLibrary, "lucide")
  const css = readFileSync(join(cwd, config.tailwind.css), "utf8")
  for (const token of ["--radius: 0.625rem", "Inter Variable", "Geist Mono Variable", ".dark", "--radius-4xl: calc(var(--radius) * 2.6)"]) {
    assert.ok(css.includes(token), token)
  }
  assert.match(readFileSync(join(cwd, "src/lib/utils.ts"), "utf8"), /export .*cn/)
  assert.ok(existsSync(join(cwd, "src/components/ui/button.tsx")))
})

test("the Velvet CLI reads each Velvet JSON once per preview", () => {
  const result = spawnSync(process.execPath, [
    "--import", "data:text/javascript," + encodeURIComponent(offlineRegistry),
    "packages/cli/index.mjs",
    "add", "stack-trace", "code-block", "--dry-run",
  ], { encoding: "utf8", timeout: 15000 })
  const output = result.stdout + result.stderr
  assert.equal(result.status, 0, output)
  assert.doesNotMatch(output, /GET \/presets/)
  assert.match(output, /velvet-cli add stack-trace code-block/)
  const paths = [...output.matchAll(/GET (\/r\/[a-z0-9-]+\.json)/g)].map(match => match[1])
  assert.deepEqual(paths.sort(), [
    "/r/button.json", "/r/code-block.json", "/r/collapsible.json",
    "/r/motion.json", "/r/stack-trace.json",
  ])
})

test("coexistence aliases are valid for every UI item and only rewrite module paths", () => {
  const read = name => JSON.parse(readFileSync(`public/r/${name}.json`, "utf8"))
  for (const item of read("registry").items) {
    for (const file of read(item.name).files) {
      if (file.type !== "registry:ui") continue
      const key = file.path.replace(/^src\//, "@/").replace(/\.tsx?$/, "")
      const copy = rewriteFile(file, new Set([key]))
      assert.match(copy.content, / as Velvet[A-Z]/)
      assert.doesNotThrow(() => rewriteFile(copy, new Set([key])))
    }
  }
  const content = 'const sample = "@/components/ui/button"'
  assert.equal(rewriteFile({ path: "demo.ts", content }, new Set(["@/components/ui/button"])).content, content)
})

test("keep both preserves the original and routes later previews to the Velvet module", async t => {
  const cwd = temporaryDirectory(t)
  cpSync("templates/vite-app", cwd, { recursive: true })
  cpSync("components.json", join(cwd, "components.json"))
  const dir = join(cwd, "src/components/ui")
  mkdirSync(dir, { recursive: true })
  const original = join(dir, "button.tsx")
  const sibling = join(dir, "velvet-button.tsx")
  writeFileSync(original, "export const Button = 1")
  fixture(t)
  const config = await upstream("get-config").getConfig(cwd)
  const files = (await collectItems(["alert-dialog", "button"])).flatMap(item => item.files)
  const review = (ask, flags = {}) => planConflicts(files, config, { cwd, ...flags }, ask, true)
  const plan = await review(async prompt => {
    assert.deepEqual(prompt.choices.map(x => x.title), ["Keep both", "View diff", "Backup & replace", "Replace", "Skip", "Cancel"])
    return { choice: "copy" }
  })
  const copied = plan.find(file => file.target === sibling)
  assert.match(copied.incoming, /Button as VelvetButton,/)
  assert.match(plan.find(file => file.target.endsWith("alert-dialog.tsx")).incoming, /from "@\/components\/ui\/velvet-button"/)
  assert.equal(copied.status, "Create")
  assert.equal(await review(async () => ({})), null)
  assert.equal((await review(async () => ({ choice: "replace" }))).find(file => file.target === original).status, "Update")
  writeFileSync(sibling, copied.incoming + "\n// local edits")
  for (const flag of ["preview", "overwrite"]) {
    const next = await review(() => assert.fail("unexpected prompt"), { [flag]: true })
    assert.ok(next.some(file => file.target === sibling))
  }
  assert.equal(await review(async prompt => {
    assert.match(prompt.message, /velvet-button\.tsx/)
    assert.equal(prompt.choices[prompt.initial].title, "View diff")
    return { choice: "cancel" }
  }), null)
  assert.equal(readFileSync(original, "utf8"), "export const Button = 1")
  writeFileSync(sibling, "unrelated")
  await assert.rejects(review(async prompt => {
    assert.doesNotMatch(prompt.message, /velvet-button/)
    assert.deepEqual(prompt.choices.map(x => x.title), ["View diff", "Backup & replace", "Replace", "Skip", "Cancel"])
    writeFileSync(original, "new changes")
    return { choice: "replace" }
  }), /changed during review/)
})

function backupBatches(root) {
  const dir = join(root, ".velvet/backups")
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter(entry => entry.isDirectory()).map(entry => join(dir, entry.name))
}

test("one monorepo backup preserves paths and refuses files outside the workspace", t => {
  const root = temporaryDirectory(t)
  const app = join(root, "apps/web")
  const ui = join(root, "packages/ui")
  mkdirSync(app, { recursive: true })
  mkdirSync(ui, { recursive: true })
  writeFileSync(join(root, "pnpm-workspace.yaml"), "packages: ['apps/*', 'packages/*']")
  const files = [join(app, "button.tsx"), join(ui, "button.tsx")]
  files.forEach((file, i) => writeFileSync(file, String(i)))
  const batch = saveBackups(app, files)
  assert.deepEqual(backupBatches(root), [batch])
  assert.equal(readFileSync(join(batch, "apps/web/button.tsx"), "utf8"), "0")
  assert.equal(readFileSync(join(batch, "packages/ui/button.tsx"), "utf8"), "1")
  assert.equal(existsSync(join(app, ".velvet")), false)
  assert.throws(() => saveBackups(app, [join(temporaryDirectory(t), "outside.tsx")]), /outside the project/)
})

test("upgrade review defers backups until every choice is confirmed and never reuses a backup", async t => {
  const cwd = temporaryDirectory(t)
  cpSync("templates/vite-app", cwd, { recursive: true })
  cpSync("components.json", join(cwd, "components.json"))
  const dir = join(cwd, "src/components/ui")
  mkdirSync(dir, { recursive: true })
  const button = join(dir, "button.tsx")
  const slider = join(dir, "slider.tsx")
  const local = Buffer.from("export const Button = 'custom'\r\n")
  writeFileSync(button, local)
  writeFileSync(slider, "export const Slider = 1")
  fixture(t)
  const config = await upstream("get-config").getConfig(cwd)
  const files = (await collectItems(["button", "slider"])).flatMap(item => item.files)
  const review = (...choices) => planConflicts(files, config, { cwd }, async () => ({ choice: choices.shift() }), true)
  const output = []
  t.mock.method(console, "log", line => output.push(line))
  assert.equal(await review("backup", "cancel"), null)
  assert.equal(existsSync(join(cwd, ".velvet")), false)
  const plan = await review("diff", "backup", "skip")
  assert.match(output[0], /-export const Button = 'custom'/)
  assert.ok(output[1].includes(join(".velvet", "backups")))
  const [first] = backupBatches(cwd)
  const buttonBackup = join(first, "src/components/ui/button.tsx")
  assert.deepEqual(plan.map(file => file.status), ["Create", "Update", "Kept"])
  assert.deepEqual(readFileSync(buttonBackup), local)
  writeFileSync(button, "another edit")
  await review("backup", "backup")
  const second = backupBatches(cwd).find(dir => dir !== first)
  assert.deepEqual(readFileSync(buttonBackup), local)
  assert.equal(readFileSync(join(second, "src/components/ui/button.tsx"), "utf8"), "another edit")
  assert.equal(readFileSync(join(second, "src/components/ui/slider.tsx"), "utf8"), "export const Slider = 1")
  assert.equal(existsSync(join(first, "src/components/ui/slider.tsx")), false)
  assert.equal(existsSync(slider + ".bak"), false)
  assert.equal(readFileSync(slider, "utf8"), "export const Slider = 1")
  const copy = t.mock.method(fs, "copyFileSync", () => { throw new Error("Disk full") })
  syncBuiltinESMExports()
  try {
    await assert.rejects(review("backup", "replace"), /Disk full/)
    assert.equal(backupBatches(cwd).length, 2)
    assert.equal(readFileSync(button, "utf8"), "another edit")
    assert.equal(readFileSync(slider, "utf8"), "export const Slider = 1")
  } finally {
    copy.mock.restore()
    syncBuiltinESMExports()
  }
})

test("mixed upgrade backs up the Velvet copy, skips its parent and leaves the original intact", { skip: process.platform === "win32" }, t => {
  const root = temporaryDirectory(t)
  const cwd = join(root, "web")
  cpSync("templates/vite-app", cwd, { recursive: true })
  cpSync("components.json", join(cwd, "components.json"))
  const dir = join(cwd, "src/components/ui")
  mkdirSync(dir, { recursive: true })
  const target = join(dir, "velvet-button.tsx")
  const original = join(dir, "button.tsx")
  const dialog = join(dir, "alert-dialog.tsx")
  const local = "// @velvet-cli src/components/ui/button.tsx\r\n// local edit\r\n"
  writeFileSync(original, "original")
  writeFileSync(target, local)
  writeFileSync(dialog, "keep this dialog")
  for (const manager of ["npm", "pnpm", "yarn", "bun"]) {
    writeFileSync(join(root, manager), "#!/bin/sh\nexit 0\n", { mode: 0o755 })
  }
  const injected = `
    import prompts from "${import.meta.resolve("prompts")}"
    Object.defineProperty(process.stdin, "isTTY", { value: true })
    prompts.inject(["backup", "skip", "cancel"])
  `
  const result = spawnSync(process.execPath, [
    "--import", "data:text/javascript," + encodeURIComponent(offlineRegistry + injected),
    "packages/cli/index.mjs", "add", "alert-dialog", "--cwd", cwd,
  ], { encoding: "utf8", timeout: 15000, env: { ...process.env, PATH: root } })
  assert.equal(result.status, 0, result.stdout + result.stderr)
  const [batch] = backupBatches(cwd)
  assert.equal(readFileSync(join(batch, "src/components/ui/velvet-button.tsx"), "utf8"), local)
  assert.equal(existsSync(join(batch, "src/components/ui/alert-dialog.tsx")), false)
  assert.equal(existsSync(target + ".bak"), false)
  assert.match(readFileSync(target, "utf8"), /Button as VelvetButton/)
  assert.equal(readFileSync(original, "utf8"), "original")
  assert.equal(readFileSync(dialog, "utf8"), "keep this dialog")
  assert.equal(existsSync(dialog + ".bak"), false)
})

function restoreFixture(t) {
  const cwd = temporaryDirectory(t)
  const dir = join(cwd, "src/components/ui")
  mkdirSync(dir, { recursive: true })
  const button = join(dir, "velvet-button.tsx")
  const slider = join(dir, "slider.tsx")
  writeFileSync(button, "old button\r\n")
  writeFileSync(slider, "old slider")
  const batch = saveBackups(cwd, [button, slider])
  const id = batch.split(/[\\/]/).at(-1)
  writeFileSync(button, "new button")
  writeFileSync(slider, "new slider")
  return { cwd, dir, button, slider, batch, id }
}

test("restore lists and previews a local batch without writes or an implicit non-interactive restore", t => {
  const { cwd, button, id } = restoreFixture(t)
  const restore = (...args) => run("restore", "-c", cwd, ...args)
  assert.ok(restore("--list").includes(id))
  assert.match(restore("button", "--diff", "--yes"), /-new button[\s\S]*\+old button/)
  assert.match(restore("--all", "--dry-run"), /slider.tsx/)
  assert.throws(() => restore("button"), /--yes/)
  assert.throws(() => restore("--all", "button", "--yes"), /separately/)
  assert.throws(() => restore("button", "missing", "--yes"), /No backup for missing/)
  assert.throws(() => restore("--from", "..", "--all", "--yes"), /Unknown backup ID/)
  assert.equal(readFileSync(button, "utf8"), "new button")
  assert.equal(backupBatches(cwd).length, 1)
})

test("restore by component name or explicit batch backs up current files and recreates deleted ones", t => {
  const { cwd, dir, button, slider, id } = restoreFixture(t)
  const original = join(dir, "button.tsx")
  writeFileSync(original, "independent")
  run("restore", "@velvet/button", "--yes", "-c", cwd)
  assert.equal(readFileSync(button, "utf8"), "old button\r\n")
  assert.equal(readFileSync(original, "utf8"), "independent")
  assert.equal(readFileSync(slider, "utf8"), "new slider")
  const undo = backupBatches(cwd).find(path => !path.endsWith(id))
  assert.equal(readFileSync(join(undo, "src/components/ui/velvet-button.tsx"), "utf8"), "new button")
  assert.equal(existsSync(join(undo, "src/components/ui/slider.tsx")), false)
  fs.unlinkSync(slider)
  run("restore", "--all", "--from", id, "--yes", "-c", cwd)
  assert.equal(readFileSync(slider, "utf8"), "old slider")
  assert.equal(backupBatches(cwd).length, 2)
  assert.match(run("restore", "--all", "--from", id, "--yes", "-c", cwd), /Already up to date/)
})

test("interactive restore supports cancellation, file selection and all files", async t => {
  const { cwd, id, button, slider } = restoreFixture(t)
  const { execute, calls } = fixture(t, [
    { id }, { selection: ["*"] }, { confirm: false },
    { id }, { selection: ["src/components/ui/slider.tsx"] }, { confirm: true },
    { id }, { selection: ["*"] }, { confirm: true },
  ])
  t.mock.method(console, "log", () => {})
  await execute("restore", "-c", cwd)
  assert.equal(backupBatches(cwd).length, 1)
  await execute("restore", "-c", cwd)
  assert.equal(readFileSync(slider, "utf8"), "old slider")
  assert.equal(readFileSync(button, "utf8"), "new button")
  await execute("restore", "-c", cwd)
  assert.equal(readFileSync(button, "utf8"), "old button\r\n")
  assert.equal(globalThis.fetch.mock.callCount(), 0)
  assert.deepEqual(calls, [])
})

test("monorepo restore refuses ambiguous names and accepts project-relative paths", t => {
  const root = temporaryDirectory(t)
  writeFileSync(join(root, "package.json"), JSON.stringify({ workspaces: ["apps/*", "packages/*"] }))
  const dirs = ["apps/web", "packages/ui"].map(path => join(root, path))
  const files = dirs.map(dir => {
    mkdirSync(dir, { recursive: true })
    const path = join(dir, "button.tsx")
    writeFileSync(path, "old")
    return path
  })
  saveBackups(dirs[0], files)
  files.forEach(file => writeFileSync(file, "new"))
  assert.throws(() => run("restore", "button", "--yes", "-c", dirs[0]), /Multiple matches/)
  run("restore", "packages/ui/button.tsx", "--yes", "-c", dirs[0])
  assert.deepEqual(files.map(file => readFileSync(file, "utf8")), ["new", "old"])
})

test("restore stops if a file changes during review", async t => {
  const { cwd, id, button } = restoreFixture(t)
  t.mock.method(console, "log", () => {})
  const cli = createProgram({
    version, interactive: true,
    ask: async () => {
      writeFileSync(button, "concurrent edit")
      return { confirm: true }
    },
  })
  await assert.rejects(cli.parseAsync(["restore", "button", "-c", cwd, "--from", id], { from: "user" }), /changed during review/)
  assert.equal(readFileSync(button, "utf8"), "concurrent edit")
  assert.equal(backupBatches(cwd).length, 1)
})

test("restore rejects symlinks in backups and destinations", { skip: process.platform === "win32" }, t => {
  const { cwd, button, slider, batch } = restoreFixture(t)
  fs.unlinkSync(button)
  fs.symlinkSync(slider, button)
  assert.throws(() => run("restore", "--all", "--yes", "-c", cwd), /regular file/)
  fs.symlinkSync(slider, join(batch, "link.tsx"))
  assert.throws(() => run("restore", "--all", "--yes", "-c", cwd), /Unsafe backup/)
  assert.equal(readFileSync(slider, "utf8"), "new slider")
  assert.equal(backupBatches(cwd).length, 1)
})

test("restore rolls back earlier writes when a later file fails", async t => {
  const { cwd, id, button, slider } = restoreFixture(t)
  const { execute } = fixture(t)
  t.mock.method(console, "log", () => {})
  const rename = fs.renameSync
  const failing = t.mock.method(fs, "renameSync", (source, target) => {
    if (target === button) throw new Error("cannot replace button")
    return rename(source, target)
  })
  syncBuiltinESMExports()
  try {
    await assert.rejects(execute("restore", "--all", "--from", id, "-c", cwd, "--yes"), /cannot replace button/)
    assert.deepEqual(failing.mock.calls.map(call => call.arguments[1]).filter(path => path === slider || path === button), [slider, button, slider])
    assert.equal(readFileSync(slider, "utf8"), "new slider")
    assert.equal(readFileSync(button, "utf8"), "new button")
  } finally {
    failing.mock.restore()
    syncBuiltinESMExports()
  }
})

test("retention keeps the five newest complete batches even for rapid saves", t => {
  const root = temporaryDirectory(t)
  const file = join(root, "button.tsx")
  const batches = []
  t.mock.method(Date, "now", () => 1777777777777)
  for (let i = 0; i < 8; i++) {
    writeFileSync(file, String(i))
    batches.push(saveBackups(root, [file]))
  }
  assert.deepEqual(backupBatches(root).sort(), batches.slice(-5))
  assert.deepEqual(backupIds(root).map(id => readFileSync(join(root, ".velvet/backups", id, "button.tsx"), "utf8")), ["7", "6", "5", "4", "3"])
  assert.throws(() => saveBackups(root, [file, file]), /EEXIST/)
  assert.deepEqual(backupBatches(root).sort(), batches.slice(-5))
})

test("interactive cleanup cancels by default and deletes only selected backups", async t => {
  const { cwd, id, button, batch } = restoreFixture(t)
  const newer = saveBackups(cwd, [button])
  const { execute } = fixture(t, [{ selection: [id] }, {}, { selection: [id] }, { confirm: true }])
  t.mock.method(console, "log", () => {})
  await execute("restore", "--clean", "-c", cwd)
  assert.ok(existsSync(batch))
  await execute("restore", "--clean", "-c", cwd)
  assert.deepEqual(backupBatches(cwd), [newer])
  assert.equal(readFileSync(button, "utf8"), "new button")
  assert.equal(globalThis.fetch.mock.callCount(), 0)
})

test("script cleanup needs a scope and consent and ignores unrelated directories", t => {
  const { cwd, button, id } = restoreFixture(t)
  saveBackups(cwd, [button])
  const folders = ["notes", ".pending-123456"].map(name => join(cwd, ".velvet/backups", name))
  folders.forEach(dir => mkdirSync(dir))
  const clean = (...args) => run("restore", "-c", cwd, "--clean", ...args)
  assert.throws(() => clean("--yes"), /--from/)
  assert.throws(() => clean("--all"), /--yes/)
  assert.throws(() => clean("--from", "notes", "--yes"), /Unknown backup ID/)
  assert.throws(() => clean("button", "--all", "--yes"), /separately/)
  assert.throws(() => clean("--diff", "--all", "--yes"), /without/)
  assert.throws(() => clean("--from", id, "--all", "--yes"), /separately/)
  assert.ok(clean("--all", "--dry-run", "--yes").includes(id))
  assert.equal(backupIds(cwd).length, 2)
  clean("--from", id, "--yes")
  assert.equal(backupIds(cwd).length, 1)
  clean("--all", "--yes")
  assert.deepEqual(backupIds(cwd), [])
  assert.ok(folders.every(dir => existsSync(dir)))
  assert.ok(existsSync(join(cwd, ".velvet/backups/.gitignore")))
  assert.equal(readFileSync(button, "utf8"), "new button")
})

for (const id of templateIds) {
  test(`offline create installs Velvet into ${id}`, { skip: process.platform === "win32" }, t => {
    const cwd = temporaryDirectory(t)
    const mono = id.endsWith("-monorepo")
    const template = id.replace(/-(monorepo|app)$/, "")
    for (const manager of ["npm", "pnpm", "yarn", "bun"]) {
      writeFileSync(join(cwd, manager), "#!/bin/sh\necho 10.0.0\n", { mode: 0o755 })
    }
    const result = spawnSync(process.execPath, [
      "--import", "data:text/javascript," + encodeURIComponent(offlineRegistry),
      "packages/cli/index.mjs", "create", "alert-dialog", "--name", "demo", "-c", cwd,
      "--template", template, "--silent", "--pointer", ...(mono ? ["--monorepo"] : []),
    ], { encoding: "utf8", timeout: 15000, env: { ...process.env, PATH: cwd, npm_config_user_agent: "npm/10" } })
    assert.equal(result.status, 0, result.stdout + result.stderr)
    assert.equal(result.stdout, "")
    assert.equal(result.stderr.split("GET /r/button.json").length - 1, 1)
    const root = join(cwd, "demo")
    const ui = mono ? join(root, "packages/ui") : root
    assert.equal(JSON.parse(readFileSync(join(ui, ".velvet/config.json"))).preset, "velvet")
    if (mono) assert.equal(existsSync(join(root,"apps/web/.velvet/config.json")),false)
    const config = JSON.parse(readFileSync(join(ui, "components.json"), "utf8"))
    assert.deepEqual(Object.keys(config.registries ?? {}), [])
    const css = readFileSync(join(ui, config.tailwind.css), "utf8")
    assert.match(css, /cursor: pointer/)
    const dir = mono || ["vite", "astro", "start"].includes(template) ? "src" : template === "react-router" ? "app" : ""
    const component = readFileSync(join(ui, dir, "components/ui/alert-dialog.tsx"), "utf8")
    assert.equal(config.aliases.ui, mono ? "@workspace/ui/components/ui" : template === "react-router" ? "~/components/ui" : "@/components/ui")
    assert.ok(component.includes(config.aliases.ui + "/button"))
    if (mono) assert.ok(JSON.parse(readFileSync(join(root, "package.json"))).workspaces.length)
  })
}

test("diff and view share transformed output without altering local files or global hooks", async t => {
  fixture(t)
  const cwd = temporaryDirectory(t)
  cpSync("templates/react-router-app", cwd, { recursive: true })
  const config = JSON.parse(readFileSync("components.json"))
  config.aliases = Object.fromEntries(Object.entries(config.aliases).map(([key, path]) => [key, path.replace("@/", "~/")]))
  writeFileSync(join(cwd, "components.json"), JSON.stringify(config))
  const file = join(cwd, "app/components/ui/button.tsx")
  mkdirSync(join(cwd, "app/components/ui"), { recursive: true })
  writeFileSync(file, "export const Button = 'local'")
  const output = []
  t.mock.method(console, "log", line => output.push(line))
  const hooks = [globalThis.fetch, process.stdout.write, process.stderr.write, process.env.REGISTRY_URL]
  const install = createInstaller()
  const options = { action: "add", names: ["button"], cwd }
  await install({ ...options, diff: "button.tsx" })
  await install({ ...options, view: "button.tsx" })
  assert.match(output.join("\n"), /-export const Button = 'local'/)
  assert.ok(output.some(line => line.includes("~/lib/utils")))
  assert.equal(readFileSync(file, "utf8"), "export const Button = 'local'")
  assert.equal(existsSync(join(cwd, "app/lib/motion.tsx")), false)
  assert.equal(existsSync(join(cwd, ".velvet")), false)
  assert.deepEqual([globalThis.fetch, process.stdout.write, process.stderr.write, process.env.REGISTRY_URL], hooks)
})

test("invalid CSS stops preset changes before installation", { skip: process.platform === "win32" }, t => {
  const root = temporaryDirectory(t)
  const cwd = join(root, "web")
  cpSync("templates/vite-app", cwd, { recursive: true })
  const config = readFileSync("components.json", "utf8")
  writeFileSync(join(cwd, "components.json"), config)
  // Keep the file discoverable during preflight, then fail when PostCSS parses it.
  mkdirSync(join(cwd, "src/app"), { recursive: true })
  writeFileSync(join(cwd, "src/app/globals.css"), '@import "tailwindcss";\n.unclosed {')
  for (const manager of ["npm", "pnpm", "yarn", "bun"]) {
    writeFileSync(join(root, manager), "#!/bin/sh\nexit 0\n", { mode: 0o755 })
  }
  const result = spawnSync(process.execPath, [
    "--import", "data:text/javascript," + encodeURIComponent(offlineRegistry),
    "packages/cli/index.mjs", "init", "button", "--cwd", cwd, "--force", "--rtl",
  ], { encoding: "utf8", timeout: 15000, env: { ...process.env, PATH: root } })
  assert.equal(result.status, 1)
  assert.match(result.stderr, /Unclosed block/i)
  assert.doesNotMatch(result.stdout, /Installing packages/)
  assert.equal(readFileSync(join(cwd, "components.json"), "utf8"), config)
  assert.equal(existsSync(join(cwd, "src/lib/utils.ts")), false)
  assert.equal(existsSync(join(cwd, "src/components/ui/button.tsx")), false)
})

test("full registry preview reads each item once and skips presets for CSS variable projects", t => {
  const cwd = temporaryDirectory(t)
  cpSync("templates/vite-app", cwd, { recursive: true })
  cpSync("components.json", join(cwd, "components.json"))
  const result = spawnSync(process.execPath, [
    "--import", "data:text/javascript," + encodeURIComponent(offlineRegistry),
    "packages/cli/index.mjs", "add", "--all", "--dry-run", "-c", cwd,
  ], { encoding: "utf8", timeout: 30000 })
  assert.equal(result.status, 0, result.stderr)
  const { items } = JSON.parse(readFileSync("public/r/registry.json"))
  const requests = result.stderr.trim().split("\n").filter(line => line.startsWith("GET "))
  assert.deepEqual(requests.sort(), ["registry", ...items.map(item => item.name)].map(name => "GET /r/" + name + ".json").sort())
  assert.equal(existsSync(join(cwd, "src/components/ui/button.tsx")), false)
})

test("first add --yes initializes the project and keeps customized files", { skip: process.platform === "win32" }, t => {
  const root = temporaryDirectory(t)
  const cwd = join(root, "app")
  cpSync("templates/vite-app", cwd, { recursive: true })
  for (const manager of ["npm", "pnpm", "yarn", "bun"]) {
    writeFileSync(join(root, manager), `#!/bin/sh\necho "$@" >> "${root}/calls"\n`, { mode: 0o755 })
  }
  const ui = join(cwd, "src/components/ui")
  mkdirSync(ui, { recursive: true })
  writeFileSync(join(ui, "button.tsx"), "export const Button = 'custom'")
  const result = spawnSync(process.execPath, [
    "--import", "data:text/javascript," + encodeURIComponent(offlineRegistry),
    "packages/cli/index.mjs", "add", "alert-dialog", "--yes", "-c", cwd,
  ], { encoding: "utf8", timeout: 15000, env: { ...process.env, PATH: root } })
  assert.equal(result.status, 0, result.stderr)
  const calls = readFileSync(join(root, "calls"), "utf8").trim().split("\n")
  assert.equal(calls.length, 1)
  assert.match(calls[0], /tw-animate-css/)
  assert.match(calls[0], /\bmotion\b/)
  assert.equal(calls[0].split("@base-ui/react").length - 1, 1)
  assert.equal(result.stderr.split("GET /presets/velvet.json").length - 1, 1)
  assert.equal(readFileSync(join(ui, "button.tsx"), "utf8"), "export const Button = 'custom'")
  assert.ok(existsSync(join(ui, "alert-dialog.tsx")))
  assert.ok(existsSync(join(cwd, "components.json")))
})

test("client directives depend on the target project, not component order", async t => {
  const cwd = temporaryDirectory(t)
  cpSync("templates/vite-app", cwd, { recursive: true })
  cpSync("components.json", join(cwd, "components.json"))
  const config = await upstream("get-config").getConfig(cwd)
  const files = ["slider", "button", "switch"].map(name =>
    JSON.parse(readFileSync(`public/r/${name}.json`, "utf8")).files[0]
  )
  for (const rsc of [false, true]) {
    const preview = items => planConflicts(items, { ...config, rsc }, { cwd, preview: true })
    const [single] = await preview([files[0]])
    for (const batch of [files, files.toReversed()]) {
      const plan = await preview(batch)
      for (const file of plan) {
        assert.equal(file.incoming.startsWith('"use client"'), rsc, file.target)
      }
      assert.equal(plan.find(file => file.target === single.target).incoming, single.incoming)
    }
  }
})

test("first add scopes --path and --overwrite to components, keeping the preset helper", { skip: process.platform === "win32" }, t => {
  const root = temporaryDirectory(t)
  const cwd = join(root, "web")
  cpSync("templates/vite-app", cwd, { recursive: true })
  mkdirSync(join(cwd, "src/lib"), { recursive: true })
  const helper = join(cwd, "src/lib/utils.ts")
  writeFileSync(helper, "export const cn = () => 'custom'")
  for (const manager of ["npm", "pnpm", "yarn", "bun"]) {
    writeFileSync(join(root, manager), "#!/bin/sh\nexit 0\n", { mode: 0o755 })
  }
  const result = spawnSync(process.execPath, [
    "--import", "data:text/javascript," + encodeURIComponent(offlineRegistry),
    "packages/cli/index.mjs", "add", "button", "--yes", "--overwrite", "--path", "src/widgets", "-c", cwd,
  ], { encoding: "utf8", timeout: 15000, env: { ...process.env, PATH: root } })
  assert.equal(result.status, 0, result.stderr)
  assert.equal(readFileSync(helper, "utf8"), "export const cn = () => 'custom'")
  assert.ok(existsSync(join(cwd, "src/widgets/button.tsx")))
  assert.equal(existsSync(join(cwd, "src/widgets/utils.ts")), false)
})

test("add at a pnpm root selects the app and installs in its shared UI package", { skip: process.platform === "win32" }, t => {
  const cwd = temporaryDirectory(t)
  cpSync("templates/next-monorepo", cwd, { recursive: true })
  for (const manager of ["npm", "pnpm", "yarn", "bun"]) {
    writeFileSync(join(cwd, manager), "#!/bin/sh\nexit 0\n", { mode: 0o755 })
  }
  const injected = `
    import prompts from "${import.meta.resolve("prompts")}"
    Object.defineProperty(process.stdin, "isTTY", { value: true })
    prompts.inject(["apps/web"])
  `
  const registryFixture = offlineRegistry.replace('"public"', JSON.stringify(join(process.cwd(), "public")))
  const result = spawnSync(process.execPath, [
    "--import", "data:text/javascript," + encodeURIComponent(registryFixture + injected),
    join(process.cwd(), "packages/cli/index.mjs"), "add", "button",
  ], { cwd, encoding: "utf8", timeout: 15000, env: { ...process.env, PATH: cwd } })
  assert.equal(result.status, 0, result.stdout + result.stderr)
  assert.ok(existsSync(join(cwd, "packages/ui/src/components/ui/button.tsx")))
  assert.equal(existsSync(join(cwd, "components.json")), false)
  assert.doesNotMatch(result.stderr, /GET \/presets/)
})

test("workspace selection supports unconfigured npm apps, cancellation and -c", async t => {
  const cwd = temporaryDirectory(t)
  writeFileSync(join(cwd, "package.json"), JSON.stringify({ workspaces: ["apps/*", "packages/*"] }))
  const admin = join(cwd, "apps/admin")
  const web = join(cwd, "apps/web")
  for (const dir of [admin, web, join(cwd, "packages/tools")]) {
    mkdirSync(dir, { recursive: true })
    writeFileSync(join(dir, "package.json"), "{}")
  }
  writeFileSync(join(admin, "vite.config.ts"), "")
  writeFileSync(join(web, "components.json"), "{}")
  const calls = []
  const answers = [{}, { workspace: "apps/admin" }, { proceed: true }, { preset: "velvet" }, { workspace: "apps/web" }]
  const ask = t.mock.fn(async prompt => {
    if (prompt.name === "workspace") {
      assert.deepEqual(prompt.choices.map(choice => choice.value), ["apps/admin", "apps/web"])
    }
    return answers.shift()
  })
  const execute = (...args) => createProgram({
    version, interactive: true, ask, run: options => calls.push(options),
  }).parseAsync(["add", ...args], { from: "user" })
  await execute("-c", cwd)
  assert.deepEqual(calls, [])
  await execute("button", "-c", cwd)
  await execute("dialog", "-c", cwd, "--diff", "dialog.tsx")
  await execute("button", "-c", web, "--dry-run")
  assert.equal(ask.mock.callCount(), 5)
  assert.deepEqual(calls, [
    { action: "init", names: ["button"], cwd: admin, yes: true, preset: "velvet" },
    { action: "add", names: ["dialog"], cwd: web, diff: "dialog.tsx" },
    { action: "add", names: ["button"], cwd: web, dryRun: true },
  ])
  assert.throws(() => run("add", "button", "--yes", "--cwd", cwd), /-c <directory>.*apps\/admin, apps\/web/)
  assert.equal(existsSync(join(cwd, "components.json")), false)
})

for (const mode of ["diff", "view"]) {
  test(`interactive --${mode} searches files, reopens the picker and exits without printing the highlighted file`, async t => {
    const cwd = temporaryDirectory(t)
    const plan = [
      { target: join(cwd, "ui/button.tsx"), current: "old", incoming: "new", status: "Update" },
      { target: join(cwd, "ui/dialog.tsx"), current: null, incoming: "dialog source", status: "Create" },
      { target: join(cwd, "lib/utils.ts"), current: "same", incoming: "same", status: "Unchanged" },
    ]
    const lines = []
    t.mock.method(console, "log", line => lines.push(line))
    const ask = t.mock.fn(async prompt => {
      const { choices, initial, onState, suggest } = prompt
      assert.deepEqual(choices.map(choice => choice.title[0]), ["M", "+", "="])
      const matches = await suggest("DIALOG", choices)
      assert.equal(matches.length, 1)
      if (lines.length === 2) return { path: matches[0].value }
      if (initial === 1) return { path: choices[0].value }
      onState({ exited: true })
      return { path: choices[2].value }
    })
    await printPreview(plan, {}, { cwd, names: ["dialog"], [mode]: true }, { interactive: true, ask })
    assert.equal(ask.mock.callCount(), 3)
    const output = lines.join("\n")
    assert.match(output, /3 files · 2 changed · 1 unchanged/)
    assert.match(output, /dialog source[\s\S]*ui\/button.tsx/)
    assert.doesNotMatch(output, /utils.ts/)
    if (mode === "diff") assert.match(output, /-old[\s\S]*\+new/)
    else assert.doesNotMatch(output, /old/)
    assert.match(output, /No files written/)
  })

  test(`--${mode} limits piped output and supports exact and partial paths without prompting`, async t => {
    const cwd = temporaryDirectory(t)
    const plan = Array.from({ length: 7 }, (_, i) => ({
      target: join(cwd, i === 6 ? "nested" : "", `ui/file${Math.min(i, 5)}.tsx`),
      current: null, incoming: "source-" + i, status: "Create",
    }))
    const lines = []
    t.mock.method(console, "log", line => lines.push(line))
    async function show(value) {
      lines.length = 0
      await printPreview(plan, {}, { cwd, names: ["demo"], [mode]: value }, {
        interactive: value !== true, ask: () => assert.fail("unexpected picker"),
      })
      return lines.join("\n")
    }
    const overview = await show(true)
    assert.match(overview, new RegExp(`Showing 5 of 7 files. Use --${mode} <path>`))
    assert.doesNotMatch(overview, /source-[56]/)
    assert.match(await show("file5"), /source-5[\s\S]*source-6/)
    assert.doesNotMatch(await show("ui/file5.tsx"), /source-6/)
    assert.match(await show("nested\\ui"), /source-6/)
    assert.match(await show("missing"), /No file matching/)
  })
}

test("formatting comparison keeps TypeScript, JSX, comments and literal values significant", () => {
  const same = (a, b, target = "button.tsx") => sameSource(a, b, target)
  assert.ok(same('"use client"\nexport const n = { a: "hi" }', "'use client';\r\nexport const n={\r\n  a:'hi',\r\n};"))
  assert.ok(same("const f = x => x", "const f = (x) => x;", "helper.js"))
  assert.ok(same("const f = <T>(x:T)=>x", "const f = <T>(x: T) => x;", "helper.ts"))
  assert.ok(same('/**\n * text\n */\nconst n = 1', '/**\n    * text\n    */\nconst n = 1;'))
  assert.ok(same('const a=<Tip>{a}: {b}</Tip>', 'const a=<Tip>{a}:{" "}\n    {b}</Tip>'))
  assert.ok(same("const a=<div><X /></div>", "const a = (\n  <div>\n    <X />\n  </div>\n);", "a.jsx"))
  for (const [a, b] of [
    ['const x = "a  b"', 'const x = "a b"'],
    ['const x = "a;b"', 'const x = "ab"'],
    ['const x = `a  b`', 'const x = `a b`'],
    ['const x = /a b/', 'const x = /ab/'],
    ['const a=<Tip>{a}: {b}</Tip>', 'const a=<Tip>{a}:{"  "}\n    {b}</Tip>'],
    ["const a=<div>A B</div>", "const a=<div>AB</div>"],
    ["const a=<div><X /> <Y /></div>", "const a=<div><X /><Y /></div>"],
    ["function f(){return\n1}", "function f(){return 1}"],
    ["type A = string", "type A = number"],
    ["// custom\nconst a=1", "// other\nconst a=1"],
    ["const x = (a?.b).c", "const x = a?.b.c"],
    ["const x =", "const x = ;"],
  ]) assert.equal(same(a, b), false, a)
})

test("formatting alone skips review, backup and writes even with --overwrite", async t => {
  const cwd = temporaryDirectory(t)
  cpSync("templates/vite-app", cwd, { recursive: true })
  cpSync("components.json", join(cwd, "components.json"))
  const config = await upstream("get-config").getConfig(cwd)
  const dir = join(cwd, "src/components/ui")
  mkdirSync(dir, { recursive: true })
  const target = join(dir, "sample.tsx")
  const original = "export const Sample = () => (\r\n  <span title='hello'>Hello</span>\r\n);\r\n"
  writeFileSync(target, original)
  const file = { path: "src/components/ui/sample.tsx", type: "registry:ui",
    content: 'export const Sample = () => <span title="hello">Hello</span>' }
  const ask = () => assert.fail("unexpected prompt")
  for (const flags of [{}, { preview: true }, { overwrite: true }]) {
    const [entry] = await planConflicts([file], config, { cwd, ...flags }, ask, true)
    assert.equal(entry.status, "Unchanged")
    assert.equal(entry.incoming, original)
  }
  t.mock.method(globalThis, "fetch", async () => Response.json({ name: "sample", type: "registry:ui", files: [file] }))
  const before = fs.statSync(target)
  await createInstaller()({ action: "add", names: ["sample"], cwd, overwrite: true, silent: true })
  assert.equal(fs.statSync(target).ino, before.ino)
  assert.equal(readFileSync(target, "utf8"), original)
  assert.equal(existsSync(join(cwd, ".velvet")), false)
  const modified = { ...file, content: file.content.replace("Hello", "Changed") }
  assert.equal(await planConflicts([modified], config, { cwd }, async () => ({ choice: "cancel" }), true), null)
})

test("first add reports both missing CSS and aliases without requests or repairs", t => {
  const cwd = temporaryDirectory(t)
  cpSync("templates/vite-app", cwd, { recursive: true })
  writeFileSync(join(cwd, "tsconfig.json"), "{}")
  writeFileSync(join(cwd, "tsconfig.app.json"), "{}")
  writeFileSync(join(cwd, "src/index.css"), ".local {}")
  const before = readFileSync(join(cwd, "package.json"))
  const result = spawnSync(process.execPath, [
    "--import", "data:text/javascript," + encodeURIComponent(offlineRegistry),
    "packages/cli/index.mjs", "add", "dialog", "--yes", "--cwd", cwd,
  ], { encoding: "utf8" })
  assert.equal(result.status, 1)
  assert.match(result.stdout, /✓ Verifying framework.*Vite/)
  assert.match(result.stdout, /✖ Validating Tailwind CSS/)
  assert.match(result.stdout, /✖ Validating import aliases/)
  assert.match(result.stderr, /@import "tailwindcss"/)
  assert.match(result.stderr, /compilerOptions.paths/)
  assert.doesNotMatch(result.stderr, /GET /)
  assert.equal(readFileSync(join(cwd, "tsconfig.json"), "utf8"), "{}")
  assert.equal(readFileSync(join(cwd, "src/index.css"), "utf8"), ".local {}")
  assert.deepEqual(readFileSync(join(cwd, "package.json")), before)
  assert.equal(existsSync(join(cwd, "components.json")), false)
})

test("silent forced init reports a missing configured stylesheet before fetching", t => {
  const cwd = temporaryDirectory(t)
  cpSync("templates/vite-app", cwd, { recursive: true })
  cpSync("components.json", join(cwd, "components.json"))
  const result = spawnSync(process.execPath, [
    "--import", "data:text/javascript," + encodeURIComponent(offlineRegistry),
    "packages/cli/index.mjs", "init", "--force", "--silent", "-c", cwd,
  ], { encoding: "utf8" })
  assert.equal(result.status, 1)
  assert.equal(result.stdout, "")
  assert.match(result.stderr, /src\/app\/globals.css.*tailwind.css/)
  assert.doesNotMatch(result.stderr, /GET /)
  assert.deepEqual(readFileSync(join(cwd, "components.json")), readFileSync("components.json"))
})

test("init at a monorepo root points to actual workspace directories", t => {
  const cwd = temporaryDirectory(t)
  cpSync("templates/next-monorepo", cwd, { recursive: true })
  assert.throws(() => run("init", "-c", cwd), /-c.*apps\/web/)
  assert.equal(existsSync(join(cwd, "components.json")), false)
})

test("preview includes dev dependencies and matches installed global styles without writes", { skip: process.platform === "win32" }, t => {
  const root = temporaryDirectory(t)
  const cwd = join(root, "app")
  cpSync("templates/vite-app", cwd, { recursive: true })
  cpSync("components.json", join(cwd, "components.json"))
  mkdirSync(join(cwd, "src/app"))
  const stylesheet = join(cwd, "src/app/globals.css")
  const original = '@import "tailwindcss";\n.local { color: blue; }\n'
  writeFileSync(stylesheet, original)
  const item = {
    name: "sample", type: "registry:ui",
    files: [{ path: "ui/sample.tsx", type: "registry:ui", content: "export const Sample = 1" }],
    dependencies: ["sample-runtime"], devDependencies: ["sample-tool"],
    cssVars: { light: { sample: "red" }, dark: { sample: "green" } },
    css: { ".sample": { color: "var(--sample)" } },
  }
  const mock = "globalThis.fetch = async () => Response.json(" + JSON.stringify(item) + ")"
  for (const manager of ["npm", "pnpm", "yarn", "bun"]) {
    writeFileSync(join(root, manager), "#!/bin/sh\necho called > " + JSON.stringify(join(root, "called")) + "\n", { mode: 0o755 })
  }
  const add = (...args) => execFileSync(process.execPath, [
    "--import", "data:text/javascript," + encodeURIComponent(mock),
    "packages/cli/index.mjs", "add", "sample", "-c", cwd, ...args,
  ], { encoding: "utf8", env: { ...process.env, PATH: root } })
  const summary = add("--dry-run")
  assert.match(summary, /Packages: sample-runtime/)
  assert.match(summary, /Dev Dependencies: sample-tool/)
  assert.match(summary, /Update src\/app\/globals.css/)
  assert.match(summary, /CSS variables in registry: 2/)
  const diff = add("--diff", "globals.css")
  assert.match(diff, /^\+.*--sample: red/m)
  assert.match(diff, /^\+.*--sample: green/m)
  assert.match(diff, /^\+.*\.sample/m)
  const view = add("--view", "src/app/globals.css")
  assert.equal(readFileSync(stylesheet, "utf8"), original)
  assert.equal(existsSync(join(root, "called")), false)
  assert.equal(existsSync(join(cwd, "src/components/ui/sample.tsx")), false)
  add()
  assert.equal(existsSync(join(root, "called")), true)
  assert.equal(view.split("│ Update src/app/globals.css\n")[1].split("\n└")[0], readFileSync(stylesheet, "utf8"))
  assert.match(add("--diff", "globals.css"), /No changes/)
})

test("failed dependency install restores workspace manifests and binary locks and removes new locks", { skip: process.platform === "win32" }, t => {
  const root = temporaryDirectory(t)
  cpSync("templates/next-monorepo", root, { recursive: true })
  writeFileSync(join(root, "bun.lockb"), Buffer.from([255, 0, 128]))
  writeFileSync(join(root, "pnpm-lock.yaml"), "lockfileVersion: '9.0'\n")
  const originals = ["package.json", "packages/ui/package.json", "pnpm-lock.yaml", "bun.lockb", "pnpm-workspace.yaml"]
    .map(path => [path, readFileSync(join(root, path))])
  const script = `#!/bin/sh
    echo '{}' > package.json
    echo '{}' > ../../package.json
    echo partial > ../../pnpm-lock.yaml
    echo partial > ../../bun.lockb
    echo partial > ../../pnpm-workspace.yaml
    echo partial > yarn.lock
    echo partial > ../../package-lock.json
    echo failed-install >&2
    exit 1
  `
  for (const manager of ["npm", "pnpm", "yarn", "bun"]) writeFileSync(join(root, manager), script, { mode: 0o755 })
  const result = spawnSync(process.execPath, [
    "--import", "data:text/javascript," + encodeURIComponent(offlineRegistry),
    "packages/cli/index.mjs", "add", "button", "-c", join(root, "apps/web"),
  ], { encoding: "utf8", timeout: 15000, env: { ...process.env, PATH: root } })
  assert.equal(result.status, 1, result.stdout)
  assert.match(result.stderr, /failed-install/)
  for (const [path, original] of originals) assert.deepEqual(readFileSync(join(root, path)), original, path)
  for (const path of ["packages/ui/yarn.lock", "package-lock.json", "packages/ui/src/components/ui/button.tsx"]) {
    assert.equal(existsSync(join(root, path)), false, path)
  }
})

test("a partial CSS write restores package changes, overwritten source and CSS", { skip: process.platform === "win32" }, t => {
  const root = temporaryDirectory(t)
  const cwd = join(root, "web")
  cpSync("templates/vite-app", cwd, { recursive: true })
  cpSync("components.json", join(cwd, "components.json"))
  mkdirSync(join(cwd, "src/app"), { recursive: true })
  mkdirSync(join(cwd, "src/components/ui"), { recursive: true })
  writeFileSync(join(cwd, "src/app/globals.css"), '@import "tailwindcss";\n')
  writeFileSync(join(cwd, "src/components/ui/button.tsx"), "// local\r\n")
  const originals = ["package.json", "components.json", "src/app/globals.css", "src/components/ui/button.tsx"]
    .map(path => [path, readFileSync(join(cwd, path))])
  for (const manager of ["npm", "pnpm", "yarn", "bun"]) {
    writeFileSync(join(root, manager), "#!/bin/sh\necho ' ' >> package.json\necho installed > package-lock.json\n", { mode: 0o755 })
  }
  const injected = `
    import { promises } from "node:fs"
    const write = promises.writeFile
    promises.writeFile = async (path, ...args) => {
      if (!String(path).endsWith("globals.css")) return write(path, ...args)
      await write(path, "partial")
      throw new Error("CSS disk full")
    }
  `
  const result = spawnSync(process.execPath, [
    "--import", "data:text/javascript," + encodeURIComponent(offlineRegistry + injected),
    "packages/cli/index.mjs", "init", "button", "--force", "--rtl", "-c", cwd,
  ], { encoding: "utf8", timeout: 15000, env: { ...process.env, PATH: root } })
  assert.equal(result.status, 1, result.stdout)
  assert.match(result.stderr, /CSS disk full/)
  for (const [path, original] of originals) assert.deepEqual(readFileSync(join(cwd, path)), original, path)
  assert.equal(existsSync(join(cwd, "package-lock.json")), false)
  assert.equal(existsSync(join(cwd, "src/lib/utils.ts")), false)
})

test("rollback preserves later edits and recovers other files even when one cannot be restored", async t => {
  const root = temporaryDirectory(t)
  const config = join(root, "tailwind.config.ts")
  const source = join(root, "button.tsx")
  const lock = join(root, "yarn.lock")
  writeFileSync(config, "original")
  writeFileSync(source, "before")
  await assert.rejects(withRollback(root, async track => {
    await track([config, source, lock], () => {
      writeFileSync(config, "updated")
      writeFileSync(source, "generated")
      writeFileSync(lock, "new")
    })
    writeFileSync(source, "later edit")
    throw new Error("Failed to update CSS")
  }), /Failed to update CSS\nRollback incomplete.*\n.*button\.tsx/)
  assert.equal(readFileSync(config, "utf8"), "original")
  assert.equal(readFileSync(source, "utf8"), "later edit")
  assert.equal(existsSync(lock), false)
})

test("add checks required styles before package installation, including previews and shared UI", async t => {
  const root = temporaryDirectory(t)
  cpSync("templates/next-monorepo", root, { recursive: true })
  const cwd = join(root, "apps/web")
  const ui = join(root, "packages/ui")
  const css = join(ui, "src/styles/globals.css")
  fs.renameSync(css, css + ".moved")
  const item = {
    name: "sample", type: "registry:ui",
    cssVars: { light: { sample: "red" } },
    files: [{ path: "ui/sample.tsx", type: "registry:ui", content: "export const Sample = 1" }],
  }
  t.mock.method(globalThis, "fetch", async () => Response.json(item))
  const install = createInstaller()
  for (const flags of [{}, { dryRun: true }, { diff: true }, { view: true }]) {
    await assert.rejects(install({ action: "add", cwd, names: ["sample"], silent: true, ...flags }), error => {
      assert.ok(error.message.includes(css))
      assert.ok(error.message.includes(join(ui, "components.json")))
      assert.match(error.message, /tailwind\.css/)
      return true
    })
  }
  assert.equal(existsSync(css), false)
  assert.equal(existsSync(join(ui, "src/components/ui/sample.tsx")), false)
  assert.equal(existsSync(join(root, ".velvet")), false)
})

test("add validates actual aliases and custom paths without requiring unused CSS or existing directories", async t => {
  const cwd = temporaryDirectory(t)
  cpSync("templates/vite-app", cwd, { recursive: true })
  cpSync("components.json", join(cwd, "components.json"))
  const blocker = join(cwd, "src/components")
  fs.renameSync(blocker, blocker + ".moved")
  writeFileSync(blocker, "local file")
  const item = {
    name: "sample", type: "registry:ui",
    files: [{ path: "ui/sample.tsx", type: "registry:ui", content: "export const Sample = 1" }],
  }
  t.mock.method(globalThis, "fetch", async () => Response.json(item))
  const install = createInstaller()
  const options = { action: "add", cwd, names: ["sample"], silent: true }
  await assert.rejects(install(options), /Expected a directory.*aliases in components.json/)
  await assert.rejects(install({ ...options, path: "../outside" }), /outside the project.*--path/)
  await install({ ...options, path: "src/widgets" })
  assert.equal(readFileSync(blocker, "utf8"), "local file")
  assert.ok(existsSync(join(cwd, "src/widgets/sample.tsx")))
  assert.equal(existsSync(join(cwd, "src/app/globals.css")), false)
})

test("add checks manifest and Tailwind config only when needed", t => {
  const cwd = temporaryDirectory(t)
  const config = { resolvedPaths: { cwd, tailwindConfig: join(cwd, "tailwind.config.ts") } }
  const tree = { tailwind: { config: { theme: {} } } }
  assert.doesNotThrow(() => preflightAdd({}, config, "v3"))
  assert.doesNotThrow(() => preflightAdd(tree, config, "v4"))
  assert.throws(() => preflightAdd(tree, config, "v3"), /tailwind.config.ts.*components.json/)
  assert.throws(() => preflightAdd({ devDependencies: ["tool"] }, config), /package.json/)
  writeFileSync(join(cwd, "package.json"), "{}")
  writeFileSync(config.resolvedPaths.tailwindConfig, "export default {}")
  assert.doesNotThrow(() => preflightAdd({ ...tree, dependencies: ["runtime"] }, config, "v3"))
})

function reinitFixture(t, mono = false) {
  const root = temporaryDirectory(t)
  const project = join(root, "project")
  cpSync(mono ? "templates/next-monorepo" : "templates/vite-app", project, { recursive: true })
  const cwd = mono ? join(project, "apps/web") : project
  if (!mono) {
    const config = JSON.parse(readFileSync("components.json"))
    config.tailwind.css = "src/index.css"
    writeFileSync(join(cwd, "components.json"), JSON.stringify(config))
  }
  const dir = join(mono ? join(project, "packages/ui") : project, "src/components/ui")
  mkdirSync(dir, { recursive: true })
  const button = join(dir, "button.tsx")
  writeFileSync(button, "// local button")
  writeFileSync(join(dir, "local-only.tsx"), "// local only")
  for (const manager of ["npm", "pnpm", "yarn", "bun"]) {
    writeFileSync(join(root, manager), "#!/bin/sh\nexit 0\n", { mode: 0o755 })
  }
  function init(answers, ...args) {
    const injected = answers === null ? "" : `
      import prompts from "${import.meta.resolve("prompts")}"
      Object.defineProperty(process.stdin, "isTTY", { value: true })
      const answers = [${answers}]
      prompts.prompts.confirm = async question => {
        console.error("ASK", question.name, question.initial)
        const value = answers.shift()
        if (value instanceof Error) throw value
        return value ?? question.initial
      }
      prompts.prompts.select = async () => answers.shift()
    `
    const result = spawnSync(process.execPath, [
      "--import", "data:text/javascript," + encodeURIComponent(offlineRegistry + injected),
      "packages/cli/index.mjs", "init", "-c", cwd, ...args,
    ], { encoding: "utf8", timeout: 15000, env: { ...process.env, PATH: root, CI: "" } })
    assert.equal(result.status, 0, result.stderr + result.stdout)
    return result
  }
  return { init, project, button, cwd }
}

test("interactive reinit defaults to keeping components and cancellation stops setup", { skip: process.platform === "win32" }, t => {
  const { init, button, cwd } = reinitFixture(t)
  const before = readFileSync(join(cwd, "components.json"))
  const cancelled = init('true, new Error("cancel")')
  assert.doesNotMatch(cancelled.stderr, /GET /)
  assert.deepEqual(readFileSync(join(cwd, "components.json")), before)
  const result = init("true")
  assert.match(result.stderr, /ASK proceed false\nASK reinstall false/)
  assert.doesNotMatch(result.stderr, /GET \/r\//)
  assert.match(result.stdout, /Velvet UI is ready/)
  assert.equal(readFileSync(button, "utf8"), "// local button")
})

test("interactive reinit lists matching shared UI components and supports backup and replace", { skip: process.platform === "win32" }, t => {
  const { init, project, button } = reinitFixture(t, true)
  const result = init('true, true, "backup"')
  assert.match(result.stdout, /selected for reinstallation:\n  button\n/)
  assert.equal(result.stderr.match(/GET \/r\/button.json/g)?.length, 1)
  assert.doesNotMatch(result.stderr, /local-only/)
  const [batch] = backupBatches(project)
  assert.equal(readFileSync(join(batch, "packages/ui/src/components/ui/button.tsx"), "utf8"), "// local button")
  assert.notEqual(readFileSync(button, "utf8"), "// local button")
})

test("explicit reinit flags and scripts skip the reinstall prompt", { skip: process.platform === "win32" }, t => {
  const { init, button } = reinitFixture(t)
  const keep = init("true", "--force", "--no-reinstall")
  assert.doesNotMatch(keep.stderr, /ASK|GET \/r\//)
  const script = init(null, "--force")
  assert.doesNotMatch(script.stderr, /GET \/r\//)
  const reinstall = init('"skip"', "--force", "--reinstall")
  assert.doesNotMatch(reinstall.stderr, /ASK/)
  assert.match(reinstall.stderr, /GET \/r\/button.json/)
  assert.equal(readFileSync(button, "utf8"), "// local button")
})

test("offline component names match the library and ship with the CLI", () => {
  const catalog = JSON.parse(readFileSync("src/components/ui/registry.json"))
  const names = catalog.items.filter(item => item.type === "registry:ui").map(item => item.name).sort()
  assert.deepEqual(JSON.parse(readFileSync("packages/cli/ui-names.json")), names)
  assert.ok(JSON.parse(readFileSync("packages/cli/package.json")).files.includes("ui-names.json"))
})

test("offline info detects all five frameworks and distinguishes installed versions from declarations", async t => {
  const { projectInfo } = await import("./project.mjs")
  const fetch = t.mock.method(globalThis, "fetch", () => assert.fail("unexpected registry request"))
  for (const [app, name, pkg] of [
    ["next", "next-app", "next"], ["vite", "vite", "vite"], ["astro", "astro", "astro"],
    ["start", "tanstack-start", "@tanstack/react-start"], ["react-router", "react-router", "react-router"],
  ]) {
    const cwd = temporaryDirectory(t)
    cpSync("templates/" + app + "-app", cwd, { recursive: true })
    const manifest = JSON.parse(readFileSync(join(cwd, "package.json")))
    const info = await projectInfo(cwd, version)
    assert.equal(info.frameworkName, name)
    assert.equal(info.frameworkVersion, manifest.dependencies?.[pkg] ?? manifest.devDependencies?.[pkg])
    assert.equal(info.frameworkVersionSource, "declared")
    assert.ok(info.warnings.some(message => message.includes("No components.json")))
    const installed = join(cwd, "node_modules", pkg)
    mkdirSync(installed, { recursive: true })
    writeFileSync(join(installed, "package.json"), JSON.stringify({ name: pkg, version: "1.2.3" }))
    const result = await projectInfo(cwd, version)
    assert.equal(result.frameworkVersion, "1.2.3")
    assert.equal(result.frameworkVersionSource, "installed")
  }
  assert.equal(fetch.mock.callCount(), 0)
})

test("info reports resolved shared paths and deduplicates local UI names in text and JSON", t => {
  const root = temporaryDirectory(t)
  cpSync("templates/next-monorepo", root, { recursive: true })
  const cwd = join(root, "apps/web")
  const ui = join(root, "packages/ui/src/components/ui")
  mkdirSync(ui, { recursive: true })
  for (const name of ["button.tsx", "velvet-button.tsx", "velvet-dialog.jsx", "my-custom.tsx", "slider.test.tsx", "alert.css"]) {
    writeFileSync(join(ui, name), "// local")
  }
  const info = JSON.parse(run("info", "-c", cwd, "--json"))
  assert.equal(info.project, "web")
  assert.equal(info.aliases.ui, "@workspace/ui/components/ui")
  assert.equal(info.resolvedPaths.ui, ui)
  assert.equal(info.resolvedPaths.tailwindCss, join(root, "packages/ui/src/styles/globals.css"))
  assert.deepEqual(info.components, ["button", "dialog"])
  assert.deepEqual(info.warnings, [])
  const text = run("info", "-c", cwd)
  assert.match(text, /Framework: Next.js/)
  assert.ok(text.includes(ui))
  assert.match(text, /Installed UI components \(2\):\n  button, dialog/)
})

test("info preserves diagnostics for invalid JSON, missing CSS and unresolved aliases", t => {
  const cwd = temporaryDirectory(t)
  cpSync("templates/vite-app", cwd, { recursive: true })
  const path = join(cwd, "components.json")
  writeFileSync(path, "{")
  const broken = JSON.parse(run("info", "-c", cwd, "--json"))
  assert.match(broken.warnings.join("\n"), /Cannot read .*components.json/)
  assert.ok(broken.packages.react)
  const config = JSON.parse(readFileSync("components.json"))
  config.aliases.ui = "@unknown/ui"
  writeFileSync(path, JSON.stringify(config))
  const info = JSON.parse(run("info", "-c", cwd, "--json"))
  assert.equal(info.aliases.ui, "@unknown/ui")
  assert.match(info.warnings.join("\n"), /CSS file not found/)
  assert.match(info.warnings.join("\n"), /Could not inspect component paths/)
  assert.deepEqual(info.components, [])
  writeFileSync(join(cwd, "package.json"), "{")
  assert.match(JSON.parse(run("info", "-c", cwd, "--json")).warnings.join("\n"), /Cannot read .*package.json/)
})

test("Velvet v1 codes round trip all options and reject malformed input", async () => {
  const { presets, fields, encode, decode, presetKey, shuffle } = await import("./design.mjs")
  for (const [key, p] of Object.entries(presets)) {
    assert.deepEqual(decode(encode(p)), p)
    assert.equal(presetKey(p), key)
  }
  for (const [key, choices] of Object.entries(fields))
    for (const value of choices) {
      if (key === "theme" && value === "custom") continue
      const p = { ...presets.velvet, [key]: value }
      assert.deepEqual(decode(encode(p)), p)
    }
  for (const theme of ["#1122ff", "#ffffff", "oklch(0.6245 0.243 271.03)"]) {
    const p = { ...presets.iris, theme }
    assert.deepEqual(decode(encode(p)), p)
    assert.deepEqual(shuffle(p, Object.keys(fields)), p)
  }
  for (const invalid of ["", "invalid!", "000000", "__proto__", "a".repeat(22)])
    assert.throws(() => decode(invalid))
  assert.throws(() => encode({ ...presets.velvet, theme: "oklch(1.5 0.2 360)" }))
})

test(
  "preset switching preserves local edits and restores the previous design",
  { skip: process.platform === "win32" },
  (t) => {
    const root = temporaryDirectory(t)
    const cwd = join(root, "app")
    cpSync("templates/vite-app", cwd, { recursive: true })
    for (const manager of ["npm", "pnpm", "yarn", "bun"])
      writeFileSync(join(root, manager), "#!/bin/sh\nexit 0\n", { mode: 0o755 })
    const cli = (...args) =>
      execFileSync(
        process.execPath,
        [
          "--import",
          "data:text/javascript," + encodeURIComponent(offlineRegistry),
          "packages/cli/index.mjs",
          ...args,
          "-c",
          cwd,
        ],
        { encoding: "utf8", env: { ...process.env, PATH: root }, stdio: "pipe" },
      )
    cli("add", "accordion", "--preset", "slate")
    const path = join(cwd, "src/components/ui/accordion.tsx")
    const css = join(cwd, "src/index.css")
    const state = join(cwd, ".velvet/config.json")
    assert.equal(JSON.parse(readFileSync(state)).preset, "slate")
    assert.match(readFileSync(path, "utf8"), /@tabler\/icons-react/)
    cli("add", "dialog")
    assert.match(readFileSync(join(cwd, "src/components/ui/dialog.tsx"), "utf8"), /@tabler\/icons-react/)
    const edited = readFileSync(path, "utf8") + "\n// my customization\n"
    writeFileSync(path, edited)
    const custom = readFileSync(css, "utf8").replace(/--primary: [^;]+;/, "--primary: hotpink;")
    assert.match(custom, /hotpink/)
    writeFileSync(css, custom)
    cli("init", "--preset", "bloom", "--force", "--yes")
    assert.match(readFileSync(css, "utf8"), /hotpink/)
    assert.match(readFileSync(css, "utf8"), /DM Sans Variable/)
    assert.match(readFileSync(css, "utf8"), /--radius: 1rem/)
    assert.match(readFileSync(path, "utf8"), /@phosphor-icons\/react/)
    assert.match(readFileSync(path, "utf8"), /my customization/)
    cli("restore", "--all", "--yes")
    assert.equal(readFileSync(css, "utf8"), custom)
    assert.equal(readFileSync(path, "utf8"), edited)
    assert.equal(JSON.parse(readFileSync(state)).preset, "slate")
  },
)

test("custom prompt and Create use identical codes including OKLCH and independent fonts", async () => {
  const { choosePreset } = await import("./choose.mjs")
  const { decode, fields } = await import("./design.mjs")
  const values = ["stone", "custom", "manrope", "lora", "fira-code", "hugeicons", "16"]
  const answers = [{ preset: "custom" }, ...values.map((choice) => ({ choice }))]
  answers.splice(3, 0, { theme: "oklch(60% 0.21 312)" })
  const code = await choosePreset({}, { interactive: true, ask: async () => answers.shift() })
  assert.deepEqual(decode(code), {
    ...Object.fromEntries(Object.keys(fields).map((key, i) => [key, values[i]])),
    theme: "oklch(0.6 0.21 312)",
  })
  assert.equal(await choosePreset({ yes: true }, { interactive: true }), "velvet")
  assert.equal(await choosePreset({}, { interactive: true, ask: async () => ({}) }), undefined)
})

test("preset CSS merge preserves changes by default, supports individual decisions and cancellation", async () => {
  const { mergeVariables } = await import("./switch.mjs")
  const css = ":root { --a: local; --b: old; --c: mine; }"
  const baseline = { light: { a: "old", b: "old" } }
  const target = () => ({ light: { a: "new", b: "new", c: "new", d: "new" } })
  const keep = target()
  assert.equal(await mergeVariables(css, baseline, keep), true)
  assert.deepEqual(keep.light, { b: "new", d: "new" })
  const review = target()
  const answers = [{ action: "review" }, { replace: true }, { replace: false }]
  await mergeVariables(css, baseline, review, async () => answers.shift())
  assert.deepEqual(review.light, { a: "new", b: "new", d: "new" })
  assert.equal(await mergeVariables(css, baseline, target(), async () => ({ action: "cancel" })), false)
})

test("icon mapping preserves bindings and falls back on unknown icons", async () => {
  const { convertIcons } = await import("./icons.mjs")
  const diagnostics = []
  const source =
    'import { CheckIcon as Done, CustomIcon } from "lucide-react"\nexport const Example=()=> <Done />'
  const output = convertIcons(source, "tabler", true, (message) => diagnostics.push(message))
  assert.match(output, /IconCheck as Done/)
  assert.match(output, /CustomIcon } from "lucide-react"/)
  assert.match(output, /<Done \/>/)
  assert.equal(diagnostics.length, 1)
  const huge = convertIcons(
    'import { CheckIcon } from "lucide-react"\nconst x = <CheckIcon />',
    "hugeicons",
  )
  assert.match(huge, /Tick02Icon/)
  const restored = convertIcons(huge, "lucide")
  assert.doesNotMatch(restored, /HugeIcon|hugeicons/)
  assert.match(restored, /import { CheckIcon } from "lucide-react"/)
})

test("dependency cleanup offers only unused owned packages and defaults to keeping them", async (t) => {
  const { offerCleanup } = await import("./switch.mjs")
  const cwd = temporaryDirectory(t)
  const managed = ["lucide-react", "@tabler/icons-react"]
  writeFileSync(
    join(cwd, "package.json"),
    JSON.stringify({
      dependencies: { "lucide-react": "1", "@tabler/icons-react": "1", "user-dependency": "1" },
    }),
  )
  writeFileSync(join(cwd, "app.tsx"), 'import { X } from "lucide-react"')
  let question
  await offerCleanup(
    {
      switching: true,
      cwd,
      root: cwd,
      stored: { managed },
      state: { managed },
      ask: async (q) => {
        question = q
        return { remove: false }
      },
    },
    { dependencies: [] },
    () => assert.fail("unexpected update"),
  )
  assert.equal(question.initial, false)
  assert.match(question.message, /@tabler/)
  assert.doesNotMatch(question.message, /lucide|user-dependency/)
})

test(
  "the browser v1 command installs a custom font and theme in the shared UI package",
  { skip: process.platform === "win32" },
  (t) => {
    const root = temporaryDirectory(t)
    for (const manager of ["npm", "pnpm", "yarn", "bun"])
      writeFileSync(join(root, manager), "#!/bin/sh\necho 10.0.0\n", { mode: 0o755 })
    const result = spawnSync(
      process.execPath,
      [
        "--import",
        "data:text/javascript," + encodeURIComponent(offlineRegistry),
        "packages/cli/index.mjs",
        "init",
        "accordion",
        "--preset",
        "GP8ABJkpnhbw",
        "--template",
        "astro",
        "--name",
        "demo",
        "--monorepo",
        "-c",
        root,
      ],
      { encoding: "utf8", env: { ...process.env, PATH: root, npm_config_user_agent: "npm/10" } },
    )
    assert.equal(result.status, 0, result.stderr)
    const ui = join(root, "demo/packages/ui")
    const state = JSON.parse(readFileSync(join(ui, ".velvet/config.json")))
    assert.equal(state.iconLibrary, "phosphor")
    assert.equal(state.heading, "lora")
    assert.equal(state.mono, "fira-code")
    const css = readFileSync(join(ui, "src/styles/globals.css"), "utf8")
    assert.match(css, /--primary: oklch\(0.68 0.14 233\)/)
    assert.match(css, /--font-heading: "Lora Variable"/)
    assert.match(css, /--radius: 1rem/)
    assert.match(
      readFileSync(join(ui, "src/components/ui/accordion.tsx"), "utf8"),
      /@phosphor-icons\/react/,
    )
  },
)
