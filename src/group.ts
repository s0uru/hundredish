import type { Fact } from './daily'

/** Child, young, middle-aged and older. */
export const AGES = [
  [0, 14],
  [15, 34],
  [35, 64],
  [65, 120],
]

/** Which of the four ages a question is about, or null when it is not about age. */
export function agesOf({ who }: Pick<Fact, 'who'>): boolean[] | null {
  if (who === 'people') return AGES.map(() => true)
  const [, from, to] = who.match(/aged (\d+) (?:to (\d+)|and over)/) ?? []
  if (!from) return null
  return AGES.map(([first, last]) => last >= Number(from) && first <= Number(to ?? 120))
}

export function placeName({ place }: Pick<Fact, 'place'>): string {
  if (place === 'around the world') return 'The whole world'
  if (place === 'in the EU') return 'European Union'
  const name = place.replace(/^in /, '')
  return name[0].toUpperCase() + name.slice(1)
}

export const groupName = ({ who }: Pick<Fact, 'who'>) => `100 ${who}${who === 'people' ? ' of all ages' : ''}`

/**
 * The ages of the people who sit in the stand. When the question itself is about age, everyone
 * looks the same age, so that nobody can count the answer.
 */
export function crowdAges(fact: Pick<Fact, 'who' | 'topic'>): number[] {
  if (['children', 'over-65'].includes(fact.topic)) return [1]
  return (agesOf(fact) ?? [false, true, true, false]).flatMap((there, age) => (there ? [age] : []))
}
