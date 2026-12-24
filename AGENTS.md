# Space book

An interactive book, in the form of a website, about how weird the underlying reality is. Read this file before doing anything; update it when a decision here changes.

## Who it's for

Max's friends: curious adults with no physics background, at home on phones and desktops alike (both matter equally). Max knows this material at roughly the level of PBS Space Time and wants to share it without having to explain it all in person. The feeling to aim for is "wait, *that's* how it works?"

## Status

- The whole book is written in English: 26 chapters, an epilogue and a contents page, all with their sky scenes.
- Max skimmed the English and liked it. Max found the first Polish version a bit odd in places, so it was reread and rewritten where it sounded translated. Max left the judgement on that to Claude.
- **Next:** whatever Max and the friends who read it want changed, in either language.
- **Open:** the book's name. "Stranger than it looks" on the cover is a placeholder by Claude. Max will rename the repository to match and turn on GitHub Pages, so every link in the site must stay relative.
- Chosen by Max: the Sky style, the scrolling, the writing style, no narrator. Proposed by Claude and not confirmed: the chapter recipe, the budgets, the rule for disputed ideas.

## Contents

† = rests largely on speculation or unsettled physics. The contents page marks it "unsettled", and the chapter ends by saying how sure anyone is.

**Part 1: Time and space aren't what you think**
1. There is no universal "now" (includes whether past and future already exist)
2. The speed of light isn't about light: it's the speed of cause and effect
3. Things fall because time runs unevenly

**Part 2: Matter isn't what you think**

4. One particle, two slits
5. The universe is blurry (includes quantum tunnelling and why the Sun shines)
6. Entanglement: the test that common sense fails
7. So what is actually happening? Many worlds, pilot waves and collapse †
8. You are ripples in fields, and most of your mass is energy
9. Nothing isn't nothing

**Part 3: How it all began**

10. The Big Bang didn't happen at a place (includes the size of the universe and whether it has an edge)
11. Inflation: from subatomic to enormous in an instant †
12. When the forces were one, and how they split apart
13. Why is there anything? The missing antimatter †
14. You are made of dead stars
15. The dark 95%: dark matter and dark energy †
16. Why is the universe so suspiciously right for us? Fine-tuning, the multiverse, and what came before the Big Bang †

**Part 4: Where reality breaks**

17. Black holes: when the centre becomes your future
18. Black holes evaporate, so where does the information go? †
19. Wormholes, warp drives and time travel †
20. Why our two best theories don't fit together (quantum gravity, strings and loops) †
21. Is the universe a hologram? †

**Part 5: Is anybody out there?**

22. The Fermi paradox: where is everybody?
23. Are we early, rare, or past the filter? Or is it still ahead? (includes the dark forest and distance) †

**Part 6: How it ends**

24. Why time only runs one way
25. Heat death, Big Rip, Big Crunch, or vacuum decay †
26. The last star, the last black hole, and after (includes Boltzmann brains) †

**Epilogue:** what nobody knows yet

Deliberately left out: consciousness causing collapse, and the simulation hypothesis (little physics to explain).

## How a chapter works

1. Name one everyday belief the chapter will break.
2. Start with something normal, so the reader has an expectation.
3. Ask the reader to guess before showing the result.
4. Let them make the strange thing happen themselves. One central interactive, reused in small variations.
5. Explain it in plain words.
6. End with "What the picture leaves out" (what the comparison or drawing gets wrong), or "How sure is this?" for a † chapter.

It's a guide, and plenty of chapters bend it. Most run to 600 or 700 words.

The text must make sense to someone who never touches the interactive.

## Scrolling

- Normal scrolling. Nothing snaps, and the page never takes over the scroll.
- Cosmic history follows the scroll, so scrolling up rewinds time.
- Experiments run on buttons, so the reader makes the strange thing happen.
- One page per chapter, with the sky carrying over into the next.

## Writing

Relaxed, clear and curious, and happy to say "nobody knows". **There is no narrator:** never "I", and nothing that makes it look as if Max wrote it. "We" is fine for people in general. The reader wants the general idea because it's interesting, and doesn't care about the specifics.

- Full sentences that lead into each other.
- No dramatic fragments, and no "it's not X, it's Y".
- One everyday comparison per idea, followed through properly.
- No maths, and never announce that there is none (Max: "not tasteful"). No hype, and no summing-up line at the end of a section.
- Numbers only when they're startling.
- Don't reuse a comparison. Search the other chapters before adding one.
- British spelling, curly quotes. Explain a technical word the first time, or avoid it.

The example Max approved:

