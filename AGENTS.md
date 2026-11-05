# Repository guidance

This is the unified academic-homepage/blog source. Keep English and Chinese layouts shared and maintain factual profile/publication information under `_data/`, not duplicated in page HTML. Posts are paired by `translation_key`; do not silently claim a translation exists when it does not.

Preserve existing publication statuses and author order unless the user supplies updates. Do not invent acceptance decisions, co-first ordering, or internship results. Preserve original article dates. Keep local image paths stable and use the `relative_url` filter.

Run the Jekyll build and `tests/check_site.rb` after changes. For layout or interaction changes, also run `npm run test:browser` against a local server and inspect screenshots. Do not overwrite remote history or publish without an explicit request. Do not add AI attribution commit trailers; preserve the user's Git identity.

## Bilingual synchronization (required)

- Treat requests to update the homepage or a blog post as updates to both Chinese and English, unless the user explicitly requests a single-language draft. Complete both versions in the same change and publish them together.
- Store shared facts once under `_data/`: publication titles, author order, venues, status, dates, identifiers, and URLs must not be copied into independent language-specific pages. Maintain translatable biographies, project descriptions, and news in paired `zh`/`en` fields on the same record.
- Use Chinese as the primary blog draft by default. Pair the English edition with exactly the same `translation_key`. When revising an existing post, inspect the complete changed passages and update the counterpart, including headings, summaries, captions, caveats, and references, not just its title.
- Keep numbers, units, experimental conditions, conclusions, code behavior, and links consistent across languages. Share image assets where possible; translate embedded labels only when necessary. Do not silently strengthen claims in translation.
- Preserve original publication dates when translating or migrating. Do not present the translation date as the original publication date.
- Before publication, check for missing bilingual fields, absent counterpart articles, stale translations, reciprocal language links, and language-isolated search/navigation. A draft may lack a translation, but do not publish it as a complete bilingual article without the user's explicit approval.
- Current automated tests check rendering, links, and code fidelity; they do NOT prove translation freshness or semantic accuracy. Review the changed Chinese and English content manually and report any unresolved mismatch. Do not claim that content-fingerprint enforcement exists until it has actually been implemented and tested.
- If translation-source fingerprints are added, record the Chinese source revision/hash used by the English translation; fail validation when it is stale. Update that fingerprint only after the English content is genuinely synchronized, never merely to silence a failing check. Fingerprints do not replace translation review.

## Validation and theme preservation

- Keep Chirpy's appearance and interactions unless the user explicitly approves a redesign. Make narrow bilingual/layout overrides instead of replacing the theme.
- Run `bundle exec jekyll build` and `bundle exec ruby tests/check_site.rb` for content changes. For theme, Markdown, code-block, or media changes, also run `npm run test:browser` and `npm run test:rendering`, inspect desktop/mobile and light/dark screenshots, and verify clipboard text, whitespace, and image loading.
- Keep Kramdown block line numbers enabled: Chirpy's code refactoring depends on the inner Rouge `<pre>` elements. Keep the academic portrait outside article-image refactoring so it does not acquire a persistent loading shimmer.
- Preserve rollback checkpoints before substantial changes. Before pushing, fetch the current remote, reconcile its history without force-pushing, verify the human Git identity, and verify the Pages deployment after publishing. Never commit local caches, dependencies, preview output, credentials, or company identities.
