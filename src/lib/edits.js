// What is being edited right now: the app pages and the settings, each with the changes that customers
// don't see yet. Used by the pages themselves and by the menu, which marks what is not published.
import { useMemo } from 'react'
import { SETTINGS, pagesOf } from '../config/menu'
import { withControlDefaults } from '../shared/appControls'
import { withPageDefaults } from '../shared/pages'
import { useAppSettings, useLayoutHistory } from './queries'
import { useUnsaved } from './unsaved'

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

export const layoutOf = (saved) => structuredClone({ home: { sections: saved.home.sections }, pages: withPageDefaults(saved.pages) })

// Everything the settings sections edit. The page layouts are published on their own.
const settingsOf = ({ home: _home, pages: _pages, banner: _banner, ...settings }) => settings
const restoreSettings = (kept) => ({ ...kept, ...withControlDefaults(kept) })

export function useLayoutEdits() {
  const { data, isLoading } = useAppSettings()
  const { data: history, isLoading: historyLoading, isError: historyError } = useLayoutHistory()
  const published = useMemo(() => (data?.config ? layoutOf(data.config) : undefined), [data])
  // Open the draft when there is one, else what customers see now.
  const start = useMemo(() => (historyLoading ? undefined : history?.draft ? layoutOf(history.draft.layout) : published), [history, historyLoading, published])
  const edits = useUnsaved('builder', start, layoutOf)
  const layout = edits.value
  const { changed, deleted } = useMemo(() => {
    if (!layout || !published) return { changed: [], deleted: [] }
    const before = pagesOf(published)
    const now = pagesOf(layout)
    return {
      changed: now.filter((p) => {
        const old = before.find((x) => x.id === p.id)
        return !old || !same([old.label, old.sections], [p.label, p.sections])
      }),
      deleted: before.filter((p) => !now.some((x) => x.id === p.id)),
    }
  }, [layout, published])
  const differs = useMemo(() => !!layout && !same(layout, published), [layout, published])
  return { ...edits, data, history, historyError, loading: isLoading || historyLoading || !layout, published, differs, changed, deleted }
}

export function useSettingsEdits() {
  const { data, isLoading } = useAppSettings()
  const published = useMemo(() => (data?.config ? settingsOf(data.config) : undefined), [data])
  const edits = useUnsaved('settings', published, restoreSettings)
  const cfg = edits.value
  const changed = useMemo(() => (cfg && published ? SETTINGS.filter((s) => !same(s.part(cfg), s.part(published))) : []), [cfg, published])
  return { ...edits, data, loading: isLoading || !cfg, changed }
}
