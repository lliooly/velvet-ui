import assert from "node:assert/strict"
import { execFileSync, spawnSync } from "node:child_process"
import fs, { existsSync, cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { syncBuiltinESMExports } from "node:module"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { test } from "node:test"
import { fileURLToPath } from "node:url"
import { gzipSync } from "node:zlib"
import { templateIds, withTemplate } from "./templates.mjs"
import { encodeTemplate, templateFiles } from "../../scripts/templates.mjs"
import { backupIds, saveBackups } from "./backups.mjs"
import { planConflicts, rewriteFile } from "./conflicts.mjs"
import { presetUrl } from "./preset.mjs"
import { engineOutput } from "./terminal.mjs"
import { createProgram } from "./commands.mjs"
import { componentUrls, registry, missingMessage, deduplicateRegistryFetch } from "./registry.mjs"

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
    ["init", `${registry}/button.json`, "--base", "base", "--no-monorepo", "--rtl", "--preset", presetUrl],
    ["add", `${registry}/button.json`, "--cwd", ".", "--path", "ui files", "--dry-run"],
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
      if (args[0] === "init") {
        cpSync("templates/vite-app", app, { recursive: true })
        for (const file of ["package.json", "components.json"]) writeFileSync(join(app, file), "{}")
      }
    },
  }).parseAsync(["add", "button", "dialog", "-c", cwd, "--path", "widgets", "--silent"], { from: "user" })
  assert.deepEqual(calls, [
    ["init", "--template", "vite", "--name", "demo", "--no-monorepo", "--cwd", cwd,
      "--base", "base", "--preset", presetUrl, "--yes", "--silent"],
    ["add", ...componentUrls(["button", "slider", "switch"]), "--cwd", app, "--overwrite", "--silent"],
    ["add", ...componentUrls(["button", "dialog"]), "--cwd", app, "--path", "widgets", "--silent"],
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
      run: (args, id) => {
        calls.push(args)
        if (args[0] !== "init") return
        assert.equal(id, template + "-app")
        cpSync(`templates/${template}-app`, app, { recursive: true })
        for (const file of ["package.json", "components.json"]) writeFileSync(join(app, file), "{}")
      },
    }).parseAsync([template === "next" ? "init" : "create", "button", "dialog", "-c", cwd,
      "--template", template, "--name", template], { from: "user" })
    assert.ok(calls[0].includes("--no-monorepo"))
    assert.deepEqual(calls[1], ["add", ...componentUrls(["button", "slider", "switch", "dialog"]), "--cwd", app, "--overwrite"])
    const page = readFileSync(join(app, entry), "utf8")
    assert.match(page, /VelvetExample/)
    if (template === "astro") assert.match(page, /layouts[\s\S]*client:load/)
    if (template === "start") assert.match(page, /createFileRoute/)
    const source = readFileSync(join(app, entry.split("/")[0], "velvet-example.tsx"), "utf8")
    for (const item of ["Button", "Slider", "Switch"]) assert.ok(source.includes("<" + item))
  }
})

