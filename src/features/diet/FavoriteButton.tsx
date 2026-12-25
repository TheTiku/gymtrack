import { Star } from 'lucide-react'
import { useAccount } from '@/app/account'
import { isFavorite, toggleFavorite, type EatenItem } from './log'

export function FavoriteButton({ item }: { item: EatenItem }) {
  const { owner, profile } = useAccount()
  const saved = isFavorite(profile.favoriteFoods, item)
  return (
    <button
      type="button"
      aria-label={`Favorita: ${item.name}`}
      aria-pressed={saved}
      onClick={() => void toggleFavorite(owner, item)}
      className={`grid size-12 shrink-0 place-items-center rounded-full transition active:scale-90 ${saved ? 'text-accent-ink' : 'text-muted'}`}
    >
      <Star size={22} fill={saved ? 'currentColor' : 'none'} aria-hidden />
    </button>
  )
}
