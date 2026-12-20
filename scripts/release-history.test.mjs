import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { test } from "node:test"
import { previousRelease } from "./release-history.mjs"

function repository(t) {
  const cwd = mkdtempSync(path.join(tmpdir(), "velvet-release-history-"))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))

  const git = (...args) =>
    execFileSync("git", args, { cwd, encoding: "utf8", stdio: "pipe" }).trim()

  git("init", "--quiet")
  git("config", "user.name", "Velvet Test")
  git("config", "user.email", "velvet@example.invalid")
  git("config", "commit.gpgsign", "false")
  git("config", "tag.gpgSign", "false")

  function commit(content, message) {
    writeFileSync(path.join(cwd, "content.txt"), content)
    git("add", "content.txt")
    git("commit", "--quiet", "-m", message)
    return git("rev-parse", "HEAD")
  }

  return { cwd, git, commit }
}

test("uses the previous release tag in ordinary history", (t) => {
  const { cwd, git, commit } = repository(t)
  commit("one", "version 1.0.0")
  git("tag", "-a", "v1.0.0", "-m", "release 1.0.0")
  commit("two", "version 1.1.0")
  git("tag", "v1.1.0")
  commit("three", "version 1.2.0")
  git("tag", "v1.2.0")
  git("tag", "unrelated")

  assert.deepEqual(previousRelease(cwd, "v1.1.0"), { tag: "v1.0.0", base: "v1.0.0" })
  assert.deepEqual(previousRelease(cwd, "v1.2.0"), { tag: "v1.1.0", base: "v1.1.0" })
  assert.deepEqual(previousRelease(cwd, "v1.3.0"), { tag: "v1.2.0", base: "v1.2.0" })
  assert.equal(previousRelease(cwd, "v1.0.0"), null)
})

test("recovers the matching release tree after a history rewrite", (t) => {
  const { cwd, git, commit } = repository(t)
  const base = commit("initial", "version 0.2.0")
  git("tag", "v0.2.0")

  const original = commit("release", "original combined release")
  git("tag", "-a", "v1.0.0", "-m", "release 1.0.0")
  git("reset", "--hard", base)
  commit("part one", "first split change")
  const rebuilt = commit("release", "second split change")
  commit("next", "version 1.0.1")

  assert.notEqual(original, rebuilt)
  assert.equal(git("rev-parse", `${original}^{tree}`), git("rev-parse", `${rebuilt}^{tree}`))
  assert.equal(git("describe", "--tags", "--abbrev=0"), "v0.2.0")
  assert.deepEqual(previousRelease(cwd, "v1.0.1"), { tag: "v1.0.0", base: rebuilt })

  git("tag", "v1.0.1")
  assert.deepEqual(previousRelease(cwd, "v1.0.1"), { tag: "v1.0.0", base: rebuilt })
  assert.deepEqual(previousRelease(cwd, "v1.0.0"), { tag: "v0.2.0", base: "v0.2.0" })
  assert.deepEqual(previousRelease(cwd, "v1.0.2"), { tag: "v1.0.1", base: "v1.0.1" })
})
