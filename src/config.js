// @ts-check
'use strict';

const ASSESSMENT_THRESHOLDS = Object.freeze({
  passed: { transcriptMatch: 90, clarity: 75, overall: 80 },
  practiceRecommended: { transcriptMatch: 70, overall: 60 },
  limits: { maxAudioBytes: 5_000_000, maxExpectedTextLength: 500, minDurationMs: 250, maxDurationMs: 30_000 }
});

const SUPPORTED_AUDIO_TYPES = Object.freeze([
  'audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/x-wav'
]);

module.exports = { ASSESSMENT_THRESHOLDS, SUPPORTED_AUDIO_TYPES };
