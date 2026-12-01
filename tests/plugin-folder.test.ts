import { describe, expect, test } from "bun:test"
import { promises as fs } from "node:fs"
import path from "node:path"

const PLUGIN_ROOT = path.join(import.meta.dir, "..", "plugins", "baseloop-gtm")

// The Claude plugin directory refuses a plugin from an organization that is not Verified when it
// ships agent instruction files (v0.12.0 was refused for plugins/baseloop-gtm/AGENTS.md). Contributor
// notes for the plugin live in docs/plugin-development.md.
const REFUSED = /^(claude|claude\.local|agents)\.md$/i

describe("Claude plugin folder", () => {
  test("keeps behavioral cases and fixtures outside the installed plugin", async () => {
    await expect(fs.access(path.join(PLUGIN_ROOT, "evals"))).rejects.toThrow()
    await fs.access(path.join(PLUGIN_ROOT, "../../evals/baseloop-gtm/b1-linkedin-native/prompt.md"))
  })

  test("ships no CLAUDE.md, AGENTS.md or .claude/rules", async () => {
    const entries = await fs.readdir(PLUGIN_ROOT, { recursive: true })
    const refused = entries.filter(
      (entry) => REFUSED.test(path.basename(entry)) || entry.split(path.sep).join("/").includes(".claude/rules"),
    )
    expect(refused).toEqual([])
  })
})
