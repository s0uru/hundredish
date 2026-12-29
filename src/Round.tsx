import { useEffect, useMemo, useState } from 'react'
import { upTo } from './cards'
import { ROUNDS } from './daily'
import type { Fact } from './daily'
import { pointsFor, verdict } from './game'
import { crowdAges } from './group'
import { stage } from './stage'
import { Stand } from './Stand'
import { useColumns } from './useColumns'
import { Who } from './Who'

const still = matchMedia('(prefers-reduced-motion: reduce)')
/** The cards go down and everyone waits for a moment. */
const PAUSE = 550

type RoundProps = { fact: Fact; number: number; onGuess: (value: number) => void; onNext: () => void }

export function Round({ fact, number, onGuess, onNext }: RoundProps) {
  const columns = useColumns()
  const [guess, setGuess] = useState<number | null>(null)
  /** How much of the answer is shown. It is null while the player is guessing. */
  const [shown, setShown] = useState<number | null>(null)
  const { value } = fact
  const locked = shown !== null
  const done = shown === value
  const points = pointsFor(guess ?? 0, value)

  useEffect(() => {
    stage.code = fact.code
    stage.ages = crowdAges(fact)
  }, [fact])

  useEffect(() => {
    if (!locked) return
    const length = 700 + value * 14
    const begin = performance.now() + PAUSE
    // The browser stops the frames of a hidden page, and then a timer brings the answer
    const finish = setTimeout(() => setShown(value), still.matches ? 0 : PAUSE + length + 50)
    let frame = 0
    function count(now: number) {
      const part = Math.max(0, Math.min(1, (now - begin) / length))
      setShown(Math.round(value * (1 - (1 - part) ** 3)))
      if (part < 1) frame = requestAnimationFrame(count)
    }
    if (!still.matches) frame = requestAnimationFrame(count)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(finish)
    }
  }, [locked, value])

  const cards = useMemo(() => (shown === null ? upTo(guess ?? 0, 'guess') : upTo(shown, 'answer')), [guess, shown])
  const nudge = (by: number) => setGuess(Math.max(0, Math.min(100, (guess ?? 50) + by)))

  function lock() {
    if (guess === null) return
    setShown(0)
    onGuess(guess)
  }

  return (
    <main>
      <section className="board">
        <header>
          <span>Hundredish</span>
          <span>
            Question {number + 1} of {ROUNDS}
          </span>
        </header>
        <Who fact={fact} />
        <h1>How many {fact.ask}?</h1>
        <p className={done ? 'note told' : 'note'}>
          {done && (
            <>
              {fact.note}{' '}
              <a href={fact.url} target="_blank" rel="noreferrer">
                {fact.source}, {fact.year}
              </a>
            </>
          )}
        </p>
      </section>
      <Stand
        cards={cards}
        columns={columns}
        cheer={done && points >= 85}
        flag={locked ? guess! : undefined}
        value={guess}
        onPick={locked ? undefined : setGuess}
      />
      <section className="pitch play">
        <p className={`painted${locked ? ' answer' : ''}${guess === null ? ' empty' : ''}`} aria-live={done ? 'polite' : 'off'}>
          {locked ? shown : (guess ?? '?')}
        </p>
        {locked ? (
          <div className="controls after">
            <p className="verdict" role="status">
              {done && (
                <>
                  {verdict(guess!, value)} <strong>+{points}</strong>
                </>
              )}
            </p>
            {done && (
              <button type="button" className="go" autoFocus onClick={onNext}>
                {number + 1 < ROUNDS ? 'Next question' : 'See your score'}
              </button>
            )}
          </div>
        ) : (
          <div className="controls">
            <button type="button" className="nudge" aria-label="One less" onClick={() => nudge(-1)}>
              −
            </button>
            <button type="button" className="go" disabled={guess === null} onClick={lock}>
              {guess === null ? 'Drag across the crowd' : `Lock in ${guess}`}
            </button>
            <button type="button" className="nudge" aria-label="One more" onClick={() => nudge(1)}>
              +
            </button>
          </div>
        )}
      </section>
    </main>
  )
}
