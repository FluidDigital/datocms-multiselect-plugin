import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  optionsErrors,
  parseText,
  parseValue,
  readFieldParameters,
  serializeValue,
  usableOptions,
} from './options.ts';

test('parseText', () => {
  assert.deepEqual(parseText(' Red \r\n\n b | Blue | navy\nc |\n| d\nE\te\nF\t'), [
    { label: 'Red', value: 'Red' },
    { label: 'Blue | navy', value: 'b' },
    { label: 'c', value: 'c' },
    { label: 'd', value: 'd' },
    { label: 'E', value: 'e' },
    { label: 'F', value: 'F' },
  ]);
});

test('readFieldParameters takes text, rows and junk', () => {
  const rows = [{ label: 'Blue', value: 'b' }];
  assert.deepEqual(readFieldParameters({ options: 'b | Blue' }).options, rows);
  assert.deepEqual(readFieldParameters({ options: rows }).options, rows);
  assert.deepEqual(readFieldParameters({}).options, []);
  assert.deepEqual(readFieldParameters({ options: [null] }).options, [
    { label: '', value: '' },
  ]);
});

test('usableOptions', () => {
  assert.deepEqual(
    usableOptions([
      { label: ' A ', value: '' },
      { label: '', value: ' ' },
      { label: 'Again', value: 'A' },
    ]),
    [{ label: 'A', value: 'A' }],
  );
});

test('optionsErrors', () => {
  assert.equal(optionsErrors([{ label: 'A', value: 'a' }, { label: '', value: '' }]), undefined);
  assert.match(optionsErrors([{ label: '', value: '' }]) as string, /at least one/);
  assert.deepEqual(
    optionsErrors([
      { label: 'A', value: 'a' },
      { label: 'B', value: 'a' },
      { label: '', value: 'c' },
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

test('serializeValue', () => {
  const options = parseText('a\nb\nc');
  assert.equal(serializeValue(['c', 'old', 'a', 'a'], options), '["a","c","old"]');
  assert.equal(serializeValue([], options), null);
});
