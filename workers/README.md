# Cloudflare Form Proxy

Hides the Web3Forms API key from the public site.

## One-time setup

```bash
cd workers
npm i -g wrangler   # or: npx wrangler
wrangler login
wrangler secret put WEB3FORMS_ACCESS_KEY   # paste key from Web3Forms dashboard
wrangler deploy
```

## Routes

- `POST https://3dgraphicshouse.com/api/form` — lead forms
- `POST https://3dgraphicshouse.com/api/subscribe` — newsletter
- `POST https://3dgraphicshouse.com/api/chat` — site assistant (built-in knowledge base only)

Allowed origins: `3dgraphicshouse.com`, `www.3dgraphicshouse.com`

## Chat assistant

`/api/chat` answers only from the built-in knowledge base (`gh-chat-knowledge.js`, `gh-chat-matcher.js`, `gh-site-knowledge.js`). No external AI model is called and chat messages are not stored (group policy: no external models).

## Bot protection (Turnstile)

The site key is already in `assets/gh-forms-config.js` (`turnstileSiteKey`) and the widget
renders on every form. **Server-side verification is inactive until the secret exists:**

```bash
cd workers
npx wrangler secret put TURNSTILE_SECRET_KEY   # from the same Turnstile widget in the dashboard
npx wrangler deploy
```

`gh-form-proxy.js` verifies the token only when `TURNSTILE_SECRET_KEY` is present; without it
the widget still stops naive bots but a direct POST to `/api/form` bypasses it. Key-free guards
that are always on: the `botcheck` honeypot is rejected server-side, and a submission that
arrives in under 2.5 s (`form_open_ms`) is refused.

## Collaborator roster — truthfulness rule

`/api/form` for collaborators (`source=collaborator`) saves the roster row in the Google Sheet
**before** the e-mail step, so a Web3Forms failure can no longer lose the submission. Nothing in
this path confirms an e-mail address (the Brevo double opt-in was dropped), so no message, e-mail
line or spreadsheet cell may claim it was confirmed: the worker sends
`Email verified: no (direct submission)`, the visitor is told the profile was received, and
`workers/collaborators-sheet.gs` writes «غير مؤكد (إدخال مباشر)» unless the row really came
through `/api/collaborator/confirm` with `verified: true`.

After editing `workers/collaborators-sheet.gs`, paste it again into the sheet's Apps Script editor
(Extensions → Apps Script) and re-deploy the web app; the Worker only calls the deployed URL.

## Current production worker

Deployed version `096fe0ef` (2026-12-08). Rollback target: `427fd182`.

## Client

`assets/gh-forms-config.js` points forms to `/api/form` and chat to `/api/chat` — no keys in the browser.

The chat UI (`assets/gh-chat-assistant.js`) falls back to local keyword replies if the Worker is unreachable.

Until the worker is deployed, form submissions will return 503 from Cloudflare or fail at the edge. Deploy the worker before purging cache on production.
