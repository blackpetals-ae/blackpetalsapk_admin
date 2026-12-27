// The colour of the app's side menu, with a picture of the menu as it is now.
import { ColourChoice } from './ButtonSettings'
import { drawButton, tooLightOnWhite } from '../shared/buttons'

const DARK = '#1c0d15'

export default function SideMenuLook({ cfg, set }) {
  const { color } = cfg.sideMenu
  return (
    <section className="card grid min-w-0 gap-5 p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="flex min-w-0 flex-col gap-2">
        <h2 className="text-[14px] font-medium">Colour of the side menu</h2>
        <ColourChoice label="Side menu colour" value={color} onChange={(c) => set('sideMenu', { color: c })} />
        <p className="text-[12px] text-neutral-500">Used for the top of the menu, the chosen item, the tags and “Sign in”. The logo turns white or black so it stays easy to see.</p>
        {tooLightOnWhite(color) && <p className="text-[12px] text-amber-800">This colour is light, so the words on the white part of the menu stay black.</p>}
      </div>
      <div className="flex min-w-0 flex-col gap-1.5">
        <span className="text-[12px] text-neutral-500">How it looks on a phone</span>
        <MenuPicture cfg={cfg} />
      </div>
    </section>
  )
}

// Same measurements as the app's menu, at about three quarters of the size.
function MenuPicture({ cfg }) {
  const { fill, ink } = drawButton({ size: 100, shape: 'round', color: cfg.sideMenu.color })
  const accent = tooLightOnWhite(fill) ? DARK : fill
  const items = cfg.menu.filter((m) => m.enabled && (m.id === 'home' || m.link.type !== 'none')).slice(0, 5)
  return (
    <div className="mx-auto w-[276px] max-w-full overflow-hidden rounded-xl border border-black/5 bg-neutral-400">
      <div className="w-[72%] overflow-hidden rounded-r-2xl bg-white pb-2">
        <div className="px-3.5 pb-2.5 pt-3.5" style={{ background: fill, color: ink }}>
          <img src="/app-logo.png" alt="" className="h-11 w-auto" style={{ filter: ink === DARK ? 'brightness(0)' : 'brightness(0) invert(1)' }} />
          <div className="mt-1 truncate text-[12px] font-extrabold">{cfg.brand.appName}</div>
          {cfg.brand.drawerTagline && <div className="text-[9px] opacity-85">{cfg.brand.drawerTagline}</div>}
        </div>
        <div className="p-1.5">
          {items.map((m) => (
            <div key={m.id} className="flex items-center gap-2 rounded-lg px-2 py-2 text-[10.5px] font-semibold" style={m.id === 'home' ? { background: `${accent}14`, color: accent } : { color: DARK }}>
              <span className="min-w-0 flex-1 truncate">{m.label}</span>
              {m.badge && <span className="rounded-full px-1.5 py-0.5 text-[7px] font-extrabold" style={{ background: fill, color: ink }}>{m.badge}</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
