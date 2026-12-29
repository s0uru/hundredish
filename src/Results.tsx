import { useEffect, useMemo, useState } from 'react'
import type { CSSProperties } from 'react'
import { spell } from './cards'
import { today, untilTomorrow } from './daily'
import type { Fact } from './daily'
import { MAX_SCORE, pointsFor, scoreOf } from './game'
import type { Stats } from './record'
import { share, shareText } from './share'
import { useFlag } from './flags'
import { stage } from './stage'
import { Stand } from './Stand'
import { useColumns } from './useColumns'

const SHARE_TEXT = { idle: 'Share your score', shared: 'Share your score', copied: 'Copied!', failed: 'Could not copy' }

type ResultsProps = {
  day: number
  facts: Fact[]
  guesses: number[]
  stats: Stats
  onNewDay: () => void
  onReplay: () => void
}

export function Results({ day, facts, guesses, stats, onNewDay, onReplay }: ResultsProps) {
  const columns = useColumns()
  const score = scoreOf(facts, guesses)
  const cards = useMemo(() => spell(String(score), columns), [score, columns])
  const [shared, setShared] = useState<keyof typeof SHARE_TEXT>('idle')

  useEffect(() => {
    stage.code = 'world'
    stage.ages = [0, 1, 2, 3]
  }, [])

  return (
    <main className="results">
      <section className="board">
        <header>
          <span>Hundredish</span>
          <span>Game #{day}</span>
        </header>
        <h1>
          {score} of {MAX_SCORE} points
        </h1>
        <dl>
          {(
            [
              ['Streak', stats.streak],
              ['Played', stats.played],
              ['Best', stats.best],
            ] as const
          ).map(([name, value]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <Stand cards={cards} columns={columns} cheer={score >= MAX_SCORE * 0.8} />
      <section className="pitch">
        <button type="button" className="go" onClick={async () => setShared(await share(shareText(day, facts, guesses)))}>
          <span aria-live="polite">{SHARE_TEXT[shared]}</span>
        </button>
        <Next day={day} onNewDay={onNewDay} onReplay={onReplay} />
        <ol className="answers">
          {facts.map((fact, index) => (
            <li key={fact.id}>
              <SmallFlag code={fact.code} />
              <p>
                <strong>{fact.value}</strong> of 100 {fact.who} {fact.place} {fact.ask}
              </p>
              <span className="won">+{pointsFor(guesses[index], fact.value)}</span>
              <div
                className="track"
                role="img"
                aria-label={`You said ${guesses[index]}, the answer is ${fact.value}`}
                style={{ '--guess-at': `${guesses[index]}%`, '--answer-at': `${fact.value}%` } as CSSProperties}
              >
                <i />
              </div>
              <small>You said {guesses[index]}</small>
            </li>
          ))}
        </ol>
      </section>
    </main>
  )
}

function SmallFlag({ code }: { code: string }) {
  const flag = useFlag(code)
  return <span className="flag-frame">{flag && <img src={flag} alt="" />}</span>
}

/** Counts down to the next questions, then lets the player start them. */
function Next({ day, onNewDay, onReplay }: Pick<ResultsProps, 'day' | 'onNewDay' | 'onReplay'>) {
  const [left, setLeft] = useState(untilTomorrow)

  useEffect(() => {
    const timer = setInterval(() => setLeft(untilTomorrow()), 1000)
    return () => clearInterval(timer)
  }, [])

  if (today() !== day) {
    return (
      <button type="button" className="plain" onClick={onNewDay}>
        Play today's questions
      </button>
    )
  }
  const seconds = Math.floor(left / 1000)
  const time = [seconds / 3600, (seconds / 60) % 60, seconds % 60]
    .map((part) => String(Math.floor(part)).padStart(2, '0'))
    .join(':')
  return (
    <p>
      Next questions in <time>{time}</time>
      {/* Only on the own computer, for trying changes: players get one game a day */}
      {import.meta.env.DEV && (
        <button type="button" className="plain" onClick={onReplay}>
          Play again (test)
        </button>
      )}
    </p>
  )
}