> **Avoid:** Not two stripes. Many. And between them are dark bands where almost nothing ever lands.
>
> **Write:** You get a whole row of stripes, with gaps where almost no electrons land. Two slits should give you two stripes, so something odd is going on.

### Polish

English is the default, with a link to Polish at the top of every page, and back. The link keeps the reader's place. The Polish text was **written afresh from the same facts, chapter by chapter, and not translated line by line**, because that reads badly. Keep doing that: when an English passage changes, rewrite the Polish one so that it sounds right on its own.

- Polish pages are in `pl/`, with the same file names, and the same `id`, scene and buttons on each section. Change those in both languages.
- Speak to the reader as "ty", but avoid forms that assume a gender ("zrobiłeś", "byłbyś"). Use „ ” for quotes, and a non-breaking space after one-letter words.
- The two friends in chapter 6 are Ania and Bartek (Ania and Ben in English).
- The words that the code writes (the clock in the corner, the sound button) are in both languages, in `inWords()` in `sky.js` and at the top of `sound.js`.
- Read a finished chapter in Polish alone, without the English beside it. Rewrite idioms and headings that only make sense in English. A few settled choices: particles are "drgania pól", not "zmarszczki na polach"; "zmarszczki" is only for ripples in space; the closing heading is "Co obrazek upraszcza".
- The English term follows in brackets where the Polish one is less familiar.

| English | Polish |
|---|---|
| entanglement | splątanie |
| uncertainty principle, tunnelling | zasada nieoznaczoności, tunelowanie |
| many worlds, pilot wave, collapse | wiele światów, fala pilotująca, kolaps |
| strong and weak force | oddziaływanie silne i słabe |
| fine-tuning, multiverse | precyzyjne dostrojenie, wieloświat |
| event horizon, spaghettification | horyzont zdarzeń, spaghettifikacja |
| wormhole, warp drive | tunel czasoprzestrzenny, napęd warp |
| loop quantum gravity | pętlowa grawitacja kwantowa |
| Great Filter | Wielki Filtr |
| heat death, Big Rip, Big Crunch, vacuum decay | śmierć cieplna, Wielkie Rozdarcie, Wielki Kolaps, rozpad fałszywej próżni |

## Honesty

- Check facts, numbers and dates against a source before publishing. Do not write them from memory.
- Keep three things distinct: what has been measured, what the theory says, and what is guesswork.
- Include a disputed idea only if it is a serious attempt at a real puzzle, and say who doubts it and why.
- An interactive computes from the real formula where it can. If anything is faked, scaled or simplified, the page says so.

## Code

Handmade: simple, lean and fast from the start, in the spirit of Jon Blow and Casey Muratori.

- Plain HTML, CSS and JavaScript. No frameworks, third-party code, package manager or build step. What you write is what ships.
- Every page opens by double-clicking the file. So no JavaScript modules, and anything that uses `fetch` needs a fallback.
- No requests to other servers: no CDN, no analytics. Fonts are our own `.woff2` files with their licences beside them.
- Write the straightforward version first. Share code only once two chapters really need the same thing.
- Prefer plain functions over plain data, and flat arrays for anything numerous. No classes or layers for their own sake.
- Think about what the machine does each frame. Compute once what doesn't change, draw only what's new, and stop the loop when nothing moves or the page is out of view.
- Comments say why, not what.

Budgets, per chapter page:
- Under 200 KB downloaded, fonts included.
- Under 4 ms of script per frame on a laptop, so it stays smooth on a phone. (Measured at 3 to 7 ms on a slow machine with no graphics card. Not yet measured on a real laptop or phone.)
- Readable before any script runs.

Every page also has to:
- work at 360 px wide, with touch targets at least 44 px tall
- work with a keyboard, with a visible focus outline
- hold still when the reader has asked for reduced motion
- have readable contrast, and a text description on each canvas

## Files

```
AGENTS.md
index.html        cover and contents
01-now.html ...   one page per chapter. The HTML is the source: edit it directly
epilogue.html
pl/               the same pages in Polish
sky.css           type and layout
sky.js            the stars: the two-slit experiment, the history of the universe, drawing, reading, turning pages
scenes.js         every other scene, as one short function each
sound.js          the sound button and player
music/            the ambient track, and where it comes from
fonts/            Literata, with its licence
```

## How the sky works

