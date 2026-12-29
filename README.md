# Hundredish

[Play in your browser](https://s0uru.github.io/hundredish/)

A daily guessing game. 100 people sit in the stand: how many of them smoke, live with their parents or listen to podcasts?

- 7 new questions every day, the same for everyone
- Drag across the crowd, or use the arrow keys, to set the guess
- A perfect guess gives 100 points, and every person too many or too few costs 3

- The crowd comes from the place in the question: it wears the colors of the flag and has the right ages

## Run it

```
npm install
npm run dev
```

## Questions

The questions are in `scripts/topics.ts`. `npm run facts` downloads the answers from Eurostat and the World Bank into `src/facts.json`, together with the year and the source. No number is written by hand.

Adding questions or downloading newer answers changes the questions of every day.

## The stadium

`src/scenery.ts` paints the stadium small on a canvas, and a WebGL shader in `src/Stadium.tsx` turns the painting into characters, like the room of Guesscii.

## Credits

Flags come from [flag-icons](https://github.com/lipis/flag-icons) (MIT).
