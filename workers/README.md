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

## Client

`assets/gh-forms-config.js` points forms to `/api/form` and chat to `/api/chat` — no keys in the browser.

The chat UI (`assets/gh-chat-assistant.js`) falls back to local keyword replies if the Worker is unreachable.

Until the worker is deployed, form submissions will return 503 from Cloudflare or fail at the edge. Deploy the worker before purging cache on production.
