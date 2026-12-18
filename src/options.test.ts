import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  defaultValue,
  fillValues,
  groupOptions,
  moveValue,
  optionsErrors,
  parseText,
  parseValue,
  readFieldParameters,
  serializeValue,
  usableOptions,
} from './options.ts';

test('parseText', () => {
  assert.deepEqual(parseText(' Red \r\n\n b | Blue | navy\nc |\n| d\nE\te\nF\t\nG\tg\tLetters'), [
    { label: 'Red', value: 'Red', group: '' },
    { label: 'Blue | navy', value: 'b', group: '' },
    { label: 'c', value: 'c', group: '' },
    { label: 'd', value: 'd', group: '' },
    { label: 'E', value: 'e', group: '' },
    { label: 'F', value: 'F', group: '' },
    { label: 'G', value: 'g', group: 'Letters' },
  ]);
});

test('default values', () => {
  assert.equal(defaultValue('  Navy  Blue '), 'navy-blue');
  assert.deepEqual(
    parseText('Navy Blue\nDark Red\tDR', defaultValue).map((o) => o.value),
    ['navy-blue', 'DR'],
  );
  const rows = [
    { label: 'Navy Blue', value: '', group: '' },
    { label: 'Red', value: 'Keep Me', group: '' },
  ];
  assert.deepEqual(fillValues(rows).map((o) => o.value), ['navy-blue', 'Keep Me']);
  // Saved rows and saved text keep the value that records already hold
  assert.equal(usableOptions(rows)[0].value, 'Navy Blue');
  assert.equal(readFieldParameters({ options: 'Navy Blue' }).options[0].value, 'Navy Blue');
});

test('readFieldParameters takes text, rows and junk', () => {
  const rows = [{ label: 'Blue', value: 'b', group: '' }];
  assert.deepEqual(readFieldParameters({ options: 'b | Blue' }).options, rows);
  assert.deepEqual(readFieldParameters({ options: rows }).options, rows);
  assert.deepEqual(readFieldParameters({}).options, []);
  assert.deepEqual(readFieldParameters({ options: [null] }).options, [
    { label: '', value: '', group: '' },
  ]);
});

test('usableOptions', () => {
  assert.deepEqual(
    usableOptions([
      { label: ' A ', value: '', group: '' },
      { label: '', value: ' ', group: '' },
      { label: 'Again', value: 'A', group: '' },
    ]),
    [{ label: 'A', value: 'A', group: '' }],
  );
});

test('optionsErrors', () => {
  assert.equal(optionsErrors([{ label: 'A', value: 'a', group: '' }, { label: '', value: '', group: '' }]), undefined);
  assert.match(optionsErrors([{ label: '', value: '', group: '' }]) as string, /at least one/);
  assert.deepEqual(
    optionsErrors([
      { label: 'A', value: 'a', group: '' },
      { label: 'B', value: 'a', group: '' },
      { label: '', value: 'c', group: '' },
    ]),
    [
      undefined,
      { value: 'Each value can be used only once.' },
      { label: 'Enter a label.' },
    ],
  );
});

test('parseValue', () => {
  for (const empty of [null, undefined, '', 'null', '[]']) {
    assert.deepEqual(parseValue(empty), []);
  }
  assert.deepEqual(parseValue('["a","b"]'), ['a', 'b']);
  for (const other of ['{oops', '{"a":1}', '"a"', '[1]', 3]) {
    assert.equal(parseValue(other), null);
  }
});

test('serializeValue keeps the order and drops repeated values', () => {
  assert.equal(serializeValue(['c', 'old', 'a', 'a']), '["c","old","a"]');
  assert.equal(serializeValue([]), null);
});

test('moveValue', () => {
  assert.deepEqual(moveValue(['a', 'b', 'c'], 'a', 2), ['b', 'c', 'a']);
  assert.deepEqual(moveValue(['a', 'b', 'c'], 'c', 0), ['c', 'a', 'b']);
  assert.deepEqual(moveValue(['a', 'b', 'c'], 'b', 1), ['a', 'b', 'c']);
});

test('groupOptions', () => {
  const [a, b, c, d] = parseText('a\t\tY\nb\t\tX\nc\nd\t\tY');
  assert.deepEqual(groupOptions([a, b, c, d]), [
    ['', [c]],
    ['Y', [a, d]],
    ['X', [b]],
  ]);
  assert.deepEqual(groupOptions([]), []);
});
