# Private editorial studio

## Mac desktop app

Launch **Cascade Lounge Editorial Studio** from the Dock or `/Applications/Cascade Lounge Editorial Studio.app`. It opens the studio in its own window and starts the local server automatically. Closing the window keeps the app available; click its Dock icon to reopen it. **Command-Q** quits the app and waits for active work to save before stopping a server it started. A studio already running in Terminal is reused and remains running when the app quits.

The desktop app uses the existing TCL project, including `.env.local`, `.tcl-admin/`, saved content, artwork, and Git publishing credentials. These stay in the project, outside the application bundle. Keep this project folder and its installed dependencies on your computer. The app includes its own Node.js 22 runtime and npm, so launching from the Dock does not depend on a terminal or nvm. Live publication still uses the same explicit review and approval controls below.

To rebuild or install the app on this Mac:

```sh
npm run desktop:setup
npm run desktop:package
npm run desktop:install
```

The installer copies the built app to `/Applications`, adds it to the Dock without changing the other icons, and opens it. Quit an existing copy before installing an update. `npm run desktop:dev` opens the development shell. Desktop dependencies have their own lockfile in `desktop/`; website builds do not install Electron. The preparation command verifies the official Node.js download against its published SHA-256 checksum and generates the app icon from `desktop/icon.svg`. The local build is ad hoc signed for personal use, rather than notarized for distribution.

The workspace path and desktop log live in `~/Library/Application Support/Cascade Lounge Editorial Studio/`. Use **Help → Open desktop log** for startup problems. If you move the TCL project, the app asks you to locate it on the next launch. Content and credentials are never copied into the desktop log or app bundle.

## Import an article

Run `npm run admin`, then open **http://127.0.0.1:4174/admin/**. The command builds the site and starts a separate server bound to this computer’s loopback address. The studio has no public navigation link and is never copied into `dist/` or deployed to Vercel/Netlify. `npm run dev` continues to run the ordinary public-site preview.

1. In ChatGPT, use the response’s **Copy** action to retain the Markdown. Paste the article into **Import an article** at the top of Studio. Start with the article title on its own line, followed by the article. A Markdown heading or plain title works. Optional `Summary:` and comma-separated `Tags:` lines go between the title and body.
2. Click **Create article draft**. Studio creates a local entry in **Drafts**, suggests a unique URL slug, and uses the first prose paragraph for the summary when no summary is supplied. It preserves the text of the Markdown body, including headings, links, lists, tables, and fenced code. Plain text also works. Importing runs locally and uses no API credits.
3. Review the fields and use **Preview formatting** to check the body. **Save draft to content** writes the article file and adds **Preview saved draft** on its card. **Add to local site** runs the existing review, artwork, and build workflow. Open **Review live publication** from the resulting Published card when you’re ready to prepare a live release.

Studio opens saved draft and local publication previews in the same window. Use **Back to Editorial Studio** above the article to return to **Drafts** or **Published**. The link also appears on guide subpages.

**Homepage demos** in the Studio header opens the complete article demo list, including previously demonstrated items. **Preview demo** opens the working example. **Back to Editorial Studio** takes you to the demo list.

### Preview navigation and homepage demos UI review

- The previous private preview used the public masthead and had no return action. The running Studio process also returned an error before loading homepage settings. Restarting the service with the current checkout restored 19 article demos.
- Desktop and phone captures show the return link above the article and the existing demo workspace populated. The preview link uses the existing cream surface, accent and focus treatment. The public layout retains its existing navigation. Relevant decisions are DD-01, DD-08, DD-11 and DD-12.
- Verified draft, published and demo round trips, guide section navigation, keyboard activation and return focus. The preview link is native HTML with a 44 CSS pixel minimum height. Both browser suites cover the existing demo interactions, scheduling and filtering. The private preview link and homepage panel passed scoped accessibility scans.
- `npm run verify` passed 69 unit tests, the build and the SEO audit. The Studio and Grid browser suites passed all 52 checks. Verified the running Studio at 1440 CSS pixels in Chromium and 375 CSS pixels in WebKit. Native Electron chrome, screen readers and physical devices were outside the check.

### Article import UI review

