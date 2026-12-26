// POST /api/upload { filename, mimeType, data (base64) } — super admin uploads an image for the app.
// The image goes to Shopify Files (Content → Files) and we return its public CDN link.
//   1. stagedUploadsCreate → a one-time upload target   2. send the file there
//   3. fileCreate → Shopify processes it                 4. wait for the image link
import { handler, body } from './_lib/http.js'
import { admin, check, HttpError } from './_lib/shopify.js'
import { getUser, requireSuper } from './_lib/auth.js'

const MAX_BYTES = 5 * 1024 * 1024
const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

export default handler({
  POST: async (req) => {
    requireSuper(await getUser(req))
    const { filename, mimeType, data, alt } = body(req)
    if (!TYPES.includes(mimeType)) throw new HttpError(400, 'Use a JPG, PNG, WebP or GIF image')
    const bytes = Uint8Array.from(atob(data || ''), (c) => c.charCodeAt(0))
    if (!bytes.length) throw new HttpError(400, 'The file is empty')
    if (bytes.length > MAX_BYTES) throw new HttpError(400, 'Images must be 5 MB or smaller')
    const name = String(filename || 'image').replace(/[^\w.\-]+/g, '-').slice(-80)

    const s = await admin(
      `mutation($input: [StagedUploadInput!]!) { stagedUploadsCreate(input: $input) {
        stagedTargets { url resourceUrl parameters { name value } } userErrors { field message } } }`,
      { input: [{ filename: name, mimeType, resource: 'IMAGE', httpMethod: 'POST', fileSize: String(bytes.length) }] },
    )
    const target = check(s.stagedUploadsCreate).stagedTargets[0]

    const form = new FormData()
    for (const p of target.parameters) form.append(p.name, p.value)
    form.append('file', new Blob([bytes], { type: mimeType }), name)
    const up = await fetch(target.url, { method: 'POST', body: form })
    if (!up.ok) throw new HttpError(502, `Shopify didn't accept the upload (${up.status})`)

    const f = await admin(
      `mutation($files: [FileCreateInput!]!) { fileCreate(files: $files) {
        files { id fileStatus ... on MediaImage { image { url } } } userErrors { field message } } }`,
      { files: [{ originalSource: target.resourceUrl, contentType: 'IMAGE', alt: alt || name }] },
    )
    const file = check(f.fileCreate).files[0]
    let url = file.image?.url

    // Shopify processes images in the background; wait up to ~12 s for the link.
    for (let i = 0; !url && i < 12; i++) {
      await new Promise((r) => setTimeout(r, 1000))
      const n = await admin(`query($id: ID!) { node(id: $id) { ... on MediaImage { fileStatus image { url } } } }`, { id: file.id })
      if (n.node?.fileStatus === 'FAILED') throw new HttpError(502, 'Shopify could not process this image')
      url = n.node?.image?.url
    }
    if (!url) throw new HttpError(504, 'Uploaded, but Shopify is still processing it. Try again in a minute.')
    return { url, id: file.id }
  },
})
