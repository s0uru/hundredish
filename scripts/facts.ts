// Downloads the answers from Eurostat and the World Bank into src/facts.json.
// No number is written by hand, so running it again also brings newer data.
import { writeFileSync } from 'node:fs'
import { TOPICS } from './topics.ts'
import type { Topic } from './topics.ts'

type Value = { place: string; value: number }
type Fact = Record<'id' | 'code' | 'topic' | 'who' | 'place' | 'ask' | 'source' | 'url' | 'note', string> & { value: number; year: number }

const OLDEST = 2019
// Answers of nearly nobody and nearly everybody are no fun to guess
const LOWEST = 2
const HIGHEST = 97
const isGuessable = (value: number) => value >= LOWEST && value <= HIGHEST

const EU = 'EU27_2020'
const MEMBERS: Record<string, string> = {
  AT: 'Austria', BE: 'Belgium', BG: 'Bulgaria', CY: 'Cyprus', CZ: 'Czechia', DE: 'Germany', DK: 'Denmark',
  EE: 'Estonia', EL: 'Greece', ES: 'Spain', FI: 'Finland', FR: 'France', HR: 'Croatia', HU: 'Hungary',
  IE: 'Ireland', IT: 'Italy', LT: 'Lithuania', LU: 'Luxembourg', LV: 'Latvia', MT: 'Malta',
  NL: 'the Netherlands', PL: 'Poland', PT: 'Portugal', RO: 'Romania', SE: 'Sweden', SI: 'Slovenia', SK: 'Slovakia',
}
const COUNTRIES: Record<string, string> = {
  JPN: 'Japan', USA: 'the United States', IND: 'India', NGA: 'Nigeria', BRA: 'Brazil', EGY: 'Egypt', AUS: 'Australia',
}

/** The names of the flags, where they differ from the codes in the statistics. */
const FLAGS: Record<string, string> = {
  [EU]: 'eu', EL: 'gr', WLD: 'world', JPN: 'jp', USA: 'us', IND: 'in', NGA: 'ng', BRA: 'br', EGY: 'eg', AUS: 'au',
}

type Table = {
  id: string[]
  size: number[]
  dimension: Record<'geo' | 'time', { category: { index: Record<string, number> } }>
  value: Record<number, number>
  status?: Record<number, string>
}
type Row = { countryiso3code: string; date: string; value: number }

async function load<T>(url: string): Promise<T> {
  for (let tries = 3; ; tries--) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(20_000) })
      if (!response.ok) throw new Error(`${response.status} ${(await response.text()).slice(0, 200)}`)
      return (await response.json()) as T
    } catch (error) {
      if (tries === 1) throw error
    }
  }
}

