const { test } = require('node:test');
const assert = require('node:assert/strict');
const { analyse } = require('./leaning.js');
const left = 'We should raise taxes on the wealthy. We must expand universal healthcare.';
const right = 'We should cut corporate taxes. We must reduce business regulations.';
test('clearly advocated left and right examples move in opposite directions', () => {
  assert.equal(analyse(left, 'en-GB').label, 'Leans left');
  assert.equal(analyse(right, 'en-US').label, 'Leans right');
  assert.ok(analyse(left).score < 0);
  assert.ok(analyse(right).score > 0);
});
test('mixed signals, not a pure neutral result', () => {
  assert.equal(analyse(`${left} ${right}`).label, 'Mixed signals');
  assert.equal(analyse(`${left} ${right}`).score, 0);
});
test('nonpolitical, repetitive single cue, or declared non-English has no marker', () => {
  assert.equal(analyse('Add a teaspoon of salt to the pasta water.').score, null);
  assert.equal(analyse('We should raise the minimum wage. '.repeat(10)).score, null);
  assert.equal(analyse(left, 'de-DE').score, null);
});
test('topics, party names, questions, quotes, attribution and negation do not count as support', () => {
  const headlines = 'Taxes, abortion, Democrats, Republicans, minimum wage and healthcare were discussed.';
  const reported = `Her opponent said, “${left}” The senator argued we should cut corporate taxes and reduce business regulations.`;
  const counter = "We shouldn't raise taxes on the wealthy or expand universal healthcare. Should we cut corporate taxes or reduce business regulations?";
  for (const sample of [headlines, reported, counter]) assert.equal(analyse(sample).score, null);
});