- There is one field of 7,000 points for the whole book. `place()` in `sky.js` says where point i belongs in the current scene and how bright it is, and the points drift there, so every scene grows out of the last one.
- A `<section>` says what the sky shows while it's being read, in one of two ways:
  - **`data-scene="name"`** plays a scene. Most live in `scenes.js` as `S.name = (i, t, s) => put(x, y, glow, extraSize)`, with x and y from -1 to 1 and s the seconds since the scene began. The comment at the top of that file covers the rest. `sky` is the plain sky. `balls`, `both`, `covered` and `watched` are the two-slit experiment, in `sky.js`, and take `data-n` for how many dots land.
  - **`data-era="name" data-years="..."`** is history, and follows the scroll. `read()` turns the scroll into one number, `when`, and `historyPlace()` blends the eras either side of it. To add one, add it to `eraPlace()`. Eras on a page must be next to each other.
- Buttons: `data-to="scene"` for a choice between scenes, `data-again="scene"` to replay one, `data-fire="1"` for one more electron.
- Links between chapters are plain links. When the page comes from a server, `turnTo()` swaps the text in place, so the sky carries over. From a disk it just loads the next page.
- On wide screens the scene sits to the right of the text, on phones above it. Points behind the words are dimmed.
- With reduced motion, a scene shows one still moment, listed at the end of `scenes.js`.
- Stars are drawn a whole number of screen pixels wide and lined up with the pixels, on a canvas with exactly one pixel per screen pixel. Max likes really sharp graphics, so keep it that way.
- Stars are plain points in real star colours. No halos or glows around them: Max found they didn't look like a real sky.
- The Big Bang: the sky shrinks to a speck, then we go into the speck until it fills the screen. The speck is only the part of the universe we can see, and the text has to say so, because a dot exploding into empty space is the exact misconception the chapter is about.

## Sound

One quiet ambient track, picked by Max from six: "End of Winter" by Rest You Sleeping Giant, CC BY 4.0, in `music/`. The licence requires a credit, which is at the bottom of the contents in both languages. Details are in `music/CREDITS.txt`; any new track needs its licence checked on its source page and an entry there. The sound is off, and the track isn't downloaded, until the reader presses the loudspeaker button. It plays in a plain `<audio>` element, carries on when the page turns, and starts again after a pause. Already turned down: a version made in the browser with Web Audio (it crackled) and synth music by HoliznaCC0 (too intense). Claude can't hear: it can only measure levels and look for clicks.

## Running and checking

Open `index.html` in a browser. To see the sky carry over between chapters, serve the folder instead: `python3 -m http.server`. `skyState()` in the console gives the current scene and how long it has run.

Before calling a change done, look at it at 1280 px and about 360 px wide, use every control, and check the console for errors.

## Sources

Most of the names, dates, numbers and experiments were looked up, mainly on the pages below. If a claim has no source here, it came from general knowledge. Broad textbook explanations (why a clock runs slow, what a field is) were not looked up one by one. Simple sums were redone: the Andromeda "now", the steel rod, the year of days, the grains of sand, the football pitch, the card shuffle.

