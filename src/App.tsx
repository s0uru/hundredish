import { useEffect, useMemo, useState } from 'react'
import { factsOf, ROUNDS, today } from './daily'
import { scoreOf } from './game'
import { countGame, isDone, loadGuesses, loadStats, saveGuesses } from './record'
import { Results } from './Results'
import { Round } from './Round'
import { spell, upTo } from './cards'
import { Stadium } from './Stadium'
import { stage } from './stage'
import { Stand } from './Stand'
import { useColumns } from './useColumns'

export default function App() {
  const [day, setDay] = useState(today)
  const facts = useMemo(() => factsOf(day), [day])
  const [guesses, setGuesses] = useState(() => loadGuesses(day))
  const [stats, setStats] = useState(() => loadStats(day))
  const [view, setView] = useState<'start' | 'results' | number>(isDone(guesses) ? 'results' : 'start')

  function start() {
    // The page may have been open since yesterday
    const next = today()
    const saved = loadGuesses(next)
    setDay(next)
    setGuesses(saved)
    setStats(loadStats(next))
    setView(isDone(saved) ? 'results' : saved.length)
  }

  function guess(value: number) {
    const next = [...guesses, value]
    setGuesses(next)
    saveGuesses(day, next)
    if (isDone(next)) setStats(countGame(day, scoreOf(facts, next)))
  }

  function replay() {
    saveGuesses(day, [])
    start()
  }

  return (
    <div className="app">
      <Stadium />
      {view === 'start' && <Start day={day} streak={stats.streak} begun={guesses.length > 0} onStart={start} />}
      {typeof view === 'number' && (
        <Round
          key={view}
          fact={facts[view]}
          number={view}
          onGuess={guess}
          onNext={() => setView(view + 1 < ROUNDS ? view + 1 : 'results')}
        />
      )}
      {view === 'results' && (
        <Results day={day} facts={facts} guesses={guesses} stats={stats} onNewDay={start} onReplay={replay} />
      )}
    </div>
  )
}

type StartProps = { day: number; streak: number; begun: boolean; onStart: () => void }

function Start({ day, streak, begun, onStart }: StartProps) {
  const columns = useColumns()
  const [greeting, setGreeting] = useState(false)
  const cards = useMemo(
    () => (greeting ? spell(columns === 20 ? 'HELLO' : 'HI', columns) : upTo(0, null)),
    [greeting, columns],
  )

  useEffect(() => {
    stage.code = 'world'
    stage.ages = [0, 1, 2, 3]
    const timer = setTimeout(() => setGreeting(true), 500)
    return () => clearTimeout(timer)
  }, [])

  return (
    <main>
      <section className="board intro">
        <h1>Hundredish</h1>
        <p>
          100 people sit in the stand. How many of them smoke, live with their parents or listen to podcasts? Real
          numbers, {ROUNDS} new questions every day.
        </p>
      </section>
      <Stand cards={cards} columns={columns} />
      <section className="pitch">
        <button type="button" className="go" onClick={onStart}>
          {begun ? 'Continue' : 'Play'} game #{day}
        </button>
        <p>{streak > 0 ? `Your streak: ${streak} ${streak === 1 ? 'day' : 'days'}` : 'Everyone gets the same questions.'}</p>
      </section>
    </main>
  )
}
