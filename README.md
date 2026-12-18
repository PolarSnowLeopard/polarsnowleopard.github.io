# Fanyu Zhao: academic homepage and blog

One Jekyll repository hosts the English and Chinese academic homepage and technical blog. The homepage uses a standalone layout and stylesheet. The blog keeps Chirpy 7.1.1's sidebar, article cards, reading layout, search, image lightbox and code-copy controls. Both share language navigation and color preferences.

## 中文维护指南

### 唯一维护入口

- 远程仓库：[PolarSnowLeopard/polarsnowleopard.github.io](https://github.com/PolarSnowLeopard/polarsnowleopard.github.io)。
- 当前电脑的工作目录：`~/Code/github/blog`；换电脑后目录名可以不同，以远程仓库为准。
- 个人主页和博客都在这个仓库里修改。旧的 `CV/polarsnowleopard.github.io` 不再作为更新入口；LaTeX 简历仍是独立项目，不会随网站自动更新。
- 线上地址：[中文主页](https://polarsnowleopard.github.io/zh/)、[英文主页](https://polarsnowleopard.github.io/en/)、[中文博客](https://polarsnowleopard.github.io/zh/blog/)、[英文博客](https://polarsnowleopard.github.io/en/blog/)。
- 开始工作前先读本文件和 `AGENTS.md`。默认同步中英文、保留 Chirpy 样式，先本地预览，经明确确认后再推送上线。

### 换电脑后的准备

需要 Git、Ruby 3.3、Bundler，以及用于浏览器测试的 Node.js/npm。不要使用 macOS 自带的旧 Ruby。下面以已安装 Homebrew 的 macOS 为例，其他系统使用其对应的安装方式。

```sh
brew install ruby@3.3 node
export PATH="$(brew --prefix ruby@3.3)/bin:$PATH"
ruby --version
node --version

git config --global user.name "PolarSnowLeopard"
git config --global user.email "1365240381@qq.com"

mkdir -p ~/Code/github
git clone https://github.com/PolarSnowLeopard/polarsnowleopard.github.io.git ~/Code/github/blog
cd ~/Code/github/blog

gem install bundler -v 4.0.16
bundle config set --local path vendor/bundle
bundle install
npm ci
npx playwright install chromium
```

以上克隆命令仅用于目标目录不存在的新环境；已有项目不要覆盖或重新克隆到同一目录。Ruby 的 PATH 设置只对当前终端有效，可加入自己的 shell 配置以长期生效。Bundler 版本以 `Gemfile.lock` 末尾的 `BUNDLED WITH` 为准，不要为安装方便随意重建锁文件。

推送前需配置 GitHub 的 HTTPS 凭据或 SSH 密钥，不要把访问令牌写入仓库。使用 GitHub CLI 时，可安装后运行 `gh auth login` 和 `gh auth setup-git`。如需本机代理，在联网命令前执行以下命令；仅在该电脑确实运行了此端口的代理时使用：

```sh
export all_proxy=http://127.0.0.1:7890
```

网站图片、字体和运行时脚本已存入仓库，不需要恢复 COS 配置。历史设计的本地备份不会随 Git 克隆迁移，详见下方 Previous design checkpoint。

### 更新个人主页

直接修改数据文件，不要分别改中英文页面的 HTML：

| 内容 | 修改位置 |
| --- | --- |
| 个人资料、研究方向、教育及实习经历 | `_data/profile.yml` |
| 独立学术主页布局与样式 | `_layouts/academic.html`、`assets/css/academic.css`；博客继续使用 Chirpy |
| 论文标题、作者顺序、状态和链接 | `_data/publications.yml` |
| 论文配图 | 原图放在 `assets/images/papers/`，论文记录中填写 `figure` 路径及 `caption.zh`、`caption.en` |
| 新闻和项目 | `_data/news.yml`、`_data/projects.yml` |
| 导航和界面用语 | `_data/i18n.yml` |
| 侧栏头像和浏览器标签页图标 | `_config.yml` 的 `avatar`，当前图片为 `assets/img/github-avatar.jpg` |
| 主页正文个人照片 | `_data/profile.yml` 的 `photo`，图片在 `assets/images/profile/` |

沿用文件中现有字段结构。日期、作者顺序、论文状态、链接等共享事实只维护一份；同一记录里的中文和英文描述一起更新。不要从投稿状态推断录用，也不要自行补充业绩或作者贡献。

当前侧栏头像是下载到仓库的 GitHub 头像快照，不会随 GitHub 头像变更自动刷新。正文个人照片与侧栏头像相互独立。

### 新增或修改博客

1. 中文文章放在 `_posts/`，英文版放在 `_posts/en/`，文件名使用 `YYYY-MM-DD-slug.md`。
2. 两篇文章使用相同且稳定的 `translation_key`，分别设置 `lang: zh` 和 `lang: en`。新文章显式设置 `historical: false`，避免继承旧文章的历史标记。
3. 同步标题、摘要、正文、图片说明、结论和引用。保留原始发表日期，不用翻译日期替换它。
4. 图片放在 `assets/images/posts/<主题>/`，两种语言尽量共用，使用下方示例中的 `relative_url` 引用。提交前检查图片、代码和日志中是否包含密钥、内部业务数据或其他不宜公开的信息。

例如，中文文件 `_posts/2026-11-06-agent-memory.md` 的开头可以写为：

```yaml
---
title: Agent 记忆实验笔记
date: 2026-11-06 12:00:00 +0800
lang: zh
translation_key: agent-memory
categories: [LLM]
tags: [Agent, Memory]
summary: 记录实验设置、观察结果与局限。
historical: false
---
```

在 `_posts/en/2026-11-06-agent-memory.md` 创建英文版，保持相同日期和 `translation_key`，将 `lang` 改为 `en` 并翻译内容。实际使用时填写真实发表日期；未来日期的文章默认不会出现在正常构建中。不要随意修改已有文章的 `translation_key`，它决定公开 URL。

```markdown
![实验结果]({{ '/assets/images/posts/agent-memory/result.png' | relative_url }})
```

文章代码块标明语言，如 `python`、`bash`。包含字面量 `{{ ... }}` 或 `{% ... %}` 的代码要用 Liquid 的 `raw` / `endraw` 块包住，避免被模板引擎解析。

### 本地预览与检查

每次开始工作先运行 `git status`。工作区干净时，用 `git pull --ff-only origin main` 获取另一台电脑的最新提交；有未提交改动时先保留并核对，不要强制覆盖。若分支已分叉，先检查历史再合并，不要用强推解决。

在项目目录启动预览，保持这个终端运行：

```sh
JEKYLL_ENV=production bundle exec jekyll serve --host 127.0.0.1 --port 4000
```

访问 `http://127.0.0.1:4000/zh/` 和 `http://127.0.0.1:4000/zh/blog/`，切换英文核对内容。修改 `_config.yml` 后需要重启服务；端口被占用时换成空闲端口，例如 `4002`，不要直接终止其他项目的服务。

在另一个终端进入项目目录并配置同样的 Ruby PATH，执行：

```sh
JEKYLL_ENV=production bundle exec jekyll build
bundle exec ruby tests/check_site.rb
git diff --check
```

涉及样式、Markdown、代码块或图片时，再运行以下测试。它们需要预览服务已启动：

```sh
npm run test:browser
npm run test:rendering

# 如果预览使用 4002 端口，两条命令都设置 SITE_URL：
SITE_URL=http://127.0.0.1:4002 npm run test:browser
SITE_URL=http://127.0.0.1:4002 npm run test:rendering
```

检查 `output/chirpy/` 和 `output/rendering/` 中的截图，核对桌面/手机、深浅色模式、语言切换、图片和代码复制。保留 Kramdown 的代码块行号配置；Chirpy 依赖它保留代码空白与缩进。

博客列表测试会对照当前语言的文章索引核对链接，不限制文章数量；渲染测试也允许没有代码块的文章。有些交互测试仍使用历史文章作为固定回归样例（例如 Qwen 文章的缩进、图片灯箱和目录），删除或改动这些样例时需要同步维护对应测试，不要绕过真正的渲染错误。

**自动检查不能保证译文语义准确或及时更新，也没有实现翻译指纹检查。** 发布前仍需人工核对两种语言的数字、实验条件、结论和链接。中英文应在同一轮改动、同一次发布中同步；缺少译文时不要默认当作完整双语文章发布。

### 提交与发布

确认预览和检查通过后，先检查差异与身份，再只暂存本次修改的文件：

```sh
git status --short
git diff
git var GIT_AUTHOR_IDENT
git var GIT_COMMITTER_IDENT

# 示例：按本次修改替换文件列表，不要原样提交不相关文件。
git add _data/profile.yml _data/news.yml
git diff --cached
git commit -m "Update bilingual profile and news"

git fetch origin
git log --oneline --left-right HEAD...origin/main
git merge --ff-only origin/main
git push origin main
```

作者和提交者应为 `PolarSnowLeopard <1365240381@qq.com>`。若仓库级配置覆盖了全局配置，在本仓库修正后再提交；不要使用公司邮箱，不要增加 AI 署名尾注。`merge --ff-only` 若失败，停止并检查双方提交，保留历史后再正常合并；不要执行 `reset --hard` 或 `push --force`。若合并带来额外内容变更，重新运行检查再推送。

推送 `main` 会触发 `.github/workflows/pages-deploy.yml` 的 **Build and Deploy** 工作流，执行构建、站点检查和部署。仓库 Settings → Pages → Source 必须为 **GitHub Actions**，不是分支静态发布；现有仓库已配置，无需每次更改。浏览器测试仍需本地执行，当前工作流不运行它们。

在 [Actions](https://github.com/PolarSnowLeopard/polarsnowleopard.github.io/actions) 确认本次提交的构建和部署均成功，再访问线上中英文主页、博客及本次修改的文章。推送成功不等于部署成功。部署失败时查看失败步骤日志，修复后正常提交并重新推送；不要强推历史。

需要撤回已发布改动时，优先用 `git revert <提交号>` 创建撤销提交，验证后推送。重大样式调整前另做备份；备份不要直接解压覆盖工作目录。

### 新会话交接模板

可以直接发给新的开发会话，并替换目录和需求：

```text
项目目录是 ~/Code/github/blog，远程是 PolarSnowLeopard/polarsnowleopard.github.io。
请先阅读 AGENTS.md 和 README.md，并检查当前 Git 状态。
这是个人主页和博客的唯一维护仓库，保留 Chirpy 样式，默认同步中英文。
本次要更新：……
请先修改、本地预览并运行对应检查，说明修改内容，暂不提交或推送。
我确认效果后再发布；不要覆盖已有改动或强推远程历史。
```

确认效果后再发送“提交并推送上线，确认 Actions 部署和线上页面正常”。如果另有简历更新需求，需要明确指出独立的 LaTeX 简历项目。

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
