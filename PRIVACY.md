# Privacy Notice: ApiClay Replit Starter Template

**Author:** ApiClay Team  
**Support and Privacy Contact:** [hello@apiclay.com](mailto:hello@apiclay.com) | [https://apiclay.com/contact](https://apiclay.com/contact)  
**Full Privacy Policy:** [https://apiclay.com/privacy](https://apiclay.com/privacy)

## Browser Client App Data Flow (`@apiclay/web`)

This Replit starter serves a pure zero-backend frontend using `@apiclay/web` with a public Client App ID (`app_...`) only. `server.js` refuses to start if a secret `apiclay_*` API key is accidentally placed in `APICLAY_APP_ID`.

When an end user interacts with your deployed app:
- `@apiclay/web` registers an anonymous device ID via `POST https://api.apiclay.com/v1/client-apps/device` and receives a 7-day signed pass stored by default in browser `sessionStorage` (`storage: "session"`).
- Subsequent API calls send your route parameters and the `Authorization: Bearer <pass>` header to `https://api.apiclay.com/v1/api/<vendor>/<path>`, where ApiClay validates your exact `https://` origin, permission group, and per-device/per-IP rate limits before forwarding the request to the selected upstream API provider.
- Raw Client App call logs (including anonymous device IDs, client IP prefixes for abuse prevention, and query parameters) are retained by ApiClay for up to 30 days in accordance with [https://apiclay.com/privacy](https://apiclay.com/privacy).

## App Controls and Revocation

- This starter authenticates end-user browsers strictly with public Client App IDs (`app_*`) and signed device passes, not Buyer API keys or OAuth 2.1 tokens. (ApiClay's OAuth 2.1 Authorization Code + PKCE server at `https://apiclay.com/.well-known/oauth-authorization-server` is used by supported MCP clients such as ChatGPT, Cursor, Claude, Claude Code, and VS Code.)
- Pause any Client App immediately or block individual devices or IPs at [https://apiclay.com/dashboard/client-apps](https://apiclay.com/dashboard/client-apps).

## Contact

For privacy inquiries, data deletion requests, or security reports, email [hello@apiclay.com](mailto:hello@apiclay.com) or visit [https://apiclay.com/contact](https://apiclay.com/contact).
