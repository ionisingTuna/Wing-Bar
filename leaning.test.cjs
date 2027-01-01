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


test('expanded policy set: housing, transport, guns, schools and borders', () => {
  const housing = 'We should introduce rent controls. We must fund public transit.';
  const schools = 'We should expand school choice. We must increase defence spending.';
  assert.equal(analyse(housing, 'en-GB').label, 'Leans left');
  assert.equal(analyse(schools, 'en-US').label, 'Leans right');
  assert.ok(analyse(housing).signals.includes('Left: Rent controls'));
  assert.ok(analyse(schools).signals.includes('Right: School choice'));
  assert.ok(analyse('We should pass stricter gun control. We must introduce rent controls.').signals.includes('Left: Gun control'));
  assert.ok(analyse('We should build the border wall. We must require voter id.').signals.includes('Right: Border security'));
});
test('new cues still ignore negation, questions and attribution', () => {
  assert.equal(analyse("We shouldn't introduce rent controls or fund public transit.").score, null);
  assert.equal(analyse('Should we expand school choice or increase defence spending?').score, null);
  assert.equal(analyse('The mayor said we should introduce rent controls and fund public transit.').score, null);
});
test('a single new cue alone is not enough for a marker', () => {
  assert.equal(analyse('We should introduce rent controls.').score, null);
});
