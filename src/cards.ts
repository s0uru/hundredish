/** The color of the card a fan holds up, or null while it is down. */
export type Card = 'guess' | 'answer' | null

/** The fans fill the stand column by column, so the place on the stand is the number. */
export const COUNT = 100

export const upTo = (count: number, card: Card): Card[] =>
  Array.from({ length: COUNT }, (_, index) => (index < count ? card : null))

// Three columns and five rows per sign
const SIGNS: Record<string, string> = {
  '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111',
  '4': '101101111001001', '5': '111100111001111', '6': '111100111101111', '7': '111001010010010',
  '8': '111101111101111', '9': '111101111001111', H: '101101111101101', E: '111100111100111',
  L: '100100100100111', O: '111101101101111', I: '111010010010111',
}

/** Writes a short text with the cards, like fans in a real stadium. */
export function spell(text: string, columns: number): Card[] {
  const rows = COUNT / columns
  // Without space for gaps, the change of color separates the signs
  const step = text.length * 4 - 1 <= columns ? 4 : 3
  const left = Math.floor((columns - (text.length * step - (step - 3))) / 2)
  const cards = upTo(0, null)
  ;[...text].forEach((sign, place) => {
    for (let row = 0; row < rows; row++) {
      for (let x = 0; x < 3; x++) {
        if (SIGNS[sign][Math.floor((row * 5) / rows) * 3 + x] !== '1') continue
        cards[(left + place * step + x) * rows + (rows - 1 - row)] = place % 2 ? 'answer' : 'guess'
      }
    }
  })
  return cards
}
