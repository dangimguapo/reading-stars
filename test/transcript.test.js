// @ts-check
'use strict';
const test = require('node:test'); const assert = require('node:assert/strict');
const { compareTranscript, normalizeTranscript } = require('../src/transcript');

test('normalizes case, punctuation, and whitespace', () => assert.equal(normalizeTranscript('  The CAT, sat! '), 'the cat sat'));
test('matches exact words case- and punctuation-insensitively', () => assert.equal(compareTranscript('Cat.', 'CAT').score, 100));
test('scores minor sentence differences', () => assert.equal(compareTranscript('the cat sat', 'the cat sits').score, 67));
test('reports missing words', () => assert.deepEqual(compareTranscript('the cat sat', 'cat sat').missing, ['the']));
test('reports repeated words', () => assert.deepEqual(compareTranscript('the cat sat', 'the cat cat sat').repeated, ['cat']));
test('weights a missing sentence target word heavily', () => assert.equal(compareTranscript('the cat sat', 'the sat', 'cat').score, 50));
