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

// Google reviews. Google charges for each look, so both wait until the admin asks.
export const findShops = (q) => api(`places?q=${encodeURIComponent(q)}`)

export const useReviews = (placeId) =>
  useQuery({ queryKey: ['reviews', placeId], enabled: false, retry: false, staleTime: Infinity, queryFn: () => api(`reviews?place=${encodeURIComponent(placeId)}`) })

// Mutations: show a toast, refresh the affected lists. In demo mode explain why nothing saved.
// `apply` puts what was sent in the cache, so pages show it before the refresh is back.
// `onSaved` runs even when the page that started the save is no longer open.
function useAction(fn, { invalidate, success, apply, onSaved }) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: (result, sent) => {
      apply?.(qc, sent, result)
      onSaved?.(sent)
      toast.success(success)
      if (result?.historyFailed) toast.error('Published, but this version could not be added to the history.')
      invalidate.forEach((k) => qc.invalidateQueries({ queryKey: [k] }))
    },
    onError: (e) => toast.error(e.notConfigured ? 'Demo mode — connect Shopify to save changes.' : e.message),
  })
}

const patchConfig = (qc, patch) => qc.setQueryData(['config'], (old) => old && { ...old, config: { ...old.config, ...patch } })
const setDraft = (qc, draft) => qc.setQueryData(['layout'], (old) => old && { ...old, draft })

export const useSaveAppSettings = (onSaved) =>
  useAction((config) => api('config', { method: 'PUT', body: { config } }), { invalidate: ['config'], success: 'Published. The app shows it next time it opens.', apply: patchConfig, onSaved })

export const usePublishLayout = (onSaved) =>
  useAction((layout) => api('layout', { method: 'PUT', body: { layout } }), {
    invalidate: ['config', 'layout'],
    success: 'Published. The app shows it next time it opens.',
    apply: (qc, layout) => {
      patchConfig(qc, layout)
      setDraft(qc, null)
    },
    onSaved,
  })

export const useSaveDraft = (onSaved) =>
  useAction((layout) => api('layout', { method: 'PUT', body: { layout, draft: true } }), {
    invalidate: ['layout'],
    success: 'Draft saved. Customers don’t see it yet.',
    apply: (qc, layout, { at }) => setDraft(qc, { layout, at }),
    onSaved,
  })

export const useDeleteDraft = (onSaved) =>
  useAction(() => api('layout', { method: 'DELETE' }), { invalidate: ['layout'], success: 'Draft deleted', apply: (qc) => setDraft(qc, null), onSaved })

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
