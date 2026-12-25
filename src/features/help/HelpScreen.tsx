import { useState } from 'react'
import { ChevronDown, Search } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { plain } from '@/lib/text'
import { BackButton } from '@/ui/Page'
import { Questions } from './HelpTopic'
import { TOPICS } from './topics'

/** Desde dónde se abre: a qué pantalla vuelve y qué temas enseña primero. */
const FROM: Record<string, { back: string; topics: string[] }> = {
  empezar: { back: '/', topics: ['empezar', 'entreno'] },
  entrenar: { back: '/entrenar', topics: ['entrenar', 'entreno'] },
  comida: { back: '/dietas', topics: ['comida'] },
  progreso: { back: '/progreso', topics: ['progreso'] },
}

export default function HelpScreen() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const from = FROM[params.get('de') ?? ''] ?? { back: '/perfil', topics: [] }
  const [query, setQuery] = useState('')

  const words = plain(query).split(/\s+/).filter(Boolean)
  const place = (id: string) => (from.topics.includes(id) ? from.topics.indexOf(id) : TOPICS.length)
  const topics = TOPICS.toSorted((a, b) => place(a.id) - place(b.id))
    .map((t) => ({ ...t, items: t.items.filter((item) => words.every((w) => plain(item.join(' ')).includes(w))) }))
    .filter((t) => t.items.length > 0)

  return (
    <main className="enter mx-auto w-full max-w-lg px-5 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-12">
      <BackButton to={from.back} />
      <h1 className="mt-1 mb-5 text-2xl font-bold tracking-tight">Ayuda</h1>
      <div className="relative">
        <Search size={20} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted" aria-hidden />
        <input
          type="search"
          aria-label="Buscar en la ayuda"
          placeholder="¿Qué quieres saber?"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="min-h-12 w-full rounded-xl border border-control bg-surface pr-4 pl-11 text-base placeholder:text-muted"
        />
      </div>
      <p role="status" className="mt-4 text-muted empty:hidden">
        {topics.length === 0 && 'No hay nada sobre eso. Prueba con otra palabra.'}
      </p>
      <div className="mt-5 space-y-3">
        {topics.map((t, i) => {
          // Al buscar se abre todo lo encontrado; si no, solo el tema de la pantalla de la que se viene.
          const open = words.length > 0 || (i === 0 && from.topics.length > 0)
          return (
            <details key={`${t.id}-${open}`} open={open} className="group/tema rounded-2xl bg-surface px-5">
              <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 [&::-webkit-details-marker]:hidden">
                <h2 className="flex-1 text-lg font-semibold">{t.title}</h2>
                <ChevronDown size={22} className="shrink-0 text-muted transition-transform group-open/tema:rotate-180" aria-hidden />
              </summary>
              <Questions items={t.items} />
            </details>
          )
        })}
      </div>
      <button type="button" onClick={() => navigate('/entrenar?ver=ejercicios')} className="mt-6 min-h-12 w-full rounded-xl bg-raised font-semibold">
        Ver cómo se hace un ejercicio
      </button>
    </main>
  )
}
