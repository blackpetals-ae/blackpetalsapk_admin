// GET  /api/discounts — discount codes customers can enter in the app's cart
// POST /api/discounts { code, title, percent?, amount?, endsAt?, oncePerCustomer? } — super admin creates one
import { handler, body } from './_lib/http.js'
import { admin, check, HttpError } from './_lib/shopify.js'
import { getUser, requireSuper } from './_lib/auth.js'

export default handler({
  GET: async (req) => {
    await getUser(req)
    const d = await admin(`query { codeDiscountNodes(first: 100, sortKey: CREATED_AT, reverse: true) { nodes { id codeDiscount {
      __typename
      ... on DiscountCodeBasic { title status startsAt endsAt asyncUsageCount
        codes(first: 1) { nodes { code } }
        customerGets { value { __typename ... on DiscountPercentage { percentage } ... on DiscountAmount { amount { amount currencyCode } } } } }
      ... on DiscountCodeFreeShipping { title status startsAt endsAt asyncUsageCount codes(first: 1) { nodes { code } } }
      ... on DiscountCodeBxgy { title status startsAt endsAt asyncUsageCount codes(first: 1) { nodes { code } } }
    } } } }`)
    return {
      discounts: d.codeDiscountNodes.nodes.map(({ id, codeDiscount: c }) => {
        const v = c.customerGets?.value
        return {
          id,
          title: c.title,
          code: c.codes?.nodes?.[0]?.code ?? '',
          status: c.status,
          startsAt: c.startsAt,
          endsAt: c.endsAt,
          used: c.asyncUsageCount ?? 0,
          kind: c.__typename,
          value: v?.percentage != null ? `${Math.round(v.percentage * 100)}% off` : v?.amount ? `AED ${parseFloat(v.amount.amount)} off` : c.__typename === 'DiscountCodeFreeShipping' ? 'Free delivery' : '',
        }
      }),
    }
  },
  POST: async (req) => {
    requireSuper(await getUser(req))
    const { code, title, percent, amount, endsAt, oncePerCustomer } = body(req)
    if (!code || !/^[A-Za-z0-9_-]{3,30}$/.test(code)) throw new HttpError(400, 'Code must be 3–30 letters/numbers')
    if (!percent && !amount) throw new HttpError(400, 'Enter a percentage or an amount')
    const value = percent
      ? { percentage: Math.min(100, Number(percent)) / 100 }
      : { discountAmount: { amount: Number(amount), appliesOnEachItem: false } }
    const d = await admin(
      `mutation($d: DiscountCodeBasicInput!) { discountCodeBasicCreate(basicCodeDiscount: $d) {
        codeDiscountNode { id } userErrors { field message } } }`,
      {
        d: {
          title: title || code,
          code: code.toUpperCase(),
          startsAt: new Date().toISOString(),
          endsAt: endsAt || null,
          appliesOncePerCustomer: !!oncePerCustomer,
          customerSelection: { all: true },
          customerGets: { value, items: { all: true } },
        },
      },
    )
    check(d.discountCodeBasicCreate)
    return { ok: true }
  },
})
