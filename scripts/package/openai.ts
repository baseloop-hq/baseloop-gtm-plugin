import { promises as fs } from "node:fs"
import os from "node:os"
import path from "node:path"

const OUTBOUND = "baseloop-gtm-outbound-outreach"
const LIST_ROW = '| Outbound: a campaign to a list of accounts or people (or a bare "find people", "build me a lead list" or "who should I reach out to") | `baseloop-gtm-outbound-outreach` |'
const LIST_ROW_RESTRICTED = '| Outbound: a campaign to a list of accounts or people | outbound campaign planning (not included in this package). A bare "find people", "build me a lead list" or "who should I reach out to", with no campaign or message asked, is a list: `baseloop-gtm-plan` |'
const SCOPE = "This OpenAI-directory package supports data preparation, enrichment, scoring, CRM workflows and review. Outbound campaign planning, campaign enrolment and message drafting are not included. If requested, explain this limit and offer to prepare a reviewed data table instead. Do not load an outbound skill or use another skill to perform the excluded work."

export async function stageOpenAiPackage(source: string, readme: string): Promise<string> {
  const stageParent = await fs.mkdtemp(path.join(os.tmpdir(), "baseloop-gtm-openai-"))
  const staged = path.join(stageParent, path.basename(source))
  try {
    await fs.cp(source, staged, { recursive: true })
    await fs.rm(path.join(staged, "skills", OUTBOUND), { recursive: true })
    for (const relative of await fs.readdir(path.join(staged, "skills"), { recursive: true })) {
      if (!relative.endsWith(".md")) continue
      const file = path.join(staged, "skills", relative)
      if (path.basename(file) === "messages.md") {
        await fs.rm(file)
        continue
      }
      let text = await fs.readFile(file, "utf8")
      if (relative === path.join("baseloop-gtm", "SKILL.md")) {
        // A list with no campaign or message asked stays in scope: it goes to the plan skill.
        if (!text.includes(LIST_ROW)) throw new Error("Start skill routing row for list requests not found")
        text = text.replace(LIST_ROW, LIST_ROW_RESTRICTED)
      }
      text = text.replaceAll(`\`${OUTBOUND}\``, "outbound campaign planning (not included in this package)")
      text = text.replace(/\[[^\]]*\]\([^)]*messages\.md\)/g, "message drafting (not included in this package)")
      text = text.replaceAll("`messages.md`", "message drafting (not included in this package)")
      if (relative === path.join("baseloop-gtm", "SKILL.md")) {
        text = text.replace(/^description:.*$/m, 'description: "Start here for Baseloop data preparation, enrichment, scoring, CRM workflows, review and diagnosis."')
      }
      if (path.basename(file) === "SKILL.md") {
        const frontmatterEnd = text.indexOf("\n---\n", 4) + 5
        if (frontmatterEnd < 5) throw new Error(`Missing skill frontmatter: ${relative}`)
        text = text.slice(0, frontmatterEnd) + `\n## Package scope\n\n${SCOPE}\n` + text.slice(frontmatterEnd)
      }
      await fs.writeFile(file, text)
    }
    const manifestPath = path.join(staged, ".codex-plugin", "plugin.json")
    const manifest = JSON.parse(await fs.readFile(manifestPath, "utf8"))
    manifest.description = "Prepare lead lists, enrich data, score and route records, and review CRM workflows with 8 skills. Outbound campaigns and message drafting are not included."
    manifest.keywords = manifest.keywords.filter((keyword: string) => !["outbound", "linkedin-outreach"].includes(keyword))
    manifest.interface.longDescription = `${manifest.description}\n\nConnect your Baseloop account through OAuth. The agent acts in workspaces you can access, reads current action schemas and prices, and asks before a full paid run or CRM write. ${SCOPE}`
    manifest.extensions["com.openai"].publication.release_notes = manifest.description
    await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2) + "\n")
    const disclosure = readme.slice(readme.indexOf("## Business contact data:"), readme.indexOf("## More"))
    await fs.writeFile(path.join(staged, "README.md"), `# Baseloop GTM\n\n${SCOPE}\n\nSign in to Baseloop when prompted and start with the baseloop-gtm skill.\n\n${disclosure}`)
    return stageParent
  } catch (error) {
    await fs.rm(stageParent, { recursive: true, force: true })
    throw error
  }
}
