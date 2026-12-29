import { useSyncExternalStore } from 'react'

const wide = matchMedia('(min-width: 700px)')

function subscribe(update: () => void) {
  wide.addEventListener('change', update)
  return () => wide.removeEventListener('change', update)
}

/** Long rows on computers, a square on phones. */
export const useColumns = () => (useSyncExternalStore(subscribe, () => wide.matches) ? 20 : 10)
