import { useEffect, useState } from 'react'

const FILES = import.meta.glob<string>(
  '/node_modules/flag-icons/flags/4x3/{eu,at,be,bg,cy,cz,de,dk,ee,gr,es,fi,fr,hr,hu,ie,it,lt,lu,lv,mt,nl,pl,pt,ro,se,si,sk,jp,us,in,ng,br,eg,au}.svg',
  { query: '?raw', import: 'default' },
)

/** The whole world has no flag, so it gets a globe. */
const WORLD = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480"><path fill="#0b2a6b" d="M0 0h640v480H0z"/><circle cx="320" cy="240" r="180" fill="#3fa7ff"/><path fill="#4fd87a" d="M190 140q60-60 130-50l-20 60-50 20 10 50-60 20-40-30zM300 250l70 20-10 60-50 70-30-60zM390 100l70 60 30 90-60 20-40-60-40-30zM430 310l40 10-40 50z"/></svg>`

/** The colors of the clothes, the lights and the garland. The first one is the most common. */
const COLORS: Record<string, string[]> = {
  eu: ['#3d74ff', '#ffd21f'], at: ['#ff3b4a', '#ffffff'], be: ['#ffd21f', '#ff3b4a', '#3a3540'],
  bg: ['#ffffff', '#1fc47c', '#ff3b4a'], cy: ['#ffffff', '#ff9c2e', '#4f9a4a'], cz: ['#ffffff', '#ff3b4a', '#3d74ff'],
  de: ['#ffcf24', '#ff3b4a', '#3a3540'], dk: ['#ff3b4a', '#ffffff'], ee: ['#3f9cff', '#ffffff', '#3a3540'],
  gr: ['#3f8dff', '#ffffff'], es: ['#ff3b4a', '#ffd21f'], fi: ['#ffffff', '#3d74ff'],
  fr: ['#3d74ff', '#ffffff', '#ff3b4a'], hr: ['#ff3b4a', '#ffffff', '#3d74ff'], hu: ['#ff3b4a', '#ffffff', '#2fb566'],
  ie: ['#25c46b', '#ffffff', '#ff9c2e'], it: ['#25b45e', '#ffffff', '#ff3b4a'], lt: ['#ffd21f', '#1fae5b', '#ff3b4a'],
  lu: ['#ff3b4a', '#ffffff', '#45c3ff'], lv: ['#b8324a', '#ffffff'], mt: ['#ffffff', '#ff3b4a'],
  nl: ['#ff8a1f', '#ffffff', '#3d74ff'], pl: ['#ffffff', '#ff3b5c'], pt: ['#ff3b4a', '#1fae5b', '#ffd21f'],
  ro: ['#ffd21f', '#3d74ff', '#ff3b4a'], se: ['#ffd21f', '#2f8fe0'], si: ['#ffffff', '#3d74ff', '#ff3b4a'],
  sk: ['#3d74ff', '#ffffff', '#ff3b4a'], jp: ['#ffffff', '#ff3b5c'], us: ['#ff3b4a', '#ffffff', '#3d74ff'],
  in: ['#ff9c2e', '#ffffff', '#25b45e'], ng: ['#1fc46b', '#ffffff'], br: ['#ffe01f', '#1fb45b', '#3d74ff'],
  eg: ['#ff3b4a', '#ffffff', '#3a3540'], au: ['#ffd21f', '#1f9e5b'],
}
const MIXED = ['#ffffff', '#ff7ba5', '#45d0ac', '#ff9d4d', '#a78bfa', '#6cc8ff', '#ffd76a', '#ff5566']

export const colorsOf = (code: string) => COLORS[code] ?? MIXED

const loaded = new Map<string, Promise<string>>()

/** The flag as a picture address. It gets a size, because Firefox cannot paint a picture without one. */
export function flagUrl(code: string): Promise<string> {
  if (!loaded.has(code)) {
    const file = FILES[`/node_modules/flag-icons/flags/4x3/${code}.svg`]
    loaded.set(
      code,
      (file ? file() : Promise.resolve(WORLD)).then(
        (svg) => `data:image/svg+xml,${encodeURIComponent(svg.replace('<svg', '<svg width="160" height="120"'))}`,
      ),
    )
  }
  return loaded.get(code)!
}

export function useFlag(code: string): string | undefined {
  const [flag, setFlag] = useState<{ code: string; url: string }>()
  useEffect(() => {
    let current = true
    flagUrl(code).then(
      (url) => current && setFlag({ code, url }),
      () => {},
    )
    return () => {
      current = false
    }
  }, [code])
  return flag?.code === code ? flag.url : undefined
}
