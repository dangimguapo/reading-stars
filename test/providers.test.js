// @ts-check
'use strict';
const test = require('node:test'); const assert = require('node:assert/strict');
const { createAiEvaluator, evaluatorSchema } = require('../src/providers');

test('rejects malformed AI responses with the runtime schema', () => assert.equal(evaluatorSchema.safeParse({ clarityScore: 'high' }).success, false));
test('provider rejects malformed model JSON', async () => {
  const evaluator = createAiEvaluator({ apiKey: 'test-key', model: 'audio-test', fetchImpl: async () => new Response(JSON.stringify({ choices: [{ message: { content: 'not-json' } }] }), { status: 200, headers: { 'content-type': 'application/json' } }) });
  await assert.rejects(() => evaluator.evaluate({ audio: Buffer.alloc(4), mimeType: 'audio/wav', expectedText: 'cat', transcript: 'cat', exerciseType: 'word', targetSound: '', targetWord: '' }), { code: 'invalid_evaluation' });
});
