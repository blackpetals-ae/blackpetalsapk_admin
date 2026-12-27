# Black Petals App Studio

The admin website of the Black Petals mobile app. Everything is in one menu, listed in `src/config/menu.js`
with where customers see it:

- **App pages**: home, category, product, cart, and pages you create, as sections you drag into order.
- **Menus & lists**: side menu, quick action cards, category tabs, occasions and seasons, collections per row, collection names, buttons.
- **Shop details**: app name and texts, add-ons (one or more collections), contact and legal links, pickup branches, update message.

## Where things are saved
Everything is in Shopify, as metaobjects:

| Metaobject | What | Who can read it |
|---|---|---|
| `bp_app_config` / `main` | What the app shows. Changes when you publish. | The app |
| `bp_app_layout` / `draft` | The saved draft of the app pages | Only this website |
| `bp_app_layout` / `v-…` | The last 20 published layouts | Only this website |

App pages publish together, and so do all the other sections. Publishing one never changes the other.
Unsaved changes of both are kept in the browser (`src/lib/unsaved.js`) until they are published or discarded.
Only super admins (Supabase logins) can sign in. Set these in `.env` on your computer, and in Cloudflare
for the live website:

| Variable | What |
|---|---|
| `SHOPIFY_STORE_DOMAIN`, `SHOPIFY_CLIENT_ID`, `SHOPIFY_CLIENT_SECRET`, `SHOPIFY_API_VERSION` | Shopify Admin API app (server only) |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | Logins |
| `GOOGLE_MAPS_API_KEY` | Google reviews section, through the Places API (New). Optional, server only |

Without them it runs in demo mode with sample data.

## Run
```
npm install
npm run dev        # http://localhost:5174
npm run build
npm run deploy     # Cloudflare Worker "blackpetalsapk-admin"
```

## Hosting
The Cloudflare Worker `blackpetalsapk-admin` is connected to this repo: merging to `main` publishes the website.
Add the variables above under the Worker's **Settings → Variables and Secrets** (not the build variables), with
type **Secret** for `SHOPIFY_CLIENT_SECRET`, `SUPABASE_SERVICE_ROLE_KEY` and `GOOGLE_MAPS_API_KEY`. Never put real keys in this repo.

## Google reviews
The app reads them from `/api/reviews`, which only answers for shops on a published page. Google gives at most 5
reviews per shop, doesn't allow them to be stored, and charges per request after a free monthly amount. Set a daily
limit for the Places API (New) in Google Cloud: above it, the app just hides the section.

## Keep in step with the app
`src/shared/homeLayout.js`, `pages.js`, `buttons.js`, `appControls.js` and `appConfig.js` describe what the mobile app
reads (`lib/homeLayout.ts`, `lib/pages.ts`, `lib/buttons.ts`, `lib/appControls.ts` and `lib/appConfig.ts` in the
blackpetalsapk repo). When one changes, change the other too. The app skips section types it doesn't
know, so customers on an older app version simply don't see a new one.
