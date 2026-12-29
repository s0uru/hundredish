import { useEffect } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { COUNT } from './cards'
import type { Card } from './cards'
import { stage, standSize } from './stage'

type StandProps = {
  cards: Card[]
  columns: number
  cheer?: boolean
  /** Shows the guess of the player above the answer. */
  flag?: number
  value?: number | null
  onPick?: (value: number) => void
}

/**
 * The place of the 100 fans on the page. Stadium.tsx paints them there. With onPick it is a
 * slider: the place across the stand is the number.
 */
export function Stand({ cards, columns, cheer = false, flag, value, onPick }: StandProps) {
  const { width, height } = standSize(columns)

  useEffect(() => {
    stage.cards = cards
    stage.columns = columns
  }, [cards, columns])

  useEffect(() => {
    stage.cheer = cheer ? performance.now() : -Infinity
  }, [cheer])

  function pick(event: PointerEvent<HTMLDivElement>) {
    const { left, width: size } = event.currentTarget.getBoundingClientRect()
    onPick?.(clamp(Math.round(((event.clientX - left) / size) * COUNT)))
  }

  function press(event: KeyboardEvent) {
    const now = value ?? 50
    const next = {
      ArrowRight: now + 1, ArrowUp: now + 1, ArrowLeft: now - 1, ArrowDown: now - 1,
      PageUp: now + 10, PageDown: now - 10, Home: 0, End: COUNT,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    onPick?.(clamp(next))
  }

  const slider = onPick && {
    role: 'slider',
    tabIndex: 0,
    'aria-label': 'Your guess',
    'aria-valuemin': 0,
    'aria-valuemax': COUNT,
    'aria-valuenow': value ?? 50,
    'aria-valuetext': value == null ? 'No guess yet' : `${value} of 100`,
    onKeyDown: press,
    onPointerDown: (event: PointerEvent<HTMLDivElement>) => {
      event.currentTarget.setPointerCapture(event.pointerId)
      pick(event)
    },
    onPointerMove: (event: PointerEvent<HTMLDivElement>) => {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) pick(event)
    },
  }

  return (
    <div className="stand">
      <div className={onPick ? 'seats open' : 'seats'} style={{ aspectRatio: `${width} / ${height}` }} {...slider}>
        {flag !== undefined && (
          <p className={flag > 75 ? 'flag left' : 'flag'} style={{ left: `${flag}%` }}>
            <span>You said {flag}</span>
          </p>
        )}
      </div>
    </div>
  )
}

const clamp = (value: number) => Math.max(0, Math.min(COUNT, value))
