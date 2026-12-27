// The Google reviews section: which shop on Google Maps, and a look at its reviews.
import { useState } from 'react'
import { MapPin, Search, Star } from 'lucide-react'
import { Field } from '../Field'
import { findShops, useReviews } from '../../lib/queries'

const button = 'flex items-center justify-center gap-1.5 rounded-xl border border-black/10 bg-white px-3 py-2 text-[12px] font-medium hover:bg-panel disabled:opacity-50'

export default function ReviewsEditor({ s, update }) {
  return (
    <div className="flex flex-col gap-3">
      <Field label="Section title"><input className="input" maxLength={40} value={s.title} onChange={(e) => update({ title: e.target.value })} /></Field>
      {s.placeId ? <Shop key={s.placeId} s={s} update={update} /> : <ShopSearch update={update} />}
      <p className="text-[12px] text-neutral-500">
        Google gives the app up to 5 reviews per shop, and the app leaves out those below 4 stars. For another branch, add this section again.
        Google asks for the note under the reviews that says only 4 and 5 star ones are shown.
      </p>
    </div>
  )
}

function ShopSearch({ update }) {
  const [q, setQ] = useState('Black Petals Flowers')
  const [state, setState] = useState({})
  const search = async (e) => {
    e.preventDefault()
    setState({ busy: true })
    try {
      setState({ shops: (await findShops(q)).places })
    } catch (err) {
      setState({ error: err.message })
    }
  }
  return (
    <>
      <form onSubmit={search} className="flex items-end gap-2">
        <div className="min-w-0 flex-1"><Field label="Your shop on Google Maps"><input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Shop name and area" /></Field></div>
        <button className={button} disabled={state.busy || !q.trim()}><Search size={13} /> {state.busy ? 'Searching…' : 'Search'}</button>
      </form>
      {state.error && <p role="alert" className="text-[12px] text-rose-700">{state.error}</p>}
      {state.shops?.length === 0 && <p className="text-[12px] text-neutral-500">Nothing found. Try the name exactly as it is on Google Maps.</p>}
      {state.shops?.map((p) => (
        <button key={p.id} onClick={() => update({ placeId: p.id, placeName: p.name })} className="flex items-center gap-2.5 rounded-xl border border-black/5 bg-panel/60 px-3 py-2 text-left hover:border-ink">
          <MapPin size={14} className="shrink-0" />
          <span className="min-w-0"><span className="block text-[13px] font-medium">{p.name}</span><span className="block text-[11px] text-neutral-500">{p.address}</span></span>
        </button>
      ))}
    </>
  )
}

function Shop({ s, update }) {
  const { data, error, isFetching, refetch } = useReviews(s.placeId)
  return (
    <>
      <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-black/5 bg-panel/60 px-3 py-2">
        <MapPin size={14} className="shrink-0" />
        <span className="min-w-0 flex-1 text-[13px] font-medium">{s.placeName}</span>
        <button className={button} onClick={() => update({ placeId: '', placeName: '' })}>Change</button>
        <button className={button} disabled={isFetching} onClick={() => refetch()}><Star size={13} /> {isFetching ? 'Loading…' : 'Show its reviews'}</button>
      </div>
      {error && <p role="alert" className="text-[12px] text-rose-700">{error.message}</p>}
      {data && (
        <p className="text-[12px]">
          {data.reviews.length ? `Customers will see ${data.reviews.length} of the reviews Google gives for this shop.` : 'None of the reviews Google gives for this shop has 4 or 5 stars, so the app hides this section.'}
        </p>
      )}
    </>
  )
}
