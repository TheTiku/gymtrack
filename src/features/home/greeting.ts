import type { Streak } from '@/features/progress/stats'

const PHRASES = {
  morning: ['Empieza el día sumando.', 'Buen momento para moverse.', 'Hoy toca ganar terreno.'],
  afternoon: ['Aún queda día para entrenar.', 'Una sesión más, un paso más.', 'Hazle hueco a tu entreno.'],
  night: ['Cierra el día con buen trabajo.', 'Entrenar o descansar: ambos cuentan.', 'Mañana agradecerás lo de hoy.'],
}

/** Frase según la racha; null si aún no hay racha que contar. */
function streakPhrase({ current, trainedThisWeek }: Streak) {
  if (current < 2) return null
  return trainedThisWeek
    ? `Llevas ${current} semanas seguidas entrenando.`
    : `Entrena esta semana y serán ${current + 1} seguidas.`
}

/** Saludo según la hora y la racha. La frase cambia cada día, pero no en cada visita. */
export function greeting(name: string, streak: Streak, now = new Date()) {
  const hour = now.getHours()
  const part = hour >= 6 && hour < 13 ? 'morning' : hour >= 13 && hour < 21 ? 'afternoon' : 'night'
  const hello = { morning: 'Buenos días', afternoon: 'Buenas tardes', night: 'Buenas noches' }[part]
  const byStreak = streakPhrase(streak)
  // Con racha, un día se habla de ella y al siguiente no.
  const options = byStreak && now.getDate() % 2 === 0 ? [byStreak] : PHRASES[part]
  return {
    title: name ? `${hello}, ${name}` : hello,
    phrase: options[now.getDate() % options.length]!,
  }
}
