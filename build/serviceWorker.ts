import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite'

/** De las fuentes solo hace falta el alfabeto latino; el resto se pide si aparece algún carácter. */
const isNeeded = (file: string) => !file.endsWith('.woff2') || file.includes('-latin-wght')

/** Escribe en dist/sw.js los archivos de esta versión, para que la app funcione sin conexión. */
export function serviceWorker(): Plugin {
  let outDir = 'dist'
  return {
    name: 'gymtrack-service-worker',
    apply: 'build',
    configResolved: (config) => void (outDir = config.build.outDir),
    closeBundle() {
      const list = (dir: string) => readdirSync(join(outDir, dir)).map((name) => `${dir}/${name}`).sort()
      const hash = (files: string[]) => {
        const sum = createHash('sha256')
        for (const file of files) sum.update(file).update(readFileSync(join(outDir, file)))
        return sum.digest('hex').slice(0, 12)
      }
      const files = [
        'index.html',
        'manifest.webmanifest',
        'icon.svg',
        ...list('icons'),
        ...list('assets').filter(isNeeded),
      ]
      const images = list('exercises')
      const build = { version: hash(files), imagesVersion: hash(images), files, images }

      const path = join(outDir, 'sw.js')
      const source = readFileSync(path, 'utf8')
      const line = 'const BUILD = null'
      if (!source.includes(line)) throw new Error('No se encuentra BUILD en sw.js')
      writeFileSync(path, source.replace(line, () => `const BUILD = ${JSON.stringify(build)}`))
    },
  }
}
