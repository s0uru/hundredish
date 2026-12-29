import type { Card } from './cards'

/** What the game tells the painted stadium. The stadium reads it before every frame. */
export const stage = {
  cards: [] as Card[],
  columns: 20,
  /** The place that the crowd comes from, as the name of its flag. */
  code: 'world',
  /** Which ages sit in the stand, as places in AGES. */
  ages: [1, 2, 3],
  /** When the crowd began to celebrate, in milliseconds of performance.now(). */
  cheer: -Infinity,
}

/** The size of the stand in its own units: a seat is 40 wide. */
export function standSize(columns: number) {
  const rows = 100 / columns
  const rise = rows > 5 ? 36 : 44
  return { rows, rise, width: columns * 40, height: rows * rise + 34 }
}
