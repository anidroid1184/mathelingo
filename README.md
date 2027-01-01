# Mathelingo

A retro, pixel-art web app to learn mathematics from zero to engineering level by moving the pieces yourself. Lessons are in Spanish.

![Chapter 1 drawn as a game world map](docs/map.png)

**Live site:** https://anidroid1184.github.io/mathelingo/ (available once GitHub Pages is enabled for this repository). On a phone it can be installed as an app, and it works offline after the first visit.

## Why it exists

Many people get lost in algebra or calculus because something earlier never became clear: fractions, signs, or what an *x* means. Mathelingo starts at counting and takes nothing for granted. You see each idea first as a piece you can move, and then as numbers. The path leads up to the mathematics of an engineering degree.

## What is inside

Chapter 1, *Numbers and operations*, is complete: 12 lessons and a final exam.

| | Lesson | What you move |
|---|---|---|
| 1 | Counting and grouping | Ones, tens and hundreds that join by themselves |
| 2 | Adding | Uno, the mascot, jumps along the number line |
| 3 | Subtracting | A ten that breaks apart |
| 4 | Multiplying | Rectangles of blocks that you turn and cut |
| 5 | Dividing | Balls shared out into boxes |
| 6 | Negative numbers | Jumps below zero and tokens that cancel out |
| 7 | Fractions | Pies that you cut and compare |
| 8 | Operations with fractions | Cuts that suit two fractions at once |
| 9 | Decimals and percentages | A plate of one hundred squares |
| 10 | Powers and roots | Squares and cubes built from blocks |
| 11 | What goes first | Tap the operation that is solved first |
| 12 | The mystery box | A balance that solves your first equations |

- **Every answer is checked and explained.** Written exercises give a hint before the second try, and what you miss comes back at the end of the lesson with other numbers.
- **An exam to skip ahead.** If you already know the chapter, 10 out of 12 passes it.
- **Endless practice.** Exercises are generated on the spot: by topic, daily challenge, 60-second lightning round, and your weakest topics.
- **Library and profile.** Rules, glossary and free books, plus your level, streak and mastery of each topic.

## Screenshots

| Negative numbers | Fractions |
|---|---|
| ![Uno standing at minus two on the number line](docs/negatives.png) | ![A pie cut in eight parts with three taken](docs/fractions.png) |
| **The first equation** | **Worlds** |
| ![A balance with a mystery box](docs/balance.png) | ![The chapters shown as game cartridges](docs/worlds.png) |
| **Practice** | **Library** |
| ![Practice modes and topics](docs/practice.png) | ![Rules of the chapter](docs/library.png) |
| **Profile** | |
| ![Level, streak and mastery](docs/profile.png) | |

On a phone:

<img src="docs/phone-map.png" width="280" alt="World map on a phone"> <img src="docs/phone-lesson.png" width="280" alt="Negative numbers lesson on a phone">

## Getting started

There is nothing to compile and there are no dependencies. You only need a file server, because browsers do not load modules from `file://`.

```bash
git clone https://github.com/anidroid1184/mathelingo.git
cd mathelingo
python3 -m http.server 8000
```

Open http://localhost:8000.

### Tests

The tests need Node 22 or newer:

```bash
node --test
```

They solve thousands of generated exercises by a second method to confirm the answers, and check that every goal in the lessons can be reached. GitHub Actions runs them on every push.

## Project structure

Plain JavaScript modules and Canvas 2D. The code and its comments are in Spanish.

| File | What it does |
|---|---|
| `js/curso.js` | Lessons, chapters, rules, glossary and sources |
| `js/generador.js` | Generated exercises with their hint and explanation |
| `js/orden.js` | Which operation can be solved first |
| `js/pixel.js` | Palette, sprites and pixel drawing helpers |
| `js/escenas.js` | The 2D interactive pieces, one per idea |
| `js/mapa.js` | The world map and the chapter covers |
| `js/lienzo.js` | The canvas: pixel scale, labels and animation loop |
| `js/app.js` | Navigation, lesson steps and progress |
| `js/paginas.js` | Worlds, practice, library and profile |
| `js/sonido.js` | Chiptune sounds |
| `sw.js` | Offline copy of the app |
| `test/` | Tests for the content and the exercise generator |

To add a lesson, add an object to `LECCIONES` in `js/curso.js`. To add a piece, add a scene to `js/escenas.js`. When you change any file of the app, raise the cache number in `sw.js`.

## Versioning

Every change goes through a pull request with automatic checks: commit messages, versions, secrets, vulnerable packages and code analysis. [CONTRIBUTING.md](CONTRIBUTING.md) explains the rules and [SECURITY.md](SECURITY.md) how to report a vulnerability.

The project follows [Semantic Versioning](https://semver.org). Each feature or fix goes in its own commit, written as a [Conventional Commit](https://www.conventionalcommits.org), and each version is described in [CHANGELOG.md](CHANGELOG.md).

## Roadmap

1. Numbers and operations (available)
2. Algebra (next)
3. Geometry
4. Statistics and probability
5. Functions and trigonometry
6. Differential calculus
7. Integral calculus
8. Advanced calculus
9. Linear algebra
10. Multivariable calculus
11. Differential equations
12. Mathematics for engineering

Also planned:

- New pieces for graphs, solids and surfaces.
- Further work on the design and the sounds.
- A web service with accounts that saves progress and lets you follow it from any device. Today progress lives in the browser.
- A review of the content by mathematics teachers.

## Credits

Fonts: [Jersey 15](https://fonts.google.com/specimen/Jersey+15) and [IBM Plex Sans](https://www.ibm.com/plex/), both under the SIL Open Font License. Their licenses are in `fonts/`.
