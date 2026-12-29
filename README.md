<div align="center">

# Hundredish

**100 people sit in the stand. How many of them do it?**<br>
A daily guessing game about real numbers, in a stadium made of characters.

### [▶ Play in your browser](https://s0uru.github.io/hundredish/)

[![A stadium at night, where the crowd spells HELLO with colored cards](docs/start.jpg)](https://s0uru.github.io/hundredish/)

</div>

## How to play

The scoreboard says who sits in the stand and asks how many of them smoke, live with their parents or listen to podcasts. Drag across the crowd to set your guess, then watch the real answer go up.

| Your guess | The answer |
| :---: | :---: |
| ![43 fans hold up yellow cards](docs/guess.jpg) | ![40 fans hold up red cards, and a flag marks the guess of 43](docs/answer.jpg) |

- There are 7 new questions every day, the same for everyone
- A perfect guess gives 100 points, and every person too many or too few costs 3
- The arrow keys and the − and + buttons work too
- Your result can be shared as colored signs, without giving away the answers
- Playing every day builds a streak
- With over 200 questions, none comes back for 30 days

## Look around the stadium

- The crowd wears the colors of the country in the question, and has the right ages
- The lit figures on the scoreboard show which ages count
- The garland, the lights and the big flags change with every country
- A good guess brings fireworks, and wakes up the cat
- Somebody from space came to see the match

## Where the numbers come from

Every answer comes from [Eurostat](https://ec.europa.eu/eurostat) or the [World Bank](https://data.worldbank.org), rounded to a whole number. The game shows the year and links to the source.

## Run it yourself

You need [Node.js](https://nodejs.org) 24 or newer.

```
npm install
npm run dev
```

Then open the address shown in the terminal.

## How it works

1. The whole stadium is painted small on a canvas, 40 times a second.
2. A WebGL shader turns the painting into characters, like the room in [Guesscii](https://github.com/s0uru/guesscii).
3. The scoreboard and the buttons are normal HTML on top of it.

Made with React, TypeScript and Vite, without any game or graphics library.

<details>
<summary>Project structure</summary>

| File | Purpose |
| --- | --- |
| `scripts/topics.ts` | The questions |
| `scripts/facts.ts` | Downloads the answers |
| `src/facts.json` | The questions with their answers, made by `scripts/facts.ts` |
| `src/daily.ts` | The questions of each day |
| `src/game.ts` | Points |
| `src/record.ts` | Saves today's game, the streak and the best score |
| `src/share.ts` | The result in colored signs |
| `src/Stadium.tsx` | Turns the painting into characters |
| `src/scenery.ts` | The painting of the stadium, with everything that moves in it |
| `src/stage.ts` | What the game tells the stadium |
| `src/Stand.tsx` | The stand as a slider |
| `src/cards.ts` | The cards of the crowd, also for writing with them |
| `src/Who.tsx`, `src/group.ts` | The place and the ages on the scoreboard |
| `src/flags.ts` | Flags and their colors |
| `src/Round.tsx`, `src/Results.tsx` | The screens |

</details>

### Adding a question

Add a line to `scripts/topics.ts`, then run `npm run facts` to download the answers. This also changes which questions come up on which day.

## Credits

Flags come from [flag-icons](https://github.com/lipis/flag-icons) (MIT).
