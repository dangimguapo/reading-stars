// @ts-check
'use strict';

const { ASSESSMENT_THRESHOLDS } = require('./config');
const { compareTranscript } = require('./transcript');

const clamp = (value) => Math.round(Math.max(0, Math.min(100, Number(value) || 0)));

function timingDiagnostics(words, suppliedDurationMs) {
  const timed = (words || []).filter((word) => Number.isFinite(word.start) && Number.isFinite(word.end));
  const speechDurationMs = timed.length ? Math.max(0, (timed[timed.length - 1].end - timed[0].start) * 1000) : suppliedDurationMs;
  const pauses = timed.slice(1).map((word, index) => Math.max(0, word.start - timed[index].end));
  return { durationMs: Math.round(suppliedDurationMs || speechDurationMs || 0), longestPauseMs: Math.round(Math.max(0, ...pauses) * 1000), speakingRateWpm: speechDurationMs ? Math.round(timed.length / (speechDurationMs / 60_000)) : null };
}

function controlledFeedback(status, possibleSoundIssue) {
  if (status === 'passed') return { childMessage: 'Great reading!', parentMessage: 'The expected text was recognized clearly.', focusSound: null, retryTip: null };
  if (status === 'practice_recommended') return { childMessage: possibleSoundIssue ? 'Good effort. Listen to the tricky sound and try again.' : 'Almost there. Let’s try that one more time.', parentMessage: 'The intended text was recognized, but clarity or pacing could improve.', focusSound: possibleSoundIssue || null, retryTip: 'Replay the example, then speak at a comfortable pace.' };
  if (status === 'unusable_audio') return { childMessage: 'I couldn’t hear that clearly. Let’s try again.', parentMessage: 'The recording was too short, silent, clipped, or could not be transcribed.', focusSound: null, retryTip: 'Move closer to the microphone and try somewhere quieter.' };
  return { childMessage: 'Good try. Listen once more, then say it again.', parentMessage: 'The expected text was missing or the transcript match was low.', focusSound: null, retryTip: 'Say the whole word or sentence after replaying it.' };
}

function unusableAssessment(expectedText, durationMs) {
  return { status: 'unusable_audio', expectedText, recognizedText: null, scores: { transcriptMatch: 0, clarity: null, completeness: null, pacing: null, overall: 0 }, feedback: controlledFeedback('unusable_audio', null), diagnostics: { durationMs, speechDetected: false, tooQuiet: false, clipped: false, backgroundNoiseLikely: false, evaluatorConfidence: null }, providerData: { transcriptionProvider: 'elevenlabs-scribe', evaluationProvider: 'not-run' } };
}

async function assessPronunciation({ audio, mimeType, expectedText, exerciseType, targetSound, targetWord, durationMs, transcriptionProvider, evaluationProvider }) {
  if (durationMs < ASSESSMENT_THRESHOLDS.limits.minDurationMs || durationMs > ASSESSMENT_THRESHOLDS.limits.maxDurationMs) return unusableAssessment(expectedText, durationMs);
  let transcription;
  try { transcription = await transcriptionProvider.transcribe({ audio, mimeType }); }
  catch (error) {
    if (error?.code === 'transcription_failed') return unusableAssessment(expectedText, durationMs);
    throw error;
  }
  if (!transcription.text.trim()) return unusableAssessment(expectedText, durationMs);
  const match = compareTranscript(expectedText, transcription.text, targetWord);
  const timing = timingDiagnostics(transcription.words, durationMs);
  let evaluation = null;
  try { evaluation = await evaluationProvider.evaluate({ audio, mimeType, expectedText, transcript: transcription.text, exerciseType, targetSound, targetWord }); } catch { /* Transcript scoring is the intentional resilient fallback. */ }
  const clarity = evaluation ? clamp(evaluation.clarityScore) : null;
  const completeness = evaluation ? clamp(evaluation.completenessScore) : Math.round((match.intendedRecognized ? 1 : Math.max(0, 1 - match.missing.length / Math.max(1, expectedText.split(/\s+/).length))) * 100);
  const pacing = evaluation ? clamp(evaluation.pacingScore) : null;
  const overall = evaluation ? clamp(match.score * .45 + Number(clarity) * .3 + completeness * .15 + Number(pacing) * .1) : clamp(match.score * .8 + completeness * .2);
  const usable = true;
  let status = 'retry';
  if (usable && match.score >= ASSESSMENT_THRESHOLDS.passed.transcriptMatch && match.intendedRecognized && clarity !== null && clarity >= ASSESSMENT_THRESHOLDS.passed.clarity && overall >= ASSESSMENT_THRESHOLDS.passed.overall) status = 'passed';
  else if (usable && match.score >= ASSESSMENT_THRESHOLDS.practiceRecommended.transcriptMatch && match.intendedRecognized && overall >= ASSESSMENT_THRESHOLDS.practiceRecommended.overall) status = 'practice_recommended';
  const possibleSoundIssue = evaluation && evaluation.confidence >= 70 ? evaluation.possibleSoundIssue : null;
  return {
    status, expectedText, recognizedText: transcription.text,
    scores: { transcriptMatch: match.score, clarity, completeness, pacing, overall },
    feedback: controlledFeedback(status, possibleSoundIssue),
    diagnostics: { durationMs: timing.durationMs, speechDetected: true, tooQuiet: false, clipped: false, backgroundNoiseLikely: Boolean(evaluation && evaluation.confidence < 45), evaluatorConfidence: evaluation ? clamp(evaluation.confidence) : null, longestPauseMs: timing.longestPauseMs, speakingRateWpm: timing.speakingRateWpm, missingWords: match.missing, repeatedWords: match.repeated, soundFeedbackIsApproximate: Boolean(possibleSoundIssue) },
    providerData: { transcriptionProvider: 'elevenlabs-scribe', evaluationProvider: evaluation ? 'ai-audio-adapter' : 'transcript-fallback' }
  };
}

module.exports = { assessPronunciation, controlledFeedback, timingDiagnostics, unusableAssessment };
