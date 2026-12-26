// Data hooks for App Studio. They call the portal server; until Shopify is
// connected they fall back to the sample data and mark it `demo: true`.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { api } from './api'
import * as mock from '../data/mock'
import { DEFAULT_APP_CONFIG } from '../shared/appConfig'

// Try the server; if it isn't configured yet, use sample data.
const withDemo = (fn, fallback) => async () => {
  try {
    return { ...(await fn()), demo: false }
  } catch (e) {
    if (e.notConfigured) return { ...fallback(), demo: true }
    throw e
  }
}


export const useDiscounts = () =>
  useQuery({ queryKey: ['discounts'], queryFn: withDemo(() => api('discounts'), () => ({ discounts: mock.discounts })) })

export const useAppSettings = () =>
  useQuery({ queryKey: ['config'], queryFn: withDemo(() => api('config'), () => ({ config: DEFAULT_APP_CONFIG, saved: false })) })

// The App builder's saved draft and earlier versions.
export const useLayoutHistory = () =>
  useQuery({ queryKey: ['layout'], queryFn: withDemo(() => api('layout'), () => ({ draft: null, versions: [] })) })

export const loadVersion = (id) => api(`layout?version=${encodeURIComponent(id)}`)

// Shopify collections for the App builder pickers (rarely change, so cached for 5 minutes).

export const useCollections = () =>
  useQuery({ queryKey: ['collections'], staleTime: 300_000, queryFn: withDemo(() => api('collections'), () => ({ collections: mock.collections })) })

// Mutations: show a toast, refresh the affected lists. In demo mode explain why nothing saved.
function useAction(fn, { invalidate, success }) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: (result) => {
      toast.success(success)
      if (result?.historyFailed) toast.error('Published, but this version could not be added to the history.')
      invalidate.forEach((k) => qc.invalidateQueries({ queryKey: [k] }))
    },
    onError: (e) => toast.error(e.notConfigured ? 'Demo mode — connect Shopify to save changes.' : e.message),
  })
}

export const useSaveAppSettings = () =>
  useAction((config) => api('config', { method: 'PUT', body: { config } }), { invalidate: ['config'], success: 'Saved — the app shows it next time it opens' })

export const usePublishLayout = () =>
  useAction((layout) => api('layout', { method: 'PUT', body: { layout } }), { invalidate: ['config', 'layout'], success: 'Published — the app shows it next time it opens' })

export const useSaveDraft = () =>
  useAction((layout) => api('layout', { method: 'PUT', body: { layout, draft: true } }), { invalidate: ['layout'], success: 'Draft saved. Customers don’t see it yet.' })

export const useDeleteDraft = () => useAction(() => api('layout', { method: 'DELETE' }), { invalidate: ['layout'], success: 'Draft deleted' })

// Upload an image file to Shopify Files and get its link back.
export async function uploadImage(file) {
  if (file.size > 5 * 1024 * 1024) throw new Error('Images must be 5 MB or smaller')
  const data = await new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(String(r.result).split(',')[1])
    r.onerror = () => reject(new Error("Couldn't read that file"))
    r.readAsDataURL(file)
  })
  return api('upload', { method: 'POST', body: { filename: file.name, mimeType: file.type, data } })
}
