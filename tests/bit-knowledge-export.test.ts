import { describe, expect, test } from "bun:test"
import { readFile } from "node:fs/promises"
import path from "node:path"

const sources = path.resolve(import.meta.dir, "../docs/reference-sources")

describe("Bit knowledge export", () => {
  test("exports a closed library of canonical references without host interaction instructions", async () => {
    const manifest = JSON.parse(await readFile(path.join(sources, "bit-export.json"), "utf8"))
    expect(manifest.version).toBe(1)
    expect(manifest.files.length).toBeGreaterThan(0)
    expect(new Set(manifest.files).size).toBe(manifest.files.length)
    for (const name of manifest.files as string[]) {
      expect(name).toMatch(/^[a-z][a-z0-9-]*\.md$/)
      const body = await readFile(path.join(sources, name), "utf8")
      expect(body, name).not.toMatch(/AskUserQuestion|ToolSearch|suggest_next_actions|present_plan|request_user_input|\/skills\/|baseloop-gtm-(?:plan|build|diagnose|review)/)
      expect(body, name).not.toMatch(/no saved company profile|One row, then ten|1 row, 10 rows, then|first_one` → `first_ten|carries no connection/)
      for (const match of body.matchAll(/`([a-z][a-z0-9-]*\.md)`/g)) {
        expect(manifest.files, `${name} references missing ${match[1]}`).toContain(match[1])
      }
    }
  })

  test("portable workflow coverage includes all nine written Bit routes", async () => {
    const manifest = JSON.parse(await readFile(path.join(sources, "bit-export.json"), "utf8"))
    for (const route of ["crm-enrichment", "crm-cleanup", "prospecting", "tam-sourcing", "signals", "abm", "inbound-enrichment", "crm-reactivation", "outbound"]) {
      const name = `${["prospecting", "outbound", "inbound-enrichment"].includes(route) ? "use-case" : "recipe"}-${route}.md`
      expect(manifest.files).toContain(name)
      const body = await readFile(path.join(sources, name), "utf8")
      expect(body.length).toBeGreaterThan(1000)
    }
    expect(manifest.files).not.toContain("recipe-rep-assist.md")
    expect(manifest.files).not.toContain("recipe-account-research.md")
  })
})
