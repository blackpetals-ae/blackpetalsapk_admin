# Black Petals App Studio

A separate web app for editing the Black Petals mobile app: **App home** (banners, categories,
offers, product rows) and **App settings** (ordering rules, menu, collections, product page,
texts, support links, app updates, branches). Same look and same environment as the admin portal.

## Same data as the admin portal
Both read and write the same Shopify metaobject (`bp_app_config` / `main`) and use the same
Supabase logins, so a change saved here is the same change as in the portal. Only super admins can
sign in. Use the **same values** in `.env` as the admin portal:

| Variable | What |
|---|---|
| `SHOPIFY_STORE_DOMAIN`, `SHOPIFY_CLIENT_ID`, `SHOPIFY_CLIENT_SECRET`, `SHOPIFY_API_VERSION` | Shopify Admin API app (server only) |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | Portal logins |
| `VITE_ADMIN_URL` | Link to the admin portal (optional) |

Without them it runs in demo mode with sample data.

## Run
```
npm install
npm run dev        # http://localhost:5174
npm run build
npm run deploy     # Cloudflare Pages project "blackpetal-app-studio"
```
On Cloudflare, add the server variables under the Pages project's **Settings → Variables and Secrets**.

## Keep in step with the app
`src/shared/homeLayout.js`, `src/shared/appControls.js` and `src/shared/appConfig.js` describe what the
mobile app reads (`lib/homeLayout.ts`, `lib/appControls.ts`, `lib/appConfig.ts` in the app). They are
the same files as in the admin portal: when one changes, copy it to the other project.