test("only explicit --monorepo scaffolds a workspace and targets apps/web", async t => {
  for (const action of ["create", "init", "add"]) {
    const cwd = temporaryDirectory(t)
    const app = join(cwd, "demo/apps/web")
    const calls = []
    const answers = [{ template: "next" }, { name: "demo" }]
    const flags = action === "add" ? [] : ["--template", "next", "--name", "demo"]
    await createProgram({
      version, interactive: action === "add", ask: async () => answers.shift(),
      run: (args, id) => {
        calls.push(args)
        if (args[0] !== "init") return
        assert.equal(id, "next-monorepo")
        cpSync("templates/next-monorepo", join(cwd, "demo"), { recursive: true })
      },
    }).parseAsync([action, "dialog", "-c", cwd, "--monorepo", ...flags], { from: "user" })
    assert.ok(calls[0].includes("--monorepo"))
    assert.ok(!calls[0].includes("--no-monorepo"))
    assert.deepEqual(calls[1], ["add", ...componentUrls(["button", "slider", "switch", "dialog"]), "--cwd", app, "--overwrite"])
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

test("first add confirms once, initializes the selected app and preserves add flags", async t => {
  const cwd = unconfiguredApp(t)
  const calls = []
  const ask = t.mock.fn(async () => ({ proceed: true }))
  await createProgram({
    version, interactive: true, ask,
    run: args => {
      calls.push(args)
      if (args[0] === "init") writeFileSync(join(cwd, "components.json"), "{}")
    },
  }).parseAsync(["add", "button", "dialog", "-c", cwd, "--path", "widgets"], { from: "user" })
  assert.equal(ask.mock.callCount(), 1)
  assert.equal(ask.mock.calls[0].arguments[0].initial, true)
  assert.deepEqual(calls, [
    ["init", "--base", "base", "--preset", presetUrl, "--yes", "--cwd", cwd],
    ["add", ...componentUrls(["button", "dialog"]), "--cwd", cwd, "--path", "widgets"],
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

test("first add --yes stops after failed or incomplete initialization", async t => {
  const cwd = unconfiguredApp(t)
  const calls = []
  const execute = result => createProgram({
    version, interactive: false,
    ask: () => assert.fail("unexpected prompt"),
    run: args => { calls.push(args[0]); return result },
  }).parseAsync(["add", "button", "--yes", "-c", cwd], { from: "user" })
  await execute(false)
  await assert.rejects(execute(true), /did not create/)
  assert.deepEqual(calls, ["init", "init"])
})

test("interactive launcher opens the picker and respects cancellation", async t => {
  const { execute, calls } = fixture(t, [{ action: "add" }, { selected: ["button", "dialog"] }, {}])
  await execute()
  await execute("add")
  assert.deepEqual(calls, [["add", ...componentUrls(["button", "dialog"])]])
})

test("add --all expands only Velvet URLs", async t => {
  const { execute, calls } = fixture(t)
  await execute("add", "--all", "--dry-run")
  const { items } = JSON.parse(readFileSync("public/r/registry.json"))
  assert.deepEqual(calls[0].slice(1, -1).sort(), componentUrls(items.map(i => i.name)).sort())
  assert.equal(calls[0].at(-1), "--dry-run")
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

test("installer requests suggestions only for a missing top-level item", async t => {
  fixture(t)
  const names = []
  const render = engineOutput(["add", ...componentUrls(["trace"])], name => names.push(name))
  render("Something went wrong. Please check the error below for more details.")
  render(`The item at ${registry}/motion.json was not found.`)
  render(`The item at ${registry}/trace.json was not found.`)
  assert.deepEqual(names, ["trace"])
  assert.match(await missingMessage(names[0]), /stack-trace/)
  assert.match(await missingMessage("button"), /listed but its source is unavailable/)
})

test("add requires an explicit overwrite flag to force replacement", async t => {
  const { execute, calls } = fixture(t)
  await execute("add", "button", "--diff", "button.tsx")
  await execute("add", "button", "--diff")
  await execute("add", "button", "--dry-run")
  await execute("add", "button", "--yes")
  await execute("add", "button", "--overwrite")
  const base = ["add", `${registry}/button.json`]
  assert.deepEqual(calls, [
    [...base, "--diff", "button.tsx"],
    [...base, "--diff"],
    [...base, "--dry-run"],
    [...base, "--yes"],
    [...base, "--overwrite"],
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

test("preview labels use short names and code payloads stay unchanged", () => {
  const urls = componentUrls(["button", "dialog"])
  const render = engineOutput(["add", ...urls, "--diff"])
  const source = '│ │ + const command = "npx shadcn@latest init"\n│ │ - shadcn add button\n'
  const header = `\x1b[1m┌\x1b[22m shadcn add ${urls.join(", ")} (dry run)\n`
  const preview = render(header + source + "└ Run without --dry-run to apply.\n")
  assert.match(preview, /velvet-cli add button dialog.*·  diff/)
  assert.match(render("│ Run with --diff to view changes."), /velvet-cli add button dialog --diff/)
  assert.ok(preview.includes(source))
  assert.doesNotMatch(preview, /https:|without --dry-run/)
  assert.equal(render("\x1b[?25lOverwrite button.tsx? (y/N)"), "\x1b[?25lOverwrite button.tsx? (y/N)")
  assert.equal(render("│ + shadcn\n"), "│ + shadcn\n")
  assert.equal(render("Request to https://ui.shadcn.com/init failed"), "Request to https://ui.shadcn.com/init failed")
})

test("progress, initialization, silent output and retry guidance", () => {
  const render = engineOutput(["init"])
  assert.match(render("- Checking registry.\n"), /Velvet registry/)
  assert.match(render("✔ Created 2 files:\n"), /◆ Created 2 files/)
  assert.match(render("Project initialization completed.\nYou may now add components.\n"), /Velvet UI is ready.*\n.*velvet-cli add/)
  assert.match(render("Run 'npx shadcn@latest init' first."), /npx velvet-cli@latest init/)
  assert.match(render("You can also try a previous version to see if that works:\n"), /velvet-cli init --help/)
  assert.equal(render("pnpm dlx shadcn@4.23.0 init\n"), "")
  const silent = engineOutput(["init", "--silent"])
  assert.equal(silent("Project initialization completed.\nYou may now add components.\n"), "")
  assert.equal(silent("\x1b[?25h"), "\x1b[?25h")
  assert.equal(silent("Permission denied\n"), "Permission denied\n")
})

test("installer subprocess preserves failures and removes upstream retry commands", () => {
  const result = spawnSync(process.execPath, [
    "--import", new URL("./engine.mjs", import.meta.url).href,
    fileURLToPath(import.meta.resolve("shadcn")),
    "add", "button", "--dry-run", "--cwd", "packages/cli/no-such-project",
  ], { encoding: "utf8" })
  assert.equal(result.status, 1)
  const output = result.stdout + result.stderr
  assert.match(output, /Velvet CLI.*add failed/)
  assert.match(output, /no-such-project/)
  assert.doesNotMatch(output, /shadcn@|try a previous version/)
})

test("Velvet is the only preset and matches the site configuration", async t => {
  const { execute, calls } = fixture(t)
  await execute("init", "--preset", "velvet")
  assert.deepEqual(calls, [["init", "--base", "base", "--preset", presetUrl]])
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

test("one engine shares concurrent and sequential reads without consuming the original body", async () => {
  const [url] = componentUrls(["button"])
  let count = 0
  const fetchItem = async () => Response.json({ count: ++count })
  const request = deduplicateRegistryFetch(fetchItem)
  const [first, second] = await Promise.all([request(url), request(url)])
  assert.deepEqual(await first.json(), { count: 1 })
  assert.deepEqual(await second.json(), { count: 1 })
  assert.deepEqual(await (await request(url)).json(), { count: 1 })
  assert.deepEqual(await (await deduplicateRegistryFetch(fetchItem)(url)).json(), { count: 2 })
})

test("only identical public Velvet item GETs share responses", async () => {
  const [url] = componentUrls(["button"])
  let count = 0
  const request = deduplicateRegistryFetch(async () => Response.json(++count))
  for (const [input, options] of [
    [url, { headers: { authorization: "Bearer test" } }],
    [url, { method: "POST" }],
    [url, { signal: new AbortController().signal }],
    [url, { cache: "no-store" }],
    [url + "?preview=1"],
    ["https://example.org/r/button.json"],
    [new Request(url)],
  ]) {
    assert.notEqual(await (await request(input, options)).json(), await (await request(input, options)).json())
  }
  await request(url, { headers: { accept: "application/json" } })
  await request(url, { headers: { accept: "text/plain" } })
  assert.equal(count, 16)
})

test("network errors and temporary failures can retry, 404s are reused within the engine", async () => {
  const [url] = componentUrls(["buton"])
  let calls = 0
  const request = deduplicateRegistryFetch(async () => {
    calls++
    if (calls === 1) throw new Error("offline")
    return new Response(null, { status: calls === 2 ? 503 : 404 })
  })
  await assert.rejects(request(url), /offline/)
  assert.equal((await request(url)).status, 503)
  assert.equal((await request(url)).status, 404)
  assert.equal((await request(url)).status, 404)
  assert.equal(calls, 3)
})

const offlineRegistry = `
    import { readFileSync } from "node:fs"
    globalThis.fetch = async input => {
      const url = new URL(input)
      if (url.origin !== "${new URL(registry).origin}") throw new Error("Unexpected URL " + url)
      console.error("GET " + url.pathname)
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
    "--import", new URL("./engine.mjs", import.meta.url).href,
    fileURLToPath(import.meta.resolve("shadcn")), "init", "--cwd", cwd,
    "--base", "base", "--preset", presetUrl, "--yes", "--template", "vite",
  ], { encoding: "utf8", timeout: 15000, env: { ...process.env, PATH: root } })
  const output = result.stdout + result.stderr
  assert.equal(result.status, 0, output)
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

test("the installed shadcn engine reads each Velvet JSON once per preview", () => {
  // Run the actual engine offline. Count requests below the adapter, using
  // the committed registry as the server response, including shared deps.
  const result = spawnSync(process.execPath, [
    "--import", "data:text/javascript," + encodeURIComponent(offlineRegistry),
    "--import", new URL("./engine.mjs", import.meta.url).href,
    fileURLToPath(import.meta.resolve("shadcn")),
    "add", ...componentUrls(["stack-trace", "code-block"]), "--dry-run",
  ], { encoding: "utf8", timeout: 15000 })
  const output = result.stdout + result.stderr
  assert.equal(result.status, 0, output)
  assert.equal(output.split("GET /presets/velvet.json").length - 1, 1)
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
  const [button, dialog] = componentUrls(["button", "alert-dialog"])
  const args = ["add", dialog, button, "--cwd", cwd]
  const read = async url => Response.json(JSON.parse(readFileSync("public" + new URL(url).pathname, "utf8")))
  const plan = await planConflicts(args, read, async prompt => {
    assert.deepEqual(prompt.choices.map(x => x.title), ["Keep both", "View diff", "Backup & replace", "Replace", "Skip", "Cancel"])
    return { choice: "copy" }
  }, true)
  const copied = (await (await plan.request(button)).json()).files[0]
  assert.match(copied.path, /velvet-button.tsx$/)
  assert.match(copied.content, /Button as VelvetButton,/)
  assert.match((await (await plan.request(dialog)).json()).files[0].content, /from "@\/components\/ui\/velvet-button"/)
  assert.equal(plan.replace, false)
  assert.equal(await planConflicts(args, read, async () => ({}), true), null)
  assert.equal((await planConflicts(args, read, async () => ({ choice: "replace" }), true)).replace, true)
  writeFileSync(sibling, copied.content + "\n// local edits")
  for (const flag of ["--diff", "--overwrite", "--view", "--dry-run"]) {
    const next = await planConflicts([...args, flag], read, () => assert.fail("unexpected prompt"), true)
    assert.equal((await (await next.request(button)).json()).files[0].path, copied.path)
  }
  assert.equal(await planConflicts(args, read, async prompt => {
    assert.match(prompt.message, /velvet-button\.tsx/)
    assert.equal(prompt.choices[prompt.initial].title, "View diff")
    return { choice: "cancel" }
  }, true), null)
  assert.equal(readFileSync(original, "utf8"), "export const Button = 1")
  writeFileSync(sibling, "unrelated")
  await assert.rejects(planConflicts(args, read, async prompt => {
    assert.doesNotMatch(prompt.message, /velvet-button/)
    assert.deepEqual(prompt.choices.map(x => x.title), ["View diff", "Backup & replace", "Replace", "Skip", "Cancel"])
    writeFileSync(original, "new changes")
    return { choice: "replace" }
  }, true), /changed during review/)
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
  const urls = componentUrls(["button", "slider"])
  const args = ["add", ...urls, "--cwd", cwd]
  const read = async url => Response.json(JSON.parse(readFileSync("public" + new URL(url).pathname, "utf8")))
  const review = (...choices) => planConflicts(args, read, async () => ({ choice: choices.shift() }), true)
  const output = []
  t.mock.method(console, "log", line => output.push(line))
  assert.equal(await review("backup", "cancel"), null)
  assert.equal(existsSync(join(cwd, ".velvet")), false)
  const plan = await review("diff", "backup", "skip")
  assert.match(output[0], /-export const Button = 'custom'/)
  assert.ok(output[1].includes(join(".velvet", "backups")))
  const [first] = backupBatches(cwd)
  const buttonBackup = join(first, "src/components/ui/button.tsx")
  assert.equal(plan.replace, true)
  assert.equal((await (await plan.request(urls[1])).json()).files.length, 0)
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
    "--import", new URL("./engine.mjs", import.meta.url).href,
    fileURLToPath(import.meta.resolve("shadcn")), "add", ...componentUrls(["alert-dialog"]), "--cwd", cwd,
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
