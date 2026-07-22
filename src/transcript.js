// @ts-check
'use strict';

function normalizeTranscript(value) {
  return String(value || '').toLocaleLowerCase('en-US').replace(/[^a-z0-9'\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

/** @param {string[]} expected @param {string[]} actual */
function levenshtein(expected, actual) {
  const row = Array.from({ length: actual.length + 1 }, (_, index) => index);
  for (let i = 1; i <= expected.length; i += 1) {
    let diagonal = row[0]; row[0] = i;
    for (let j = 1; j <= actual.length; j += 1) {
      const previous = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, diagonal + (expected[i - 1] === actual[j - 1] ? 0 : 1));
      diagonal = previous;
    }
  }
  return row[actual.length];
}

function compareTranscript(expectedText, recognizedText, targetWord = '') {
  const expected = normalizeTranscript(expectedText).split(' ').filter(Boolean);
  const actual = normalizeTranscript(recognizedText).split(' ').filter(Boolean);
  const distance = levenshtein(expected, actual);
  let score = expected.length ? Math.round(Math.max(0, 1 - distance / Math.max(expected.length, actual.length, 1)) * 100) : 0;
  if (targetWord && !actual.includes(normalizeTranscript(targetWord))) score = Math.min(score, 50);
  const expectedCounts = new Map(); const actualCounts = new Map();
  expected.forEach((word) => expectedCounts.set(word, (expectedCounts.get(word) || 0) + 1));
  actual.forEach((word) => actualCounts.set(word, (actualCounts.get(word) || 0) + 1));
  const missing = expected.filter((word, index) => expected.indexOf(word) === index && (actualCounts.get(word) || 0) < (expectedCounts.get(word) || 0));
  const repeated = actual.filter((word, index) => actual.indexOf(word) === index && (actualCounts.get(word) || 0) > (expectedCounts.get(word) || 0));
  return { score, intendedRecognized: expected.every((word) => actual.includes(word)), missing, repeated };
}

module.exports = { compareTranscript, levenshtein, normalizeTranscript };
