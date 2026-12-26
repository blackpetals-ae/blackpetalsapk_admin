// Who am I + what is connected. The portal shows "Demo data" until Shopify is connected.
import { handler } from './_lib/http.js'
import { getUser, supabaseConfigured } from './_lib/auth.js'
import { shopifyConfigured } from './_lib/shopify.js'

export default handler({
  GET: async (req) => {
    const user = await getUser(req)
    return { user, connected: { shopify: shopifyConfigured(), supabase: supabaseConfigured() } }
  },
})
