# Fanyu Zhao: academic homepage and blog

One Jekyll source repository for the English and Chinese academic homepage and technical blog, using the original Chirpy 7.1.1 theme. The blog keeps Chirpy's sidebar, article cards, reading layout, search, image lightbox, code-copy controls, and light/dark mode. The academic homepage is integrated into the same theme. Overrides add language-aware navigation, content filtering, and shared profile data.

## Local development

Requires Ruby 3.3 and Bundler. On this Mac, prepend `/opt/homebrew/opt/ruby@3.3/bin` to `PATH`.

```sh
bundle install
JEKYLL_ENV=production bundle exec jekyll serve --host 127.0.0.1 --port 4000
```

- `/` redirects to `/en/` and preserves incoming homepage anchors.
- `/en/`, `/zh/`: academic homepages.
- `/{lang}/blog/`, `/{lang}/categories/`, `/{lang}/tags/`, `/{lang}/archives/`: blog views.
- `/{lang}/posts/{translation_key}/`: articles.
- `/{lang}/feed.xml`: separate language feeds.
- Old `/posts/{original-title}/` addresses redirect to the corresponding Chinese article. Old top-level blog views also redirect.

## Content ownership

- `_data/profile.yml`: shared contact details and bilingual biographies.
- `_data/publications.yml`: one authoritative publication list; titles, author order and status are shared across languages.
- `_data/projects.yml`, `_data/news.yml`: shared records with `en` and `zh` descriptions.
- `_data/i18n.yml`: interface labels.
- `_posts/`: original Chinese articles; `_posts/en/`: English editions.
- `assets/images/profile/`, `assets/images/posts/`: locally hosted images, shared by translations.

Add articles with matching `translation_key` and different `lang` values. Each language must have its own dated Markdown filename. New Chinese articles should also explicitly set `lang: zh`; the default only exists to preserve legacy posts.

```yaml
---
title: Article title
date: 2026-11-05 12:00:00 +0800
lang: en
translation_key: stable-article-slug
categories: [LLM]
tags: [Agent]
summary: A concise description.
historical: false
---
```

Use `![description]({{ '/assets/images/posts/topic/image.webp' | relative_url }})` for images. Use Liquid `raw` blocks around code containing literal `{{...}}` placeholders. Avoid screenshots containing credentials or personal paths. Translation links appear only when the counterpart exists; publication dates stay unchanged during migration.

## Validation

```sh
bundle exec jekyll build
bundle exec ruby tests/check_site.rb
npm ci
npx playwright install chromium
npm run test:browser
npm run test:rendering
```

Browser checks expect a local server on port 4000, overridable with `SITE_URL`. Screenshots go to ignored `output/chirpy/`. They cover desktop/mobile, both languages, search isolation, the sidebar, and light/dark mode. These tests do not validate external links or reproduce the historical technical tutorials.

Rendering checks compare every code block against its Markdown source and exercise clipboard copying, indentation, image loading/lightboxes, and the static profile portrait. Keep Kramdown block line numbers enabled: Chirpy's HTML refactoring relies on Rouge's inner `<pre>` elements to preserve code whitespace. The academic layout intentionally bypasses article-image refactoring, so its portrait has no loading shimmer.

Chirpy's runtime dependencies and fonts are self-hosted under `assets/vendor/chirpy/`, with licenses. To regenerate these files after `npm ci`, run `node tools/vendor-theme.mjs`. The theme CSS includes Bootstrap in both preview and production. The production environment also suppresses Chirpy's redundant development-only CDN stylesheet.

## Previous design checkpoint

Before restoring Chirpy, the complete custom-layout source (including Git metadata and uncommitted files, excluding reinstallable dependencies and build caches) was saved to:

`/Users/zhaofanyu/Code/github/blog-backups/pre-chirpy-20261105/source.tar.gz`

The corresponding built preview is in the sibling `preview/` directory and can be served independently on port 4001. The checkpoint predates the Chirpy edits; it is not a remote commit. To roll back, first preserve the current checkout, then extract the checkpoint into a separate directory and inspect it. Do not unpack over a modified worktree or use a destructive Git reset.

## Migration notes

The four 2024 articles retain their original dates. Their English editions were added during this migration. Seven original COS screenshots and the academic profile photograph are now in the repository. Historical server addresses and project paths in article text were replaced with example values; two corrupted Chinese strings and unescaped Liquid placeholders were repaired. The tutorials remain historical records, not current installation instructions.

`_tabs/` and `_data/contact.yml` are retained legacy source files; navigation is now language-aware. Chirpy uses the original authors and sharing configuration. No new comments or analytics service is enabled. The former PWA remains disabled to avoid stale same-origin caches. The previous custom CSS/JS are retained but not loaded by the Chirpy layouts.

## Publishing safely

The authoritative repository is `PolarSnowLeopard/polarsnowleopard.github.io`. The unified source lives in this `blog` checkout; the old academic-homepage checkout is a migration backup, not a second source to keep editing. Publish through the `Build and Deploy` GitHub Actions workflow, with Pages configured to use GitHub Actions rather than a raw branch deployment.

Before publishing, fetch the current remote, preserve its history, review the combined diff, run the validation commands, and push without force. The initial unified release reconciles the old blog history with the replacement homepage history while using the reviewed bilingual site as its final tree. The LaTeX CV remains a separate project.
