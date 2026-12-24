import { Timer, Trophy } from 'lucide-react'
import { createStore } from '@/lib/store'

interface BannerContent {
  icon: 'record' | 'rest'
  title: string
  text?: string
}

const store = createStore<{ banner: (BannerContent & { key: number }) | null }>({ banner: null })
let timer: ReturnType<typeof setTimeout>

/** Mensaje breve en la parte superior, que desaparece solo. */
export function showBanner(banner: BannerContent) {
  clearTimeout(timer)
  store.set({ banner: { ...banner, key: Date.now() } })
  timer = setTimeout(() => store.set({ banner: null }), 5000)
}

export function BannerHost() {
  const { banner } = store.use()
  const Icon = banner?.icon === 'record' ? Trophy : Timer
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 top-0 z-20 mx-auto max-w-lg px-3 pt-[calc(0.75rem+env(safe-area-inset-top))]"
    >
      {banner && (
        <div key={banner.key} className="banner flex items-center gap-3.5 rounded-2xl bg-accent px-4 py-3.5 text-on-accent">
          <Icon size={26} className={banner.icon === 'record' ? 'trophy' : ''} aria-hidden />
          <div className="min-w-0">
            <p className="font-bold">{banner.title}</p>
            {banner.text && <p className="text-sm">{banner.text}</p>}
          </div>
        </div>
      )}
    </div>
  )
}
