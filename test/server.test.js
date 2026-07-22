// @ts-check
'use strict';
const test = require('node:test'); const assert = require('node:assert/strict');
const { HttpError, validateAssessmentUpload } = require('../server');

const valid = () => ({ sawAudio: true, audio: Buffer.alloc(2000), mimeType: 'audio/webm', filename: 'clip.webm', fields: { expectedText: 'cat', exerciseType: 'word', durationMs: '1000' } });
test('validates a supported multipart assessment', () => assert.equal(validateAssessmentUpload(valid()).expectedText, 'cat'));
test('rejects missing audio', () => assert.throws(() => validateAssessmentUpload({ ...valid(), sawAudio: false, audio: Buffer.alloc(0) }), { code: 'missing_audio', status: 400 }));
test('rejects unsupported MIME types', () => assert.throws(() => validateAssessmentUpload({ ...valid(), mimeType: 'text/plain' }), { code: 'unsupported_audio', status: 415 }));
test('rejects empty and excessive expected text', () => { assert.throws(() => validateAssessmentUpload({ ...valid(), fields: { expectedText: '', exerciseType: 'word' } }), { code: 'missing_expected_text' }); assert.throws(() => validateAssessmentUpload({ ...valid(), fields: { expectedText: 'x'.repeat(501), exerciseType: 'word' } }), { code: 'expected_text_too_long' }); });
test('validation does not log privacy-sensitive fields', () => { const original = console.log; const calls = []; console.log = (...args) => calls.push(args); try { validateAssessmentUpload({ ...valid(), fields: { expectedText: 'private child reading', exerciseType: 'word', lessonItemId: 'private-id' } }); } finally { console.log = original; } assert.deepEqual(calls, []); });