- **Scope and baseline.** The [Studio baseline](design/DESIGN_BASELINE.md#visual-references) opens with a research-led introduction and homepage tools. The new form appears before the homepage tools and opens the existing draft editor. The desktop and phone captures from the article import browser test show the established palette, type, and rounded paper (DD-01, DD-02, DD-04, DD-11, DD-12). The public templates and publishing controls keep their existing roles.
- **Function and recovery.** Chromium keyboard and mobile WebKit touch tests cover a title-only error, retained paste, focus recovery, Markdown headings, a list, a link and fenced CSS, formatted preview, returning to Markdown, saving, and reopening Drafts after reload. Research is disabled in this fixture. Parser tests cover plain text, a wrapped Markdown document, metadata, tables and slug collisions. The import uses a native textarea and a status region. A no-script message explains the requirement when JavaScript is disabled.
- **Accessibility.** The composer passed scoped axe checks in both browsers. The test checked keyboard focus order, the editor’s initial focus and return focus, a rendered submit target of at least 44 CSS pixels, and reflow at 320, 768, and 1280 CSS pixels. The import flow was exercised with reduced motion and Chromium forced colors. Checked contrast ratios include 5.78:1 for help text, 3.32:1 for the input border, 4.20:1 for focus, and 11.58:1 for the primary button label (ANTI-AI catalog 88, 90–99).
- **Verification.** `npm run verify:all` passed 63 unit tests, 242 browser tests, the build, and the SEO checks.
- **Coverage.** Automated browser runs use loopback fixtures. Native Electron chrome, physical devices, and manual screen-reader testing were outside this review. The test article stays in the fixture, so editorial accuracy checks apply to each real draft during review.

## Research workflow

The studio loads `OPENAI_API_KEY` from your ignored `.env.local` or shell. The existing image-generation key works here too. No key is sent to the browser. Optional settings are `TCL_EDITOR_MODEL` (default `gpt-6.2-astra`, requiring web search and structured outputs) and `TCL_ADMIN_PORT` (default `4174`). Restart the server after changing these settings. API calls use your OpenAI API billing; a scan performs one web-research request and one idea-formatting request, and each draft uses one more request. Requests are never automatically retried.

1. Choose MDN, Kevin Powell’s website and YouTube videos, Ahmad Shadeed, web.dev, and/or CSS-Tricks. Add an optional topic and choose a research window.
2. Click **Scan the CSS web**. The server uses [live web search with domain filters and source lists](https://developers.openai.com/api/docs/guides/tools-web-search). It prefers recent material, permits older reference documentation for context, and passes your existing published and draft content to avoid repeated angles. Source coverage is shown in research history. A source with no cited results does not imply every page on that site was checked.
3. Review article and Quick Win ideas, the proposed outline, browser-support caveats, original source links, and related existing coverage. Ideas with no verifiable search source are rejected. **Set aside** keeps an idea out of the active board; it can be restored later.
4. Click **Generate article** or **Generate Quick Win**. The draft opens in an editor with title, summary, tags, Markdown, and a sanitized formatting preview. Article title prompts ask for the CSS topic and practical task up front, including when generating from older ideas. Quick Wins also include a CSS snippet, difficulty, and fallback note. Generating again for an existing idea opens its draft rather than charging for a replacement.
5. **Save draft to content** writes a validated `status: "draft"` JSON record to `content/authored/<type>-<slug>.json`. Drafts remain excluded from the public build and search. Once saved, a URL slug stays fixed. Other content files and published records cannot be overwritten through the studio.
6. After checking the code, facts, attribution, and current browser support, check the review box and click **Add to local site**. Articles generate unique artwork through the existing image pipeline, using API credits, unless matching artwork already exists. Quick Wins do not require artwork. The item becomes published and the local site rebuilds. A failed build restores the draft record and attempts to restore the previous preview; generated artwork may remain cached. This action does not push to Git or deploy the live website.

Review the local preview with **View local site**, then use **Review live publication** to prepare a production update. AI produces original teaching drafts from the researched angle; it does not promise that code has run, videos have been watched, or support claims have been independently verified. Review these before publication.

**Drafts** contains only items that have not been added to the site. After a successful **Add to local site**, the item moves to **Published**, with the newest publication first. Its status distinguishes **Added to local site** from **Sent for live deployment**. Published items remain available there for reading, local preview, and reviewing or tracking a live publication. A failed publication stays in Drafts.

For a file-authored article or Quick Win, use **Preview draft** and **Add to local site** on its card. Continue editing its JSON file in `content/authored/`. Local publication keeps the authored fields and changes the status and date. The card then appears in **Published** with **View local preview** and **Review live publication**.

## Approve and publish live

After **Add to local site** completes, choose **Review live publication** on the draft card or inside its editor. The studio creates an isolated release from your current committed `main`, adds the selected content and its artwork, and runs `npm run verify` against that exact candidate. The release also includes the selected entry’s image catalog record, search metadata, and memberships in existing topic pages. If verification fails, Studio points to the private log for that exact build.

The review shows the destination repository and branch, the checked commit, the files, and an expandable content diff. Preparing a release makes no changes to the live site or your working branch. Check **I approve this content and the listed files for the live website**, then click **Approve & publish live** to publish that checked commit. Changes to the content, staging area, or branches after preparation require a fresh review.

Approval adds the release commit to your local `main` while preserving other staged edits and working files, then pushes it to `origin` and finally the `vercel` remote. Vercel’s existing Git integration handles the production deployment. The studio reports **Sent for live deployment** and links to the commit’s deployment checks; submission does not mean the hosted build has already finished. Set `TCL_SITE_URL` to your production HTTPS origin to also get an **Open live page** link. The manual [deployment workflow](deployment.md) remains available.

This uses your existing local Git identity and GitHub HTTPS/SSH authentication; no Vercel API token is needed. Both remote `main` branches must match your local `main` before preparation. The default production remote is `vercel`; override it with `TCL_LIVE_REMOTE` if needed. Embedded credentials in remote URLs are rejected. Git operations do not force-push, merge conflicting history, or collect browser credentials. If a push stops partway through, review and retry the same release: completed pushes are detected and reused. The checked release is retained in ignored `.tcl-admin/releases/` for review and retry.

For a Visual Guide, the committed production base must already support all of its routes. Land the shared guide code with the article still a draft on the production branch, then prepare the locally published article as its own reviewed release. Studio checks that the release builds the guide’s child routes before offering approval.

### File-authored publishing review

- Scope covers authored Drafts and Published cards, the local build job and the existing live-review dialog. The cards reuse Studio's established controls, typography and palette under DD-01, DD-02 and DD-12. The Flexbox draft card in the request is the baseline. Desktop and phone captures are in `artifacts/authored-publication/`.
- Chromium and mobile WebKit exercised keyboard activation, the move to Published, the preview link and the live approval gate. Local Git fixtures exercised release scope and rejected a guide release with missing routes. A real local Studio run added Flexbox and verified that all 19 routes returned 200. The live review reported that this checkout must be on `main`.
- Full verification passed with the guide added locally, including 61 unit tests, 240 browser tests, and the production build and SEO checks. A disposable draft-base build passed verification and excluded the guide from production output.
- Native Electron window chrome and manual screen-reader behavior were outside this check. The live deployment remains pending production-branch integration and release approval.

Research history and working drafts persist in ignored `.tcl-admin/state.json`. These files stay on this computer and are not a cross-device CMS. Saved content and generated article artwork live in the normal source folders for Git review. Back up `.tcl-admin/` separately if you want to retain research history.

The server checks its exact loopback Host, rejects cross-site requests, and requires a per-process session token on API requests. This is a local tool: do not expose its port through a tunnel or reverse proxy. One studio server runs per workspace; subsequent launches reuse it. Stop a Terminal-owned server with Ctrl+C. Locks left by a stopped process are recovered automatically. Reload the browser after restarting the server to get a new session token.

## Homepage feature dashboard

**A Closer Look** opens as a compact overview with a direct demo switcher. **Article demos** offers one playable example per published article, with Preview demo, Use now, Choose a month, and the article link. Previously demonstrated examples stay flagged and out of the default list.

To schedule, open **Schedule demos**, pick a demo next to a month (or click **Fill unused articles**), then **Save schedule**. It shows 18 months and prevents duplicates. Local previews rebuild when saved; publish the settings to apply the schedule live. See [the step-by-step scheduling guide](homepage-rotation.md) for the one-time automatic live refresh connection. **Edit copy** keeps the selected topic's text separate from scheduling.
