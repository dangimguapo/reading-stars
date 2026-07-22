// @ts-check
'use strict';

const { z } = require('zod');

const evaluatorSchema = z.object({
  clarityScore: z.number().min(0).max(100),
  completenessScore: z.number().min(0).max(100),
  pacingScore: z.number().min(0).max(100),
  overallPronunciationScore: z.number().min(0).max(100),
  likelyCorrectWord: z.boolean(),
  possibleSoundIssue: z.string().nullable(),
  briefReason: z.string(),
  confidence: z.number().min(0).max(100)
}).strict();

class ProviderError extends Error {
  constructor(code, message) { super(message); this.code = code; }
}

function withTimeout(ms) {
  return AbortSignal.timeout(ms);
}

function createElevenLabsProvider({ apiKey = process.env.ELEVENLABS_API_KEY, fetchImpl = fetch } = {}) {
  return {
    async transcribe({ audio, mimeType }) {
      if (!apiKey) throw new ProviderError('transcription_not_configured', 'ElevenLabs transcription is not configured.');
      const form = new FormData();
      form.append('model_id', 'scribe_v1');
      form.append('file', new Blob([new Uint8Array(audio)], { type: mimeType }), `recording.${mimeType.includes('mp4') ? 'm4a' : mimeType.includes('wav') ? 'wav' : 'webm'}`);
      let response;
      try { response = await fetchImpl('https://api.elevenlabs.io/v1/speech-to-text', { method: 'POST', headers: { 'xi-api-key': apiKey }, body: form, signal: withTimeout(20_000) }); }
      catch { throw new ProviderError('transcription_timeout', 'Transcription timed out.'); }
      if (!response.ok) throw new ProviderError('transcription_failed', 'The recording could not be transcribed.');
      const data = await response.json();
      return {
        text: String(data.text || ''), language: data.language_code ? String(data.language_code) : undefined,
        words: (Array.isArray(data.words) ? data.words : []).filter((word) => word.type === 'word').map((word) => ({ text: String(word.text || ''), start: Number(word.start || 0), end: Number(word.end || 0), confidence: typeof word.confidence === 'number' ? word.confidence : undefined }))
      };
    },
    async synthesize({ text, slow = false }) {
      if (!apiKey) throw new ProviderError('tts_not_configured', 'ElevenLabs text to speech is not configured.');
      const voiceId = process.env.ELEVENLABS_VOICE_ID || 'EXAVITQu4vr4xnSDxMaL';
      const response = await fetchImpl(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_128`, {
        method: 'POST', headers: { 'xi-api-key': apiKey, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
        body: JSON.stringify({ text, model_id: 'eleven_multilingual_v2', voice_settings: { speed: slow ? 0.7 : 1 } }), signal: withTimeout(20_000)
      });
      if (!response.ok) throw new ProviderError('tts_failed', 'Reference audio is unavailable.');
      return Buffer.from(await response.arrayBuffer());
    }
  };
}

function createAiEvaluator({ apiKey = process.env.AI_EVALUATION_API_KEY, model = process.env.AI_EVALUATION_MODEL, baseUrl = process.env.AI_EVALUATION_BASE_URL || 'https://api.openai.com/v1', fetchImpl = fetch } = {}) {
  return {
    async evaluate({ audio, mimeType, expectedText, transcript, exerciseType, targetSound, targetWord }) {
      if (!apiKey || !model) throw new ProviderError('evaluation_not_configured', 'AI evaluation is not configured.');
      const format = mimeType.includes('wav') ? 'wav' : mimeType.includes('mpeg') || mimeType.includes('mp3') ? 'mp3' : null;
      if (!format) throw new ProviderError('evaluation_format_unsupported', 'The evaluator cannot inspect this audio format.');
      const prompt = `Evaluate intelligibility for a child reading exercise. Expected: ${JSON.stringify(expectedText)}. Transcript: ${JSON.stringify(transcript)}. Exercise: ${exerciseType}. Target word: ${targetWord || 'none'}. Optional target sound: ${targetSound || 'none'}. Give the target word more weight than short function words. Score clarity, completeness, pacing, and overall from 0-100. Do not judge accent or voice characteristics, diagnose disorders, or claim phoneme certainty. possibleSoundIssue must be approximate, plain-language, null unless confidence is high. Return only JSON with clarityScore, completenessScore, pacingScore, overallPronunciationScore, likelyCorrectWord, possibleSoundIssue, briefReason, confidence.`;
      let response;
      try { response = await fetchImpl(`${baseUrl.replace(/\/$/, '')}/chat/completions`, { method: 'POST', headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ model, temperature: 0, response_format: { type: 'json_object' }, messages: [{ role: 'user', content: [{ type: 'text', text: prompt }, { type: 'input_audio', input_audio: { data: audio.toString('base64'), format } }] }] }), signal: withTimeout(25_000) }); }
      catch { throw new ProviderError('evaluation_timeout', 'AI evaluation timed out.'); }
      if (!response.ok) throw new ProviderError('evaluation_failed', 'AI evaluation failed.');
      const data = await response.json();
      let parsed;
      try { parsed = JSON.parse(data.choices?.[0]?.message?.content || ''); } catch { throw new ProviderError('invalid_evaluation', 'AI evaluation returned invalid JSON.'); }
      const validated = evaluatorSchema.safeParse(parsed);
      if (!validated.success) throw new ProviderError('invalid_evaluation', 'AI evaluation returned an invalid result.');
      return validated.data;
    }
  };
}

module.exports = { ProviderError, createAiEvaluator, createElevenLabsProvider, evaluatorSchema };
