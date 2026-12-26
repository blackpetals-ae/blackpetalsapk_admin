// GET /api/collections — Shopify collections, for the pickers in "App home"
// (what a banner, offer or category opens, and which products a product row shows).
import { handler } from './_lib/http.js'
import { admin } from './_lib/shopify.js'
import { getUser } from './_lib/auth.js'

export default handler({
  GET: async (req) => {
    await getUser(req)
    const out = []
    let after = null
    do {
      const d = await admin(
        `query($after: String) { collections(first: 250, after: $after, sortKey: TITLE) {
          pageInfo { hasNextPage endCursor }
          nodes { handle title productsCount { count } image { url } } } }`,
        { after },
      )
      const page = d.collections
      for (const c of page.nodes) {
        out.push({
          handle: c.handle,
          title: c.title,
          count: c.productsCount?.count ?? null,
          image: c.image?.url ? `${c.image.url}${c.image.url.includes('?') ? '&' : '?'}width=400` : '',
        })
      }
      after = page.pageInfo.hasNextPage ? page.pageInfo.endCursor : null
    } while (after && out.length < 1000)
    return { collections: out }
  },
})
