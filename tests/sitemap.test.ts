import test from "node:test"
import assert from "node:assert/strict"
import { readdirSync } from "node:fs"
import { join, relative, sep } from "node:path"
import { fileURLToPath } from "node:url"
import { CASE_STUDY_PRIORITY, SITEMAP_PAGES } from "../lib/sitemapPages.ts"
import { WEBSITE_CONTACT, WEBSITE_HOME, WEBSITE_RAPPER, WEBSITE_WORKS } from "../routes/WebsiteRoute.ts"

const root = join(fileURLToPath(new URL(".", import.meta.url)), "..")
const websiteRoot = join(root, "app", "(root)", "(website)")

// Every page.tsx under the public (website) group, as the URL path it serves.
// Route groups — the "(name)" segments — are not part of the URL.
function publicPagePaths(): { path: string; dynamic: boolean }[] {
    const found: { path: string; dynamic: boolean }[] = []

    const walk = (dir: string) => {
        for (const entry of readdirSync(dir, { withFileTypes: true })) {
            const full = join(dir, entry.name)
            if (entry.isDirectory()) {
                walk(full)
            } else if (entry.name === "page.tsx") {
                const segments = relative(websiteRoot, dir)
                    .split(sep)
                    .filter((segment) => segment && !segment.startsWith("("))
                found.push({
                    path: "/" + segments.join("/"),
                    // "[slug]" and friends are generated from content, not fixed pages.
                    dynamic: segments.some((segment) => segment.startsWith("[")),
                })
            }
        }
    }

    walk(websiteRoot)
    return found
}

test("every fixed public page is in the sitemap", () => {
    const listed = new Set(SITEMAP_PAGES.map((page) => page.path))
    const onDisk = publicPagePaths().filter((page) => !page.dynamic)

    // Guards the walk itself: if the glob or the group-stripping breaks, this
    // test must fail loudly rather than pass against an empty set.
    assert.ok(onDisk.length >= 4, `only found ${onDisk.length} public pages — the directory walk is wrong`)

    for (const page of onDisk) {
        assert.ok(
            listed.has(page.path),
            `${page.path} is a live public page with no sitemap entry. Add it to lib/sitemapPages.ts.`
        )
    }
})

test("the sitemap lists nothing that is not a page", () => {
    const onDisk = new Set(publicPagePaths().map((page) => page.path))
    for (const page of SITEMAP_PAGES) {
        assert.ok(onDisk.has(page.path), `${page.path} is in the sitemap but has no page.tsx`)
    }
})

test("the home page outranks everything, and the placeholder ranks last", () => {
    const priority = (path: string) => SITEMAP_PAGES.find((page) => page.path === path)?.priority
    const home = priority(WEBSITE_HOME)
    assert.equal(home, 1)
    // /rapper shared the home page's priority 1 while being the shared
    // placeholder awaiting its own design.
    for (const path of [WEBSITE_WORKS, WEBSITE_CONTACT, WEBSITE_RAPPER]) {
        const value = priority(path)
        assert.ok(value !== undefined && value < home, `${path} should rank below the home page`)
    }
    assert.ok(priority(WEBSITE_RAPPER)! < priority(WEBSITE_CONTACT)!)
    // A case study should be worth more than the placeholder page and less
    // than the index that lists it.
    assert.ok(CASE_STUDY_PRIORITY < priority(WEBSITE_WORKS)!)
    assert.ok(CASE_STUDY_PRIORITY > priority(WEBSITE_RAPPER)!)
})

test("priorities are valid and paths are unique", () => {
    const seen = new Set<string>()
    for (const page of SITEMAP_PAGES) {
        assert.ok(page.priority > 0 && page.priority <= 1, `${page.path} has an out-of-range priority`)
        assert.ok(page.path.startsWith("/"), `${page.path} is not an absolute path`)
        assert.ok(!seen.has(page.path), `${page.path} is listed twice`)
        seen.add(page.path)
    }
    assert.ok(CASE_STUDY_PRIORITY > 0 && CASE_STUDY_PRIORITY <= 1)
})
