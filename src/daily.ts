import FACTS from './facts.json'

export type Fact = (typeof FACTS)[number]

export const ROUNDS = 7

const DAY = 864e5
/** The day of game number 1. */
const FIRST_DAY = Date.UTC(2026, 11, 29) / DAY
/** How many days pass before a question can come back. */
const CYCLE = Math.floor(FACTS.length / ROUNDS)

/** The number of today's game. It changes at midnight on the clock of the player. */
export function today(): number {
  const now = new Date()
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY - FIRST_DAY + 1
}

export function untilTomorrow(): number {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() - now.getTime()
}

/**
 * The same questions for everyone on that day, each about another topic. Changing facts.json
 * changes the questions of every day.
 */
export function factsOf(day: number): Fact[] {
  const cycle = Math.floor((day - 1) / CYCLE)
  const random = seeded(cycle + 1)
  const topics = new Map<string, Fact[]>()
  for (const fact of shuffle(FACTS, random)) {
    topics.set(fact.topic, [...(topics.get(fact.topic) ?? []), fact])
  }
  let picked: Fact[] = []
  for (let left = day - 1 - cycle * CYCLE; left >= 0; left--) {
    // The topics with the most questions left go first, so that no day runs out of topics
    const next = shuffle([...topics.values()], random)
      .sort((a, b) => b.length - a.length)
      .slice(0, ROUNDS)
    picked = next.map((facts) => facts.pop()!)
  }
  return picked
}

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

/** Random numbers that are the same on every computer (mulberry32). */
export function seeded(seed: number): () => number {
  let state = Math.imul(seed, 0x9e3779b9)
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let value = Math.imul(state ^ (state >>> 15), 1 | state)
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value
    return ((value ^ (value >>> 14)) >>> 0) / 2 ** 32
  }
}
