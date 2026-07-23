// @ts-check
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const catalog = require('../lessons');

test('catalog has progressive K–2 grades with complete lessons', () => {
  assert.deepEqual(catalog.map((grade) => grade.id), ['kindergarten', 'grade-1', 'grade-2']);
  catalog.forEach((grade) => {
    assert.ok(grade.lessons.length >= 3);
    grade.lessons.forEach((lesson) => {
      assert.ok(lesson.steps.length >= 4);
      assert.equal(lesson.steps[lesson.steps.length - 1]?.type, 'sentence');
    });
  });
});

test('every word sound-unit sequence preserves its spelling', () => {
  catalog.flatMap((grade) => grade.lessons).flatMap((lesson) => lesson.steps)
    .filter((step) => step.type === 'word')
    .forEach((step) => {
      assert.equal(step.soundUnits.map((soundUnit) => soundUnit.text).join(''), step.word);
    });
});

test('digraph lesson groups letter teams as one sound unit', () => {
  const digraphLesson = catalog[1].lessons.find((lesson) => lesson.id === 'digraphs');
  if (!digraphLesson) throw new Error('Digraph lesson is missing');
  assert.deepEqual(digraphLesson.steps[0]?.soundUnits.map((soundUnit) => soundUnit.text), ['th', 'i', 'n']);
  assert.equal(digraphLesson.steps[0]?.soundUnits[0]?.type, 'sound-team');
});

test('the browser loads the lesson catalog relative to index.html', () => {
  const html = readFileSync(join(__dirname, '..', 'index.html'), 'utf8');
  assert.match(html, /<script src="\.\/lessons\.js"><\/script>/);
});
