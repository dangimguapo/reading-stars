// @ts-check
'use strict';
const test = require('node:test'); const assert = require('node:assert/strict');
const { assessPronunciation } = require('../src/assessment');

const audio = Buffer.alloc(2000);
const transcription = (text) => ({ transcribe: async () => ({ text, words: text.split(' ').map((word, index) => ({ text: word, start: index, end: index + .5 })) }) });
const evaluation = (overrides = {}) => ({ evaluate: async () => ({ clarityScore: 90, completenessScore: 100, pacingScore: 90, overallPronunciationScore: 90, likelyCorrectWord: true, possibleSoundIssue: null, briefReason: '', confidence: 90, ...overrides }) });
const input = (extra = {}) => ({ audio, mimeType: 'audio/wav', expectedText: 'cat', exerciseType: 'word', targetSound: '', targetWord: '', durationMs: 1000, transcriptionProvider: transcription('cat'), evaluationProvider: evaluation(), ...extra });

test('deterministic thresholds pass strong results', async () => assert.equal((await assessPronunciation(input())).status, 'passed'));
test('recommends practice at middle thresholds', async () => assert.equal((await assessPronunciation(input({ evaluationProvider: evaluation({ clarityScore: 65, overallPronunciationScore: 65 }) }))).status, 'practice_recommended'));
test('retries wrong or missing words', async () => assert.equal((await assessPronunciation(input({ transcriptionProvider: transcription('dog') }))).status, 'retry'));
test('marks invalid duration as unusable without calling providers', async () => assert.equal((await assessPronunciation(input({ durationMs: 50 }))).status, 'unusable_audio'));
test('falls back when evaluator fails', async () => { const result = await assessPronunciation(input({ evaluationProvider: { evaluate: async () => { throw new Error('provider down'); } } })); assert.equal(result.providerData.evaluationProvider, 'transcript-fallback'); assert.equal(result.status, 'practice_recommended'); });
test('does not expose raw AI reasoning as child feedback', async () => { const result = await assessPronunciation(input({ evaluationProvider: evaluation({ briefReason: 'RAW SECRET REASON' }) })); assert.doesNotMatch(JSON.stringify(result.feedback), /RAW SECRET REASON/); });
