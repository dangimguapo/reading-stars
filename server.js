// @ts-check
'use strict';

const http = require('node:http');
const { readFile } = require('node:fs/promises');
const { join } = require('node:path');
const Busboy = require('busboy');
const { assessPronunciation } = require('./src/assessment');
const { ASSESSMENT_THRESHOLDS, SUPPORTED_AUDIO_TYPES } = require('./src/config');
const { ProviderError, createAiEvaluator, createElevenLabsProvider } = require('./src/providers');

class HttpError extends Error { constructor(status, code, message) { super(message); this.status = status; this.code = code; } }
const defaultProviders = () => ({ transcriptionProvider: createElevenLabsProvider(), evaluationProvider: createAiEvaluator() });

function sendJson(response, status, body) { response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); response.end(JSON.stringify(body)); }

function parseMultipart(request) {
  return new Promise((resolve, reject) => {
    let busboy;
    try { busboy = Busboy({ headers: request.headers, limits: { fileSize: ASSESSMENT_THRESHOLDS.limits.maxAudioBytes, files: 1, fields: 8 } }); }
    catch { reject(new HttpError(400, 'invalid_multipart', 'Use multipart form data.')); return; }
    const fields = {}; const chunks = []; let mimeType = ''; let filename = ''; let sawAudio = false; let limitReached = false;
    busboy.on('field', (name, value) => { fields[name] = value; });
    busboy.on('file', (name, stream, info) => {
      if (name !== 'audio' || sawAudio) { stream.resume(); return; }
      sawAudio = true; mimeType = info.mimeType.toLowerCase(); filename = info.filename;
      stream.on('limit', () => { limitReached = true; }); stream.on('data', (chunk) => chunks.push(chunk));
    });
    busboy.on('error', () => reject(new HttpError(400, 'invalid_multipart', 'The upload could not be read.')));
    busboy.on('finish', () => {
      if (limitReached) { reject(new HttpError(413, 'audio_too_large', 'That recording is too long. Try a shorter one.')); return; }
      resolve({ fields, audio: Buffer.concat(chunks), mimeType, filename, sawAudio });
    }); request.pipe(busboy);
  });
}

function validateAssessmentUpload(upload) {
  const expectedText = String(upload.fields.expectedText || '').trim();
  const exerciseType = upload.fields.exerciseType === 'sentence' ? 'sentence' : upload.fields.exerciseType === 'word' ? 'word' : '';
  if (!upload.sawAudio || !upload.audio.length) throw new HttpError(400, 'missing_audio', 'A recording is required.');
  if (!SUPPORTED_AUDIO_TYPES.includes(upload.mimeType)) throw new HttpError(415, 'unsupported_audio', 'This audio format is not supported.');
  if (!expectedText) throw new HttpError(400, 'missing_expected_text', 'Expected text is required.');
  if (expectedText.length > ASSESSMENT_THRESHOLDS.limits.maxExpectedTextLength) throw new HttpError(400, 'expected_text_too_long', 'Expected text is too long.');
  if (!exerciseType) throw new HttpError(400, 'invalid_exercise_type', 'Exercise type must be word or sentence.');
  const durationMs = Number(upload.fields.durationMs || 0);
  return { audio: upload.audio, mimeType: upload.mimeType, expectedText, exerciseType, targetSound: String(upload.fields.targetSound || ''), targetWord: String(upload.fields.targetWord || ''), lessonItemId: String(upload.fields.lessonItemId || ''), durationMs };
}

function createRequestHandler(providerFactory = defaultProviders) {
  return async function handleRequest(request, response) {
    try {
      if (request.method === 'POST' && request.url === '/api/pronunciation/assess') {
        const input = validateAssessmentUpload(await parseMultipart(request));
        const result = await assessPronunciation({ ...input, ...providerFactory() });
        sendJson(response, 200, result); return;
      }
      if (request.method === 'GET' && request.url?.startsWith('/api/pronunciation/reference')) {
        const url = new URL(request.url, 'http://localhost'); const text = String(url.searchParams.get('text') || '').trim();
        if (!text || text.length > ASSESSMENT_THRESHOLDS.limits.maxExpectedTextLength) throw new HttpError(400, 'invalid_text', 'Reference text is required.');
        const audio = await createElevenLabsProvider().synthesize({ text, slow: url.searchParams.get('speed') === 'slow' });
        response.writeHead(200, { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'private, max-age=3600' }); response.end(audio); return;
      }
      if (request.method === 'GET' && (request.url === '/' || request.url === '/index.html' || request.url === '/lessons.js')) {
        const file = request.url === '/lessons.js' ? 'lessons.js' : 'index.html';
        const contentType = file.endsWith('.js') ? 'text/javascript; charset=utf-8' : 'text/html; charset=utf-8';
        response.writeHead(200, { 'Content-Type': contentType, 'Cache-Control': 'no-store' }); response.end(await readFile(join(__dirname, file))); return;
      }
      sendJson(response, 404, { error: { code: 'not_found', message: 'Not found.' } });
    } catch (error) {
      const providerStatus = error instanceof ProviderError ? (error.code.includes('not_configured') ? 503 : error.code.includes('timeout') ? 504 : 502) : null;
      const status = error instanceof HttpError ? error.status : providerStatus || 500;
      const code = error instanceof HttpError || error instanceof ProviderError ? error.code : 'internal_error';
      const message = error instanceof HttpError || error instanceof ProviderError ? error.message : 'Something went wrong. Please try again.';
      sendJson(response, status, { error: { code, message } });
    }
  };
}

function createServer(providerFactory) { return http.createServer(createRequestHandler(providerFactory)); }
if (require.main === module) { const port = Number(process.env.PORT || 3000); createServer().listen(port, () => console.log(`Reading Stars is running at http://localhost:${port}`)); }
module.exports = { HttpError, createRequestHandler, createServer, parseMultipart, validateAssessmentUpload };
