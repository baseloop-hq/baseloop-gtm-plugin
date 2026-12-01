import { promises as fs } from "node:fs"
import os from "node:os"
import path from "node:path"

const root = path.resolve(import.meta.dir, "..")
const stage = await fs.mkdtemp(path.join(os.tmpdir(), "baseloop-plugin-eval-"))
const plugin = path.join(stage, "baseloop-gtm")
try {
  await fs.cp(path.join(root, "plugins", "baseloop-gtm"), plugin, { recursive: true })
  await fs.cp(path.join(root, "evals", "baseloop-gtm"), path.join(plugin, "evals"), { recursive: true })
  const child = Bun.spawn([
    "claude", "plugin", "eval", plugin,
    "--no-publish", "--mocks", "record",
    "--output-dir", path.join(root, "evals", "results", new Date().toISOString().replaceAll(":", "-")),
    ...process.argv.slice(2),
  ], { cwd: root, stdin: "inherit", stdout: "inherit", stderr: "inherit" })
  process.exitCode = await child.exited
} finally {
  await fs.rm(stage, { recursive: true, force: true })
}