async function eurostat(topic: Topic & { from: 'eurostat' }): Promise<Fact[]> {
  const query = new URLSearchParams({ format: 'JSON', lang: 'EN', lastTimePeriod: '5', ...topic.filters })
  for (const place of [EU, ...Object.keys(MEMBERS)]) query.append('geo', place)
  const data = await load<Table>(`https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/${topic.data}?${query}`)

  // Every filter has to match exactly one category, or the numbers would be mixed up
  const loose = data.id.filter((name, index) => !['geo', 'time'].includes(name) && data.size[index] !== 1)
  if (loose.length) throw new Error(`filters do not pick one series: ${loose}`)
  if (data.id.indexOf('time') !== data.id.length - 1 || data.id.indexOf('geo') !== data.id.length - 2) {
    throw new Error(`unexpected order: ${data.id}`)
  }
  const places = data.dimension.geo.category.index
  const years = data.dimension.time.category.index
  const width = Object.keys(years).length

  // The newest year with most members. Some surveys lack the average of the whole EU.
  for (const year of Object.keys(years).sort().reverse()) {
    const at = (place: string): number | undefined => {
      const index = places[place] * width + years[year]
      return data.status?.[index]?.includes('u') ? undefined : data.value[index]
    }
    const members = Object.keys(MEMBERS)
      .map((place) => ({ place, value: at(place) }))
      .filter((member): member is Value => member.value !== undefined)
      .sort((a, b) => a.value - b.value)
    const average = at(EU)
    if (Number(year) < OLDEST || members.length < 20) continue

    const lowest = members[0]
    const highest = members.at(-1)!
    const poland = members.filter(({ place }) => place === 'PL')
    const tell = ({ place, value }: Value) => `${MEMBERS[place]} ${Math.round(value)}`
    const picked = new Map([lowest, highest, ...poland].map((member) => [member.place, member]))
    const url = `https://ec.europa.eu/eurostat/databrowser/view/${topic.data}/default/table?lang=en`
    const fact = (code: string, place: string, value: number, note: string): Fact => ({
      id: `${topic.id}-${code.slice(0, 2).toLowerCase()}`, code: FLAGS[code] ?? code.toLowerCase(), topic: topic.id, who: topic.who, place, ask: topic.ask,
      value: Math.round(value), year: Number(year), source: 'Eurostat', url, note,
    })
    const among = members.length === Object.keys(MEMBERS).length ? 'in the EU' : `of the ${members.length} EU countries with data`
    const context = average === undefined ? `From ${tell(lowest)} to ${tell(highest)}.` : `The EU average is ${Math.round(average)}.`
    return [
      ...(average === undefined ? [] : [fact(EU, 'in the EU', average, `From ${tell(lowest)} to ${tell(highest)}.`)]),
      ...[...picked.values()].map(({ place, value }) => {
        const rank = place === highest.place ? `The highest ${among}. ` : place === lowest.place ? `The lowest ${among}. ` : ''
        return fact(place, `in ${MEMBERS[place]}`, value, rank + context)
      }),
    ]
  }
  throw new Error('no year has enough countries')
}

async function worldBank(topic: Topic & { from: 'worldbank' }): Promise<Fact[]> {
  const codes = ['WLD', ...Object.keys(COUNTRIES)].join(';')
  const [, rows] = await load<[unknown, Row[]]>(
    `https://api.worldbank.org/v2/country/${codes}/indicator/${topic.data}?format=json&mrnev=1&per_page=50`,
  )
  const known = rows.filter(({ date }) => Number(date) >= OLDEST)
  const world = known.find(({ countryiso3code }) => countryiso3code === 'WLD')
  // As many places as the topics from Eurostat have, or these topics would fill the first days
  const guessable = known
    .filter(({ countryiso3code, value }) => countryiso3code !== 'WLD' && isGuessable(Math.round(value)))
    .sort((a, b) => a.value - b.value)
  const picked = new Set([world, guessable[0], guessable.at(-1), guessable[guessable.length >> 1]].filter((row) => row !== undefined))
  return [...picked].map(({ countryiso3code: code, date, value }) => ({
    id: `${topic.id}-${code.toLowerCase()}`, code: FLAGS[code], topic: topic.id, who: topic.who,
    place: code === 'WLD' ? 'around the world' : `in ${COUNTRIES[code]}`,
    ask: topic.ask, value: Math.round(value), year: Number(date), source: 'World Bank',
    url: `https://data.worldbank.org/indicator/${topic.data}`,
    note: code === 'WLD' || !world ? '' : `The world average is ${Math.round(world.value)}.`,
  }))
}

const failed: string[] = []
const results = await Promise.all(
  TOPICS.map(async (topic) => {
    try {
      return topic.from === 'eurostat' ? await eurostat(topic) : await worldBank(topic)
    } catch (error) {
      failed.push(`${topic.id}: ${(error as Error).message}`)
      return []
    }
  }),
)
if (failed.length) {
  // A half-filled file would silently change the questions of every day
  console.error(`Nothing was saved. These topics failed:\n${failed.join('\n')}`)
  process.exit(1)
}
const facts = results.flat().filter(({ id, value }) => isGuessable(value) && id !== 'migrant-wld')
writeFileSync(new URL('../src/facts.json', import.meta.url), `[\n${facts.map((fact) => JSON.stringify(fact)).join(',\n')}\n]\n`)
console.log(`${facts.length} facts about ${new Set(facts.map(({ topic }) => topic)).size} topics`)
