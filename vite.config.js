import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'
import fs from 'node:fs'
import path from 'node:path'

// Runs the /api handlers inside `npm run dev`, so App Studio works locally
// exactly as it does on Cloudflare Pages (functions/api/[[path]].js).
function localApi() {
  return {
    name: 'local-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url.startsWith('/api/')) return next()
        const url = new URL(req.url, 'http://localhost')
        const file = path.join(server.config.root, `${url.pathname.replace(/\/$/, '')}.js`)
        if (!fs.existsSync(file) || url.pathname.includes('/_lib/')) {
          res.statusCode = 404
          return res.end(JSON.stringify({ error: 'Not found' }))
        }
        let raw = ''
        for await (const chunk of req) raw += chunk
        req.query = Object.fromEntries(url.searchParams)
        req.body = raw ? JSON.parse(raw) : {}
        res.status = (code) => ((res.statusCode = code), res)
        res.json = (data) => {
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(data))
        }
        try {
          const mod = await server.ssrLoadModule(file)
          await mod.default(req, res)
        } catch (e) {
          console.error(e)
          res.statusCode = 500
          res.end(JSON.stringify({ error: e.message }))
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
  // Make server-only secrets from .env available to the local API (never to the browser).
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''))
  // Lets the local API treat localhost as super admin until logins exist. Only set by the dev server.
  if (command === 'serve') process.env.BP_LOCAL_DEV = '1'
  return {
    plugins: [react(), tailwindcss(), localApi()],
    server: { port: 5174 },
  }
})
