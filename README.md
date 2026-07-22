# Reading Lesson

A phonics reading app for young learners, implemented from the Claude Design source
`Reading Lesson.dc.html` (project *"Reading app for young learners"*).

Kids blend letter sounds by sliding a thumb across a track (or tapping letters),
hear the word, then say it out loud. It walks through three words (`cat`, `sun`,
`map`) and one sentence (`The cat sat.`), then celebrates with stars.

## Screens

- **Home** — intro + "Start reading"
- **Play** — blend slider, letter tiles, "Hear the word/sentence", and a "Your turn" mic panel that unlocks once blended
- **Done** — star celebration + "Read again"
- **Grown-up zone** — press-and-hold gate, then settings for reading voice, blending speed, and letter case

## Run it

It's a single self-contained file — just open it in a browser:

```
xdg-open index.html      # Linux
open index.html          # macOS
```

React, ReactDOM, and Babel load from CDN (unpkg), and the Nunito font from
Google Fonts, so an internet connection is needed the first time.

## Notes / placeholders carried over from the design

These are intentional stand-ins in the source design, left as-is:

- **Mascot** — rendered as the design's striped-circle placeholder with a `mascot`
  label. Swap in real character art.
- **Reading voice** — the grown-up zone lists ElevenLabs voices and notes that an
  API key is needed to enable playback. Audio playback is not wired up; "Hear the
  word" currently animates a waveform without producing sound. Connect a
  text-to-speech backend to make it audible.
- **Speech recognition** — the mic "Tap & say it" button simulates listening for
  2 seconds, then cheers. Wire up real speech recognition to score the child's
  reading.
# reading-stars
# reading-stars
