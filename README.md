# Black Petals App Studio

The admin website of the Black Petals mobile app. **App builder** edits the app's pages (home, category,
product, cart, and pages you create) as sections you drag into order. **App settings** has the menu,
collections, product page, texts, support links, app updates and branches.

## Where things are saved
Everything is in Shopify, as metaobjects:

| Metaobject | What | Who can read it |
|---|---|---|
| `bp_app_config` / `main` | What the app shows. Changes when you publish. | The app |
| `bp_app_layout` / `draft` | The App builder's saved draft | Only this website |
| `bp_app_layout` / `v-…` | The last 20 published layouts | Only this website |

App settings and the App builder publish separately: saving one never changes the other.
Only super admins (Supabase logins) can sign in. Set these in `.env`:

| Variable | What |
|---|---|
| `SHOPIFY_STORE_DOMAIN`, `SHOPIFY_CLIENT_ID`, `SHOPIFY_CLIENT_SECRET`, `SHOPIFY_API_VERSION` | Shopify Admin API app (server only) |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | Logins |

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
`src/shared/homeLayout.js`, `pages.js`, `appControls.js` and `appConfig.js` describe what the mobile app
reads (`lib/homeLayout.ts`, `lib/pages.ts`, `lib/appControls.ts` and `lib/appConfig.ts` in the
blackpetalsapk repo). When one changes, change the other too. The app skips section types it doesn't
know, so customers on an older app version simply don't see a new one.
