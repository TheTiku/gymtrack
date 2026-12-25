import { isIOS } from '@/lib/pwa'

/** Entrega un archivo al usuario. En iPhone, con el menú de compartir: allí las descargas de una app instalada fallan. */
export async function saveFile(name: string, content: BlobPart, type: string) {
  const file = new File([content], name, { type })
  if (isIOS() && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] })
    } catch (error) {
      if ((error as Error).name !== 'AbortError') throw error // cancelar no es un fallo
    }
    return
  }
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
