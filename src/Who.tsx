import type { Fact } from './daily'
import { useFlag } from './flags'
import { agesOf, groupName, placeName } from './group'

// Small pictures made of squares
const PEOPLE = [
  ['......', '......', '......', '......', '......', '.####.', '.####.', '.####.', '..##..', '######', '#.##.#', '..##..', '.#..#.', '.#..#.'],
  ['......', '.####.', '.####.', '.####.', '..##..', '######', '######', '#.##.#', '#.##.#', '..##..', '.####.', '.#..#.', '.#..#.', '.#..#.'],
  ['.####.', '.####.', '.####.', '..##..', '######', '######', '######', '#.##.#', '#.##.#', '.####.', '.####.', '.#..#.', '.#..#.', '.#..#.'],
  ['........', '........', '..####..', '..####..', '..####..', '..###...', '.#####..', '######..', '#.###.##', '#.###..#', '..###..#', '..#.#..#', '..#.#..#', '..#.#..#'],
]
const BAG = ['....####....', '...#....#...', '############', '############', '#####..#####', '............', '############', '############', '############']
const HALL = ['.....##.....', '...######...', '############', '............', '.##.##.##.##'.slice(0, 12), '.##.##.##.##', '.##.##.##.##', '............', '############']

function Pixels({ rows, on = true }: { rows: string[]; on?: boolean }) {
  return (
    <svg viewBox={`0 0 ${rows[0].length} ${rows.length}`} className={on ? 'pixels on' : 'pixels'} aria-hidden="true">
      {rows.flatMap((row, y) =>
        [...row].map((square, x) => square === '#' && <rect key={`${x} ${y}`} x={x} y={y} width="1.03" height="1.03" />),
      )}
    </svg>
  )
}

/** Who sits in the stand: the flag, the name of the place and the ages, which are lit when they count. */
export function Who({ fact }: { fact: Fact }) {
  const flag = useFlag(fact.code)
  const ages = agesOf(fact)
  return (
    <div className="who">
      <span className="flag-frame">{flag && <img src={flag} alt="" />}</span>
      <p>
        <strong>{placeName(fact)}</strong>
        <span className="group">
          <span className="ages">
            {ages ? (
              PEOPLE.map((rows, age) => <Pixels key={age} rows={rows} on={ages[age]} />)
            ) : (
              <Pixels rows={fact.who.includes('job') ? BAG : HALL} />
            )}
          </span>
          {groupName(fact)}
        </span>
      </p>
    </div>
  )
}
