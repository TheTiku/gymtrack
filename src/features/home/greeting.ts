/** Saludo según la hora. */
export function greeting(name: string, now = new Date()) {
  const hour = now.getHours()
  const hello = hour >= 6 && hour < 13 ? 'Buenos días' : hour >= 13 && hour < 21 ? 'Buenas tardes' : 'Buenas noches'
  return name ? `${hello}, ${name}` : hello
}
