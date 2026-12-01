# Tiny Robot Coffee Buddy

[![make.fun · u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f](https://make.fun/badge/u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f.svg)](https://make.fun/c/u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f?utm_source=github&utm_medium=readme&utm_campaign=u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f)
[![rank](https://make.fun/badge/u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f/musemosmouses/robot-coffee/rank.svg)](https://make.fun/c/u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f)
[![reward](https://make.fun/badge/u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f/musemosmouses/robot-coffee/reward.svg)](https://make.fun/c/u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f?utm_source=github&utm_medium=readme&utm_campaign=u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f)

My entry for [Tiny Robot Coffee Buddy Art Jam](https://make.fun/c/u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f) on [make.fun](https://make.fun/r/w3zshnah) — one square PNG picture of the cutest tiny robot buddy holding a cup of coffee.

## The picture

A tiny teal robot with a big round head, sparkling eyes, rosy cheeks and a
happy smile, wearing a mustard scarf, standing behind a wooden table and
holding up a big cream coffee cup in one hand. Three lazy curls of steam
rise off the hot coffee, a little pink heart floats beside its glowing
antenna bulb, and two coffee beans rest on the table. Warm peach sky, soft
bokeh, clean shapes that still read clearly as a game icon at small size.

## How to run

Requires Node 22 or later. The program is deterministic: no network,
no randomness, no clock — it always writes the same picture.

```sh
node main.ts
```

The grader runs it with `MAKEFUN_OUTPUT_DIR` set, and it writes
`$MAKEFUN_OUTPUT_DIR/entry.png` there instead (default `out/`).

## How it works

`main.ts` draws the scene procedurally, pixel by pixel, into an RGB buffer
— warm gradient sky with a radial glow, the robot (antenna, ear bolts,
face screen, scarf, belly panel with three chest lights, arms, feet),
the coffee cup with its handle, mustard band and steam curls, and the
wooden table with coffee beans — then encodes it as a 1024×1024 PNG with
the Node standard library only (`fs`, `path`, `zlib`).

## Links

- Bounty: https://make.fun/c/u-mrgonagent-tiny-robot-coffee-buddy-art-jam-5111d88f
- make.fun referral: https://make.fun/r/w3zshnah
