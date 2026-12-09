# Graphics House (beestoon-live)

This repo is **Software** execution for [Graphics House](https://3dgraphicshouse.com).

## No external AI models (group policy, binding)

- **No keys, tokens or settings for external AI models in this repository**: no OpenRouter, DeepSeek, GLM, Kimi, OpenAI, NVIDIA, Grok or any other provider outside Claude. This covers code, Worker config (`wrangler.toml`, secrets docs), `.env` files, examples, scripts and docs.
- Site code and the Worker must not call an external model. The chat assistant answers from the local knowledge base only.
- Group and client data must not leave the Claude ecosystem. If a task needs a model, it runs in Claude, never through another provider.
- This rule overrides anything in `docs/_archive/operations-hermes-cancelled/*` (cancelled Hermes + OpenRouter setup).

## Operations

- `docs/operations/README.md`: deploy, analytics and marketing ownership docs.
- The former Hermes + OpenRouter setup (departments, routing, model policy, `~/.hermes/SOUL.md` persona) is **cancelled** and archived in `docs/_archive/operations-hermes-cancelled/`. Do not apply it.

## Forms and modals: mobile screenshots are mandatory

- **No PR that touches a form, modal, popup, chat panel or their CSS/JS merges without mobile screenshots.** Run `npm run qa:mobile` (first time: `npx playwright install chromium`). It opens every form/modal at 375 and 430 px in AR and EN and fails on a missing modal background, overlapping text, a field off screen, or a page behind the modal that still scrolls.
- The PR must pass the **Mobile modal QA** GitHub check and include before/after screenshots from `qa-artifacts/mobile-modals/` (also uploaded as the check's artifact). Until `scripts/ci/mobile-modals.yml` is moved to `.github/workflows/` (needs a token with the `workflow` scope), run it locally and paste the summary line of `report.txt` into the PR.
- A new form or modal gets a scenario in `scripts/qa-mobile-modals.mjs` in the same PR.
- `scripts/qa-mobile-modals.known.json` lists failures that already exist on main. Fix them and delete the line. Never add a line without the owner's approval.

## Software rules

- Implement HTML/LP/build/Workers in **Cursor**; do not dump long HTML in chat.
- Match AR/EN patterns.
- **Do not run the full `npm run build` locally.** The committed HTML has hand-applied layers the pipeline does not reproduce; a full build rewrites ~340 pages and regresses the live site. It is blocked unless `GH_FULL_BUILD=1` (CI runs it as a smoke test only).
- Insights articles: edit `insights/data/articles/<slug>.json`, then `npm run article -- <slug>` (renders one article, splices it into the committed page, updates hub card, sitemap lastmod and OG images). Set `"editorialLock": true` on hand-written articles so `patch-article-viral-content.mjs` never overwrites them.
- See `.cursor/rules/gh-software-department.mdc`

## Company focus

Architectural scale models, archviz, CGI, interactive, KSA/GCC B2B developers.
