# Agent guide — rafaelroman.com

Personal brand site for **Rafael Roman** (CTO & Co-founder, Upgrid). Astro 6 static site deployed to GitHub Pages at `https://rafaelroman.com` (repo default branch: **`master`**, not `main`).

## Read first

| Doc | Purpose |
|-----|---------|
| [PRODUCT.md](./PRODUCT.md) | Audience, voice, anti-references, product goals |
| [DESIGN.md](./DESIGN.md) | “Basel Monolith” design system — colors, type, components, do's/don'ts |
| [.impeccable/design.json](./.impeccable/design.json) | Machine-readable design tokens (keep in sync when changing visuals) |

**SEO goal:** Personal brand first (`Rafael Roman`, CTO Upgrid). Articles and talks support topical authority (fintech, distributed systems, energy). No traffic baseline yet — site relaunched June 2026.

## Stack & commands

```bash
pnpm install
pnpm dev              # http://localhost:4321
pnpm build            # astro check + static build → dist/
pnpm lint
pnpm preview
```

- **Package manager:** pnpm (`pnpm-lock.yaml`)
- **Site URL:** `astro.config.mjs` → `site: "https://rafaelroman.com"`
- **Content:** Astro Content Collections via `src/content.config.ts` + glob loaders
- **UI:** Tailwind + `@tailwindcss/typography`; article MDX uses React islands (`@astrojs/react`)

## Repository map

```
src/
  components/
    Head.astro          # Meta, OG, theme JS, ToC spy, scroll reveals
    JsonLd.astro        # JSON-LD script tags
    ArticleEntry.astro  WorkEntry.astro  TalkEntry.astro
    articles/*.tsx      # Rich MDX components (see below)
  content/
    articles/*.mdx      # Blog posts (draft flag excludes from prod)
    speaking/*.md       # Talk metadata → /speaking/[slug]/
    work/*.md           # Career entries → /work/[slug]/
    topics/*.md         # Curated topic hubs → /topics/[slug]/
    journey/*.md        # Journey steps → /journey/ (scroll path page)
  layouts/
    PageLayout.astro    # Standard pages; pass full SEO title (no auto suffix)
    ArticleLayout.astro # Articles: ToC, author bio, related, BlogPosting schema
    TalkLayout.astro    # Talk detail pages + Event schema
    WorkLayout.astro    # Work detail pages
    TopicLayout.astro   # Topic hub pages + CollectionPage schema
  lib/seo.ts            # Schema helpers (Person, WebSite, Article, Event, CollectionPage, Breadcrumb)
  lib/related.ts        # resolveArticleLinks, resolveTalkLinks, resolveWorkLinks, excerpt()
  components/RelatedLinks.astro  # Cross-link footer blocks on detail pages
  pages/
    index.astro         # Homepage + Person/WebSite JSON-LD
    articles/[...slug].astro
    speaking/[...slug].astro
    work/[...slug].astro
    topics/[...slug].astro
    topics/index.astro
    journey/index.astro # Scroll-driven career/life path
    rss.xml.ts          # RSS feed (published articles only in prod)
    robots.txt.ts
  consts.ts             # SITE metadata, HOME/WORK/SPEAKING/ARTICLES/TOPICS/JOURNEY SEO titles
  styles/global.css     # Semantic tokens, motion, article-reveal system
  styles/journey.css    # All .journey-* rules (imported from Head.astro — see note there)
public/og-default.png   # Default social preview image (1200×630)
```

## Content conventions

### Articles (`src/content/articles/*.mdx`)

Frontmatter schema:

```yaml
title: "..."
description: "..."   # Used in meta, RSS, listings (~150 chars)
date: "YYYY-MM-DD"
draft: false         # true = dev-only, excluded from build/sitemap/RSS in prod
tags: ["topic"]
related: []          # Optional slugs; falls back to 2 most recent
```

Import components at top of MDX:

```tsx
import { Callout } from "../../components/articles/Callout";
import { PullQuote } from "../../components/articles/PullQuote";
// … etc.
```

**Published articles (prod):** `code-freeze-purpose`, `rebuilding-fraud-prevention-at-n26`.

### Speaking (`src/content/speaking/*.md`)

Each talk has a detail page at `/speaking/<slug>/` (slug = filename without `.md`).

```yaml
event: "KotlinConf"
title: "Optional talk title"          # H1 when set; event becomes subtitle
date: "05/23/2024"
location: "Copenhagen, Denmark"
link: "https://..."                   # External recording — verify 200 before ship
description: "..."                    # Meta description override (~150 chars)
relatedArticles: [article-slug]
relatedTalks: [other-talk-slug]
relatedWork: [work-slug]
```

Body markdown = unique page content (required for SEO — not frontmatter-only).

