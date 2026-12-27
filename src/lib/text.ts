/** Sin tildes ni mayúsculas, para buscar. */
export const plain = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

/** Si están todas las palabras, en cualquier orden. Vale el plural de algo escrito en singular. `text` ya va sin tildes. */
export const hasWords = (text: string, query: string) =>
  plain(query)
    .split(/\s+/)
    .filter(Boolean)
    .every(
      (word) =>
        text.includes(word) ||
        (word.length > 2 && word.endsWith('s') && text.includes(word.slice(0, -1))) ||
        (word.length > 4 && word.endsWith('es') && text.includes(word.slice(0, -2))),
    )
