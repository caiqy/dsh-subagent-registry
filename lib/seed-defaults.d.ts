/**
 * Seed the Chinese development roles independently of UI language when
 * the directory has no Markdown files. Existing rosters, including older
 * defaults and files awaiting repair, are user-owned. Removing the last
 * file makes the directory eligible again on the next mount.
 *
 * @module seed-defaults
 */
/** Resolve the single bundled roster relative to the compiled module. */
export declare function bundledAgentsTemplatesDir(): string;
/**
 * Copy every parseable bundled template into `targetDir` (under the
 * template's frontmatter `name`, keeping the file byte-for-byte). One-time:
 * when `targetDir` already holds agents nothing is written. Broken
 * templates are reported and skipped rather than seeded. Synchronous and
 * cheap (a handful of small files) so `apply` can run it before the
 * `use_agent` tool builds its roster.
 */
export declare function seedBundledAgents(targetDir: string, sourceDir?: string): {
    seeded: number;
    errors: Array<{
        file: string;
        error: string;
    }>;
};