Verify external links before shipping. Sessionize profile (`https://sessionize.com/rafaelroman`) is the canonical speaker hub. KotlinConf 2024: `https://2024.kotlinconf.com/talks/551172/` (Sessionize slug 404'd).

**Journey:** Every talk on `/speaking/` must have a matching step in `src/content/journey/` (`kind: talk`, `href: "/speaking/<slug>/"`, event-city `lat`/`lng`/`place`, chronological `order`). See § Journey below and `.cursor/rules/journey-sync.mdc`.

### Work (`src/content/work/*.md`)

Each entry has a detail page at `/work/<slug>/` (slug = filename, e.g. `n26`).

```yaml
company: "N26"
role: "Principal Engineer"
dateStart: "11/01/2019"
dateEnd: "01/01/2024"                 # or "Present"
relatedArticles: [article-slug]
relatedTalks: [talk-slug]
```

Body markdown = career narrative on the detail page. List views link company name → detail page.

**Journey:** Every work stint on `/work/` that belongs on the career path must have a matching step in `src/content/journey/` (`kind: career`, `href: "/work/<slug>/"`, `lat`/`lng`/`place` = where you worked from, chronological `order`). See § Journey below and `.cursor/rules/journey-sync.mdc`.

### Journey (`src/content/journey/*.md`)

Scroll-driven timeline + sticky map at `/journey/`. Steps are **manual** — adding a talk or work entry does not create them automatically.

```yaml
order: 12                         # unique; chronological across all steps
chapter: spain                    # brazil | spain | switzerland
kind: talk                        # study | career | project | talk
dateLabel: "2023"
title: "Kafka Summit London"
summary: "..."                    # timeline card (~150 chars)
href: "/speaking/kafka-summit-london-2023/"   # link to detail page when applicable
lat: 51.5074                      # map pin
lng: -0.1278
place: "London"                   # pin label (city or "Basel · Zurich")
labelDx: -8                       # optional label nudge
labelBelow: true                  # optional
```

**Sync rules**

| Source | Journey `kind` | Location on map |
|--------|----------------|-----------------|
| `speaking/*.md` | `talk` | **Event city** (where the conference/meetup was) |
| `work/*.md` | `career` | **Where you worked from** (office/base), not company HQ by default |
| Side projects | `project` | Relevant city or market |

- **Talks:** 1:1 with `/speaking/` — count must match; each needs `href` + geo fields.
- **Work:** each stint on the path needs a step; split chapters (e.g. GFT Brazil vs GFT Spain) = separate files.
- **Order:** renumber when inserting mid-timeline; `dateLabel` from talk year or work dates.
- **Chapter heroes** (`Spain`, `Switzerland`, …): `CHAPTER_META` in `src/pages/journey/index.astro`, not in journey frontmatter.

Map behaviour: zoomed-out full route at step 0; zooms to active pin on scroll. Implementation: `JourneyWorldMap.tsx`, `journey-map.ts`, `journey-scroll-spy.ts`.

Validate `/journey/` in browser after any speaking, work, or journey edit.

### Topics (`src/content/topics/*.md`)

Curated hub pages at `/topics/<slug>/` — **not** auto-generated tag spam.

```yaml
title: "Fraud Prevention"
description: "..."                    # Meta + hero subtitle
relatedArticles: [slug]
relatedTalks: [slug]
relatedWork: [slug]
```

Body must include an **original intro paragraph** (100+ words) explaining why this cluster exists. Link only content with genuine overlap. Current hubs: `fraud-prevention`, `stream-processing`, `engineering-leadership`, `fintech-infrastructure`, `energy-tech`.

**Do not** create `/articles/tag/[tag]/` until 3+ articles share a tag.

## Article components

### Build a visual for the article's core idea

Every article should have at least one visual that explains its central argument, not just decorates it. The library below is a starting point, not a limit. Before reaching for a generic component, ask: *what is the one mechanism, boundary, trade-off or shape this article is about, and what picture would make it click?*

- **Design a new component when the existing ones don't show the actual mechanism.** A `FlowDiagram` of five labelled boxes is not an explanation of a trust boundary; a sequence diagram with client/server lanes and switchable scenarios is (see `TrustBoundary`). Don't bend prose to fit a component that's already there.
- **Pick the form from the idea:** sequence/swimlane diagrams for who-does-what across a boundary, Venn/overlap for shared vs separate responsibility, 2-axis maps for trade-offs, state machines for lifecycles, before/after toggles for counterfactuals, scenario tabs for "same system, different inputs".
- **Prefer interaction that teaches:** tabs or toggles that change one variable, step-by-step playback, replay. Avoid motion that's only decorative.
- **Put the content in MDX props**, keep the component generic enough that a later article could reuse it, then add it to the table below.
- **When reviewing a draft**, flag places where a visual would carry the argument better than a paragraph, and propose a new component rather than only checking the existing ones.

### Existing components

Reuse when they genuinely fit. All live in `src/components/articles/`:

| Component | Use for |
|-----------|---------|
| `Callout` | note / warning / tip / info asides |
| `PullQuote` | Standout quotes |
| `Timeline` | Dated sequences (latency, history) |
| `Compare` | Before/after columns |
| `MetricRow` | Key numbers in a row |
| `SignalList` | Bulleted list with lime marks |
| `FlowDiagram` | Step pipeline |
| `ScoreThreshold` | Threshold / score bars |
| `Checklist` | Action lists |
| `LessonStack` | Stacked takeaways |
| `AmbiguityMap` | Scroll-driven sticky 2-axis chart + draggable level rail (island: `client:visible`) |
| `OwnershipLadder` | Level × stage matrix of given/shared/owned cells with right-to-left fill |
| `SignalConvergence` | Scattered signals converging into one named problem, with replay (island: `client:visible`) |
| `TrustBoundary` | Client/server sequence diagram across a trust boundary, scenario tabs, step playback, outcome row (island: `client:visible`) |
| `FailureChain` | Incident replayed as numbered steps; toggling controls breaks the chain at the first step they'd stop, scenario tabs, outcome row (island: `client:visible`) |
| `BlastRadius` | Nested boxes showing how far one credential reaches; toggling controls shrinks the radius and updates the worst case (island: `client:visible`) |
| `ReviewLoad` | Bars of review hours needed per day (PRs/day × lines ÷ review speed) against a capacity line set by sliders (island: `client:visible`) |
| `GateStack` | A PR passing down a stack of merge gates; scenario tabs show which layer blocks or hands off to a human (island: `client:visible`) |
| `AbstractionLadder` | The same small program shown at each level of abstraction; rungs below the selected one are marked hidden, with what each level hides and when you have to go down (island: `client:visible`) |
| `SkillShift` | Level tabs; paired before/now bars per skill with direction arrows and a note, sorted by growth (island: `client:visible`) |
| `DocAnatomy` | Tabs per document type; a sample file whose sections can be selected, each with what a reader did with it before and does with it now (island: `client:visible`) |
| `DocRouter` | Pick a change from a list; the document it needs lights up in a row of document types, with the reason (island: `client:visible`) |
| `LayerRings` | Toggle between architecture models drawn as nested rings; select a ring to see its files, rule and what a coding agent experiences there (island: `client:visible`) |
| `AgentTrace` | Pick a task and a codebase shape, then step through what a coding agent searches, reads, writes, reuses or duplicates, with running counts and a verdict (island: `client:visible`) |
| `RatchetChart` | Single-series SVG line over time with dashed labelled markers, hover/focus tooltip and a screen-reader table (island: `client:visible`) |

Interactive islands must SSR a complete end state (works without JS), honour `prefers-reduced-motion`, and set `suppressHydrationWarning` on an `.article-reveal` root (Head.astro adds `.show` before hydration).

New article components: React + Tailwind, use semantic classes (`.text-prose`, `.text-heading`, `.text-meta`, `.text-accent`, `.border-subtle`). Add `article-reveal` for scroll animation; see motion pitfalls below. Must work at 375px wide with no horizontal scroll and pass WCAG AA in both themes. Check `.text-accent` in light mode; use `text-lime-700 dark:text-lime-400` for small text if it's too pale. Validate in the browser (light + dark, mobile + desktop) before reporting done.

## Design rules (short)

Full spec: **DESIGN.md**. Non-negotiables:

- **Semantic tokens** — prefer `.text-heading`, `.text-prose`, `.text-meta`, `.text-accent`, `.border-subtle`, `.bg-surface-muted` over raw `text-zinc-*` / `text-lime-*`.
- **Signal mark** — one `.signal-mark` per page hero only.
- **Flat surfaces** — no box shadows; 1px borders for separation.
- **Touch & a11y** — `.touch-target`, `.focus-ring`, 44px min targets, WCAG AA in both themes.
- **Voice** — direct, no portfolio clichés, no VC-bro hype (see PRODUCT.md).

Page titles in `consts.ts` are **full SEO strings** (e.g. homepage title already includes name — `PageLayout` does not append `| Rafael Roman`).

## SEO & programmatic pages

**Strategy:** Personal brand first; detail pages and topic hubs compound topical authority without thin-content pSEO. Quality over quantity — every programmatic page needs unique body copy and 2+ internal links.

### URL architecture (subfolders)

```
/                           Person + WebSite
/articles/<slug>/           BlogPosting
/speaking/<slug>/           Event
/work/<slug>/                Breadcrumb (company profile)
/topics/                    Hub index
/topics/<slug>/              CollectionPage + ItemList
```

~24 indexable pages today. Sitemap auto-generated via `@astrojs/sitemap`.

### Title patterns

| Page | Pattern |
|------|---------|
| Homepage | Full string in `HOME.TITLE` (no suffix added) |
| Section hubs | Full string in `WORK` / `SPEAKING` / `ARTICLES` / `TOPICS` |
| Article | `{title} · Rafael Roman` |
| Talk | `{title or event} · {event} · Rafael Roman` |
| Work | `{role} at {company} · Rafael Roman` |
| Topic | `{title} · Topics · Rafael Roman` |

### Meta & social (`Head.astro`)

- Default OG image: `/og-default.png` on every page
- RSS alternate: `/rss.xml`
- Articles: `og:type=article`, `article:author`, `article:tag`
- JSON-LD via `jsonLd` prop → `JsonLd.astro`

### Schema by page type (`src/lib/seo.ts`)

| Helper | Used on |
|--------|---------|
| `personSchema` + `webSiteSchema` | Homepage |
| `articleSchema` + `breadcrumbSchema` | Articles |
| `eventSchema` + `breadcrumbSchema` | Talks |
| `breadcrumbSchema` | Work |
| `collectionPageSchema` + `breadcrumbSchema` | Topics |

### Internal linking (`src/lib/related.ts`)

Detail pages resolve `relatedArticles`, `relatedTalks`, `relatedWork` frontmatter slugs → `RelatedLinks.astro` footer blocks. When adding content:

1. Set related slugs on the new entry
2. Add reverse links on related entries (bidirectional where sensible)
3. Update topic hub slug arrays if the content fits a cluster

Entry components (`TalkEntry`, `WorkEntry`, `ArticleEntry`) link list items to detail pages.

### pSEO don'ts

- No city/location doorway pages ("speaker in Basel")
- No tag archives with fewer than 3 articles
- No frontmatter-only pages (empty markdown body)
- No keyword-stuffed titles; match PRODUCT.md voice
- Verify external talk URLs return 200

### Draft exclusion

Prod build filters `draft: true` articles from routes, sitemap, RSS, and homepage. Dev shows drafts.

**Post-deploy:** Submit `https://rafaelroman.com/sitemap-index.xml` in Google Search Console after meaningful releases.

## Motion system

| Class | Scope |
|-------|--------|
| `.animate-hero` | Page hero blocks only — fade/slide on load |
| `.article-reveal` | Article components — scroll-triggered via IntersectionObserver in `Head.astro` |
| `.article-stagger` | Stagger children (`.article-stagger-item`) |

**Pitfall:** If both `article-reveal` and `article-stagger` are on the **same** element, CSS requires `html.reveal-ready .article-reveal.show.article-stagger > .article-stagger-item` (fixed for `SignalList` empty-square bug). Prefer nesting: parent `article-reveal`, child `article-stagger`.

Content must be **visible without JS** (`prefers-reduced-motion` disables reveals). Never gate article body on animation.

## Validation (required)

**Always validate UI changes in the browser** before reporting done (`pnpm dev` → navigate affected URLs). Check light and dark theme when touching colors or layout.

Minimum checks after visual or SEO changes:

1. Homepage `/`
2. One article (e.g. `/articles/code-freeze-purpose/`)
3. One talk detail (e.g. `/speaking/kotlinconf-2024/`)
4. One topic hub (e.g. `/topics/fraud-prevention/`)
5. `/journey/` when speaking, work, or journey content changed (overview at top; map follows scroll)
6. `/speaking/` or `/work/` if list entries changed

Run `pnpm build && pnpm lint` before ship.

## Deploy & CI

- Branch: **`master`** → GitHub Pages at `rafaelroman.com`
- Workflow: `.github/workflows/deploy.yml` (uses `npm ci` + `npm run build`)
- Local dev uses **pnpm**; CI uses npm — keep `package-lock.json` in sync when changing deps
- After push: confirm [Actions](https://github.com/Panthro/panthro.github.io/actions) green, spot-check live URLs

## Ship workflow

1. `pnpm build && pnpm lint`
2. Browser-spot-check key pages (see Validation above)
3. Commit to `master` → wait for Deploy workflow
4. Verify live URLs + sitemap count

Do **not** commit `.impeccable/critique/` snapshots (local design review cache).

## Known backlog / next iterations

- [ ] Google Search Console verification + sitemap submit
- [ ] Analytics (none yet)
- [ ] Tag archive pages when article count grows (3+ per tag)
- [ ] Per-article OG images (optional)
- [ ] Dependabot npm vulnerabilities (11 on repo)

## Impeccable design skills

This site was refined with the Impeccable skill chain: `/critique` → `/audit` → `/colorize` → `/adapt` → `/bolder` → `/polish` → `/document` → `/animate`. Use those skills for future visual passes; critique snapshots land in `.impeccable/critique/` (gitignored).