- Chapter 1: Andromeda, days apart: https://en.wikipedia.org/wiki/Rietdijk%E2%80%93Putnam_argument
- Chapters 2 and 14: the 2017 neutron star crash. Gravity and light 1.74 seconds apart: https://arxiv.org/abs/1710.05834. About ten Earth masses of gold and platinum: https://en.wikipedia.org/wiki/GW170817
- Chapter 3: GPS clocks, 38 microseconds a day: https://www.nist.gov/blogs/taking-measure/putting-einstein-test-worlds-most-accurate-clocks. Clocks one millimetre apart: https://www.nist.gov/node/1693351. The Earth's core is 2.5 years younger: https://arxiv.org/abs/1604.05507. Hammer and feather: https://nssdc.gsfc.nasa.gov/planetary/lunar/apollo_15_feather_drop.html. The 1919 eclipse: https://en.wikipedia.org/wiki/Eddington_experiment
- Chapter 4: Hitachi, 1989: https://physicsworld.com/a/the-double-slit-experiment/
- Chapter 5: tunnelling in the Sun and in memory chips: https://en.wikipedia.org/wiki/Quantum_tunnelling
- Chapter 6: the 75% and 85% limits: https://en.wikipedia.org/wiki/CHSH_inequality. Delft, 2015: https://arxiv.org/abs/1508.05949
- Chapter 7: which picture physicists prefer (textbook version 36%, 2025 survey): https://thequantuminsider.com/2025/08/02/a-century-into-quantum-mechanics-physicists-still-cant-agree-what-it-means-nature-survey-shows/. Everett: https://en.wikipedia.org/wiki/Many-worlds_interpretation. Collapse as a physical process: https://en.wikipedia.org/wiki/Objective-collapse_theory
- Chapter 8: where a proton's mass comes from: https://www.sciencenews.org/article/proton-mass-quarks-calculation
- Chapter 9: the two plates, including the doubt about what they prove: https://en.wikipedia.org/wiki/Casimir_effect. The worst guess (50 to 122 digits out): https://en.wikipedia.org/wiki/Cosmological_constant_problem
- Chapter 10: early universe: https://www.esa.int/Science_Exploration/Space_Science/Cosmic_eras. Age: https://lambda.gsfc.nasa.gov/education/graphic_history/age.html. Size: https://en.wikipedia.org/wiki/Observable_universe
- Chapter 11: https://en.wikipedia.org/wiki/Cosmic_inflation. The 2014 claim that was dust: https://en.wikipedia.org/wiki/BICEP_and_Keck_Array
- Chapter 12: when the forces split: https://en.wikipedia.org/wiki/Chronology_of_the_universe. The two that were caught: https://en.wikipedia.org/wiki/Electroweak_interaction. Waiting for a proton: https://en.wikipedia.org/wiki/Proton_decay
- Chapter 13: one left per billion: https://home.cern/about/physics/search-antimatter. LHCb, 2025: https://home.cern/news/news/physics/new-piece-matter-antimatter-puzzle. Bananas: https://symmetrymagazine.org/2009/07/23/antimatter-from-bananas. No regions of antimatter: https://en.wikipedia.org/wiki/Baryon_asymmetry
- Chapter 14: which stars made what: https://news.osu.edu/the-stuff-of-the-universe-keeps-changing/. The Solar System is 4.57 billion years old: https://en.wikipedia.org/wiki/Formation_and_evolution_of_the_Solar_System
- Chapter 15: Rubin and Ford: https://www.aps.org/apsnews/2023/05/vera-rubin-paper-dark-matter. Dark energy: https://en.wikipedia.org/wiki/Dark_energy. Hints that it's weakening, unconfirmed as of late 2026. **This one will date; check it now and then:** https://orbitalrecord.com/topics/dark-energy/is-dark-energy-weakening
- Chapter 16: the dials: https://en.wikipedia.org/wiki/Fine-tuned_universe. Weinberg's guess against the real value: https://ar5iv.arxiv.org/html/astro-ph/0407586. Hawking's South Pole: https://www.quantamagazine.org/physicists-debate-hawkings-idea-that-the-universe-had-no-beginning-20190606/
- Chapter 17: Einstein's doubts: https://www.history.com/articles/black-holes-albert-einstein-theory-relativity-space-time. Our own black hole: https://en.wikipedia.org/wiki/Sagittarius_A*
- Chapter 18: how long black holes last: https://en.wikipedia.org/wiki/Hawking_radiation. The bet: https://en.wikipedia.org/wiki/Thorne%E2%80%93Hawking%E2%80%93Preskill_bet. The puzzle: https://en.wikipedia.org/wiki/Black_hole_information_paradox. Sound in cold gas: https://www.snexplores.org/article/escape-lab-built-black-hole
- Chapter 19: https://en.wikipedia.org/wiki/Wormhole and https://en.wikipedia.org/wiki/Alcubierre_drive. The party: https://en.wikipedia.org/wiki/Hawking%27s_time_traveller_party
- Chapters 20 and 21: https://en.wikipedia.org/wiki/String_theory, https://en.wikipedia.org/wiki/Planck_units, https://en.wikipedia.org/wiki/Holographic_principle, https://en.wikipedia.org/wiki/AdS/CFT_correspondence
- Chapter 22: Fermi's lunch, pieced together from people's memories: https://www.physics.unlv.edu/~jeffery/astro/astronomer/enrico_fermi_question.txt. The hot tub: https://www.sciencenews.org/article/only-small-fraction-space-searched-aliens. The microwave oven: https://arxiv.org/abs/1504.02165
- Chapter 23: Great Filter: https://en.wikipedia.org/wiki/Great_Filter. The 2018 Oxford paper: https://arxiv.org/abs/1806.02404. Complicated cells: https://en.wikipedia.org/wiki/Eukaryogenesis. Oxygen: https://en.wikipedia.org/wiki/Great_Oxidation_Event
- Chapter 25: the rip, 200 billion years away or more: https://en.wikipedia.org/wiki/Big_Rip. Vacuum decay: https://www.quantamagazine.org (22 July 2024)
- Chapter 26: https://en.wikipedia.org/wiki/Future_of_an_expanding_universe and https://en.wikipedia.org/wiki/Boltzmann_brain
