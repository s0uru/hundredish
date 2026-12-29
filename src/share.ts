import type { Fact } from './daily'
import { MAX_SCORE, scoreOf } from './game'

/** One sign per question: how close the guess was, without giving away the answer. */
export function shareText(day: number, facts: Fact[], guesses: number[]): string {
  const signs = guesses.map((guess, index) => {
    const off = Math.abs(guess - facts[index].value)
    return off <= 2 ? '🎯' : off <= 8 ? '🟩' : off <= 16 ? '🟨' : off <= 32 ? '🟧' : '⬛'
  })
  const lines = [`Hundredish #${day}: ${scoreOf(facts, guesses)}/${MAX_SCORE}`, signs.join('')]
  if (!import.meta.env.DEV) lines.push(location.origin + location.pathname)
  return lines.join('\n')
}

/** Opens the share sheet on phones and copies the text on computers. */
export async function share(text: string): Promise<'shared' | 'copied' | 'failed'> {
  if (matchMedia('(pointer: coarse)').matches && navigator.share) {
    try {
      await navigator.share({ text })
      return 'shared'
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'shared'
    }
  }
  try {
    await navigator.clipboard.writeText(text)
    return 'copied'
  } catch {
    return 'failed'
  }
}
