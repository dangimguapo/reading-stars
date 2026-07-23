# Reading Stars

A lightweight children’s phonics app. The React 18 UI and styles live in a single
`index.html` and load React/Babel from a CDN. A dependency-light Node HTTP server
serves the page and owns all provider calls. There is no authentication, database,
or attempt-history system; assessment results exist only in the current browser UI.

## Lesson catalog

Lesson content lives in `lessons.js` rather than inside the React component. The
catalog currently includes nine lessons across Kindergarten, 1st Grade, and 2nd
Grade, progressing from short-vowel CVC words through digraphs, long vowels,
two-syllable words, vowel teams, affixes, and longer multisyllabic words.

Each word defines its visible sound units. A multi-letter sound unit such as `th`,
`sh`, `ch`, `ai`, or `oa` is blended in one step and appears inside an orange
linked tile labeled “ONE SOUND.” The same visual treatment appears inside mapped
sentence words. This is instructional metadata, not an automatic pronunciation
claim; add new words with reviewed sound-unit groupings.

## Pronunciation flow

1. The server generates normal or slow reference speech with ElevenLabs TTS.
2. The child records with `MediaRecorder`, previews the clip, then submits it.
3. `POST /api/pronunciation/assess` validates a bounded multipart upload in memory.
4. ElevenLabs Scribe transcribes it and returns word timing when available.
5. The configured audio-capable AI evaluator estimates clarity, completeness, and pacing.
6. Deterministic rules in `src/config.js` decide passed, practice recommended, retry,
   or unusable audio. Invalid/unavailable AI output falls back to transcript scoring.
7. The browser shows controlled, encouraging templates—not raw model output.

No true phoneme score is claimed. The evaluator’s possible sound feedback is
approximate and only retained when its reported confidence is at least 70.

## Local setup

Requires Node 20 or newer.

```sh
npm install
cp .env.example .env
# Add server-side credentials, then load them with your preferred secret manager,
# or for local development only:
set -a; source .env; set +a
npm start
```

Open <http://localhost:3000>. Localhost is a secure browser context for microphone
capture. Node does not automatically load `.env`.

## Environment variables

- `ELEVENLABS_API_KEY` — create a key from the ElevenLabs developer dashboard;
  it is used server-side for Scribe and reference TTS.
- `ELEVENLABS_VOICE_ID` — optional reference voice; the example supplies a default.
- `AI_EVALUATION_API_KEY` — key for the audio-capable evaluator.
- `AI_EVALUATION_MODEL` — an audio-input model, such as `gpt-audio-1.5` for the
  included OpenAI-compatible adapter.
- `AI_EVALUATION_BASE_URL` — optional OpenAI-compatible API base URL.
- `PORT` — optional; defaults to `3000`.

Keys are never sent to the browser. `.env` is ignored by Git.

The AI adapter is isolated in `src/providers.js`. To use a different provider,
replace `createAiEvaluator()` with an object implementing `evaluate(input)` and
return the documented normalized evaluator fields. A future specialized
pronunciation provider can be inserted at the same boundary without changing the UI.

## Supported recordings

The browser selects the first supported type from WebM/Opus, WebM, MP4, or WAV.
The server also accepts MP3/MPEG and validates MIME type and a 5 MB maximum.
The bundled OpenAI-compatible evaluator directly accepts WAV or MP3; other formats
still receive transcript-based fallback scoring after ElevenLabs transcription.

## Privacy

Voice recordings are processed transiently in memory. This app does not write them
to disk, upload them to general-purpose storage, log their contents, or create
attempt records. ElevenLabs receives recordings for transcription. The configured AI
provider receives audio only for supported evaluator formats, plus expected text,
transcript, exercise type, and optional sound pattern. Names and account identifiers
are not sent.

Before production launch, obtain legal review for parental consent, COPPA and other
applicable child-privacy rules, provider data-retention settings, deletion rights,
security controls, and the product’s privacy notice.

## Checks

```sh
npm test
npm run lint
npm run typecheck
npm run build
```

## MVP limitations

This system offers approximate pronunciation coaching. It is not a clinical speech
assessment and is not a guaranteed phoneme-level evaluator. Transcription similarity
can miss subtle pronunciation differences, audio diagnostics are conservative without
a dedicated signal-processing service, and regional accents must not be penalized.
The static CDN-based frontend has no bundling or offline support. Reference audio has
only browser/private caching, and no persistent assessment history is stored.

The mascot and grown-up voice picker remain design placeholders; the server currently
uses `ELEVENLABS_VOICE_ID` rather than the picker selection.
