/**
 * Seed the Chinese development roles independently of UI language when
 * the directory has no Markdown files. Existing rosters, including older
 * defaults and files awaiting repair, are user-owned. Removing the last
 * file makes the directory eligible again on the next mount.
 *
 * @module seed-defaults
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseAgentMarkdown } from "./agents-dir.js";
/** Resolve the single bundled roster relative to the compiled module. */
export function bundledAgentsTemplatesDir() {
    return resolve(dirname(fileURLToPath(import.meta.url)), '..', 'templates', 'agents', 'zh');
}
/**
 * Copy every parseable bundled template into `targetDir` (under the
 * template's frontmatter `name`, keeping the file byte-for-byte). One-time:
 * when `targetDir` already holds agents nothing is written. Broken
 * templates are reported and skipped rather than seeded. Synchronous and
 * cheap (a handful of small files) so `apply` can run it before the
 * `use_agent` tool builds its roster.
 */
export function seedBundledAgents(targetDir, sourceDir = bundledAgentsTemplatesDir()) {
    mkdirSync(targetDir, { recursive: true });
    if (readdirSync(targetDir).some(file => file.toLowerCase().endsWith('.md')))
        return { seeded: 0, errors: [] };
    if (!existsSync(sourceDir))
        return { seeded: 0, errors: [] };
    let seeded = 0;
    const errors = [];
    for (const entry of readdirSync(sourceDir, { withFileTypes: true })) {
        if (!entry.isFile() || !entry.name.endsWith('.md'))
            continue;
        const sourcePath = join(sourceDir, entry.name);
        const source = readFileSync(sourcePath);
        const parsed = parseAgentMarkdown(source.toString('utf8'), sourcePath);
        if (!parsed.ok) {
            errors.push({ file: entry.name, error: parsed.error });
            continue;
        }
        writeFileSync(join(targetDir, `${parsed.agent.meta.name}.md`), source, { flag: 'wx' });
        seeded++;
    }
    return { seeded, errors };
}
//# sourceMappingURL=seed-defaults.js.map