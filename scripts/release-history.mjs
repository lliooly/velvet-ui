import { execFileSync } from "node:child_process"

export function previousRelease(cwd, tag) {
  function git(...args) {
    try {
      return execFileSync("git", args, {
        cwd,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      }).trim()
    } catch {
      return ""
    }
  }

  const target = git("rev-parse", "--verify", `refs/tags/${tag}^{commit}`)
  const history = git("log", "--topo-order", "--format=%H %T", target ? `${target}^` : "HEAD")
  const tags = git("tag", "--list", "v*.*.*", "--sort=-version:refname")
    .split("\n")
    .filter((name) => name !== tag && /^v\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(name))

  const byCommit = new Map()
  const byTree = new Map()
  for (const name of tags) {
    const [commit, tree] = git("show", "-s", "--format=%H %T", `refs/tags/${name}^{commit}`).split(" ")
    if (!commit || !tree) continue
    if (!byCommit.has(commit)) byCommit.set(commit, name)
    if (!byTree.has(tree)) byTree.set(tree, name)
  }

  // A released tag can live outside main after a history rewrite. Match its
  // exact source tree to recover the comparison boundary on the new history.
  for (const record of history.split("\n")) {
    const [commit, tree] = record.split(" ")
    const direct = byCommit.get(commit)
    if (direct) return { tag: direct, base: direct }
    const equivalent = byTree.get(tree)
    if (equivalent) return { tag: equivalent, base: commit }
  }

  return null
}
