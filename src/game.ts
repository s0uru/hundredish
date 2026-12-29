import { ROUNDS } from './daily'
import type { Fact } from './daily'

export const MAX_SCORE = ROUNDS * 100

/** Every person too many or too few costs 3 points. */
export const pointsFor = (guess: number, value: number) => Math.max(0, 100 - 3 * Math.abs(guess - value))

export const scoreOf = (facts: Fact[], guesses: number[]) =>
  guesses.reduce((sum, guess, index) => sum + pointsFor(guess, facts[index].value), 0)

export function verdict(guess: number, value: number): string {
  const off = Math.abs(guess - value)
  if (off === 0) return 'Spot on!'
  return `${off} too ${guess > value ? 'many' : 'few'}`
}
