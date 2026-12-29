# ApiClay Replit Starter Template (Node.js, Browser ESM, and `@apiclay/web`)

Run and deploy an ApiClay-powered web app on Replit with zero build step, serving `@apiclay/web` directly to the browser with a public Client App ID and built-in secret-leak guards.

## Overview

This starter pairs a zero-dependency Node.js static server ([`server.js`](server.js)) and a pre-configured [`.replit`](.replit) manifest with ApiClay's browser SDK (`@apiclay/web`). End users call permitted ApiClay API routes straight from the browser using a public `app_...` App ID, without writing custom proxy endpoints or risking exposed API keys.

- **One platform for 1,500+ APIs:** Wire any route in your Client App permission group straight into [`public/app.js`](public/app.js).
- **Zero bundler required:** `server.js` serves `node_modules/@apiclay/web/index.js` directly as a browser ES module at `/vendor/apiclay-web.js`.
- **Automatic refunds on failed calls:** Upstream errors refund automatically to the app owner's ApiClay account.
- **Refuses leaked secret keys at startup:** `server.js` exits with an error if an `apiclay_*` secret API key is accidentally placed in `APICLAY_APP_ID`.

## Key Features

- **[`.replit`](.replit)**: Configured for Node.js 20, `npm start`, Replit Deployments, and port mapping (`3000 -> 80`).
- **[`server.js`](server.js)**: Serves [`public/index.html`](public/index.html), [`public/app.js`](public/app.js), `/vendor/apiclay-web.js`, and `/config.json` (returning only the public `appId` and `defaultRoute`), while blocking directory reads and path traversal with HTTP `404`.
- **[`public/app.js`](public/app.js)**: Imports `ApiClay`, `ApiClayError`, and `validateAppId` from `@apiclay/web`, initializes `storage: "session"`, and renders output safely via `textContent` (no `innerHTML`).

## Common Use Cases

- **Live API demos on Replit:** Fork a Repl, plug in a public `app_...` App ID, and share an interactive tool backed by any ApiClay API.
- **Classroom and hackathon apps:** Let students or teams call real external data APIs from browser JavaScript without sharing or exposing secret API keys.
- **Lightweight micro-apps on Replit Deployments:** Launch fast static web tools with built-in per-device and per-IP rate limiting managed by ApiClay.

## Quick Start and Installation

### Run on Replit

1. Import this folder into Replit.
2. Create a **Web** Client App at [apiclay.com/dashboard/client-apps](https://apiclay.com/dashboard/client-apps) and copy its public `app_...` ID.
3. In Replit **Secrets** or **Environment Variables**, set:
   - `APICLAY_APP_ID`: your public `app_...` ID
   - `APICLAY_DEFAULT_ROUTE`: default `vendor/path` route (for example `recipes/search`)
4. Click **Run** (Replit installs `@apiclay/web` and runs `npm start`).
5. Add your Repl's exact `https://<your-repl>.replit.app` URL to your Client App's allowed websites list at [apiclay.com/dashboard/client-apps](https://apiclay.com/dashboard/client-apps).

### Run locally

```bash
cp .env.example .env
npm install
APICLAY_APP_ID=app_YOUR_WEB_APP_ID npm start
```

Open `http://localhost:3000`.

## Configuration and Examples

### Environment variables (`.env.example`)

```dotenv
APICLAY_APP_ID=app_YOUR_WEB_APP_ID
APICLAY_DEFAULT_ROUTE=vendor/search
PORT=3000
```

### Browser ES module usage (`public/app.js`)

```js
import { ApiClay, ApiClayError, validateAppId } from "/vendor/apiclay-web.js";

ApiClay.start({
  appId: validateAppId("app_YOUR_WEB_APP_ID"),
  appVersion: "1.0.0",
  storage: "session",
});

const data = await ApiClay.call("vendor/search", { q: "coffee" });
```

## Security and Privacy

- **Secret key guard at startup:** `readPublicConfig` rejects any `APICLAY_APP_ID` starting with `apiclay_` so a buyer API key is never served through `/config.json`.
- **Safe static file serving:** `resolvePublicFile` enforces containment inside `public/` and verifies `fs.statSync(filePath).isFile()`, returning `404` on directories, missing paths, or traversal attempts (`../`).
- **Response headers and XSS safety:** Sets `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Cache-Control: no-store` on `/config.json`, and updates the UI with `textContent` only.
- **Exact `https://` origin lock:** Register only your exact `https://<your-repl>.replit.app` or custom domain in ApiClay Client Apps (never wildcards like `*.replit.app`).

## FAQ

**Why did `server.js` throw an error when I pasted my `apiclay_...` key into `APICLAY_APP_ID`?**
`apiclay_*` keys are private server credentials and must never be sent to browsers. Create a Web Client App at [apiclay.com/dashboard/client-apps](https://apiclay.com/dashboard/client-apps) and use its public `app_...` App ID instead.

**Why does `/vendor/apiclay-web.js` return HTTP `503`?**
Run `npm install` so `node_modules/@apiclay/web/index.js` is installed before opening the page.

**Why am I seeing `ORIGIN_NOT_ALLOWED` in the browser?**
Your Repl's exact `https://` address is not yet in the Client App's allowed websites list. Add it at [apiclay.com/dashboard/client-apps](https://apiclay.com/dashboard/client-apps).

**Can I restrict which routes end users can call from this Repl?**
Yes. Routes and HTTP methods are enforced server-side by the Client App's Permission Group on ApiClay. Any route outside the group is rejected before billing.

## Local Development and Testing

Requires Node.js 18 or later.

```bash
npm install
npm start
```

## Resources and License

- Author: ApiClay Team
- Support Email: [hello@apiclay.com](mailto:hello@apiclay.com)
- Website: [https://apiclay.com](https://apiclay.com)
- API Marketplace: [https://apiclay.com/discover](https://apiclay.com/discover)
- Client Apps Dashboard: [https://apiclay.com/dashboard/client-apps](https://apiclay.com/dashboard/client-apps)
- Buyer API Keys: [https://apiclay.com/dashboard/keys](https://apiclay.com/dashboard/keys)
- LLM Docs Index: [https://apiclay.com/llms.txt](https://apiclay.com/llms.txt)
- Privacy Notice: [PRIVACY.md](PRIVACY.md) and [https://apiclay.com/privacy](https://apiclay.com/privacy)
- Terms of Service: [https://apiclay.com/terms](https://apiclay.com/terms)
- Contact: [https://apiclay.com/contact](https://apiclay.com/contact)
- License: [MIT](LICENSE)
