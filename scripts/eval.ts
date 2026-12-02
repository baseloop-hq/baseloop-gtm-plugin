import { promises as fs } from "node:fs"
import os from "node:os"
import path from "node:path"

// The eval cases live in their own repository. Point BASELOOP_GTM_EVALS_DIR at a checkout of it,
// or clone it to ~/.baseloop-gtm/evals, which every worktree of this repo then shares.
const root = path.resolve(import.meta.dir, "..")
const evalsDir = process.env.BASELOOP_GTM_EVALS_DIR ?? path.join(os.homedir(), ".baseloop-gtm", "evals")
const cases = path.join(evalsDir, "baseloop-gtm")

if (!(await fs.stat(cases).catch(() => null))?.isDirectory()) {
  console.error(`No eval cases at ${cases}. Clone the evals repository there, or set BASELOOP_GTM_EVALS_DIR.`)
  process.exit(1)
}

const stage = await fs.mkdtemp(path.join(os.tmpdir(), "baseloop-plugin-eval-"))
const plugin = path.join(stage, "baseloop-gtm")
try {
  await fs.cp(path.join(root, "plugins", "baseloop-gtm"), plugin, { recursive: true })
  await fs.cp(cases, path.join(plugin, "evals"), { recursive: true })
  const child = Bun.spawn([
    "claude", "plugin", "eval", plugin,
    "--no-publish", "--mocks", "record",
    "--output-dir", path.join(evalsDir, "results", new Date().toISOString().replaceAll(":", "-")),
    ...process.argv.slice(2),
  ], { cwd: root, stdin: "inherit", stdout: "inherit", stderr: "inherit" })
  process.exitCode = await child.exited
} finally {
  await fs.rm(stage, { recursive: true, force: true })
}
