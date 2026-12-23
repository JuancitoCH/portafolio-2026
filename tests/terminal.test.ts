import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCommand } from '../src/lib/terminal.ts';

test('accepts both languages, any case and accents', () => {
  assert.deepEqual(parseCommand('  Ayuda '), { cmd: 'help', arg: '' });
  assert.deepEqual(parseCommand('PROJECTS'), { cmd: 'projects', arg: '' });
  assert.deepEqual(parseCommand('ir Nube'), { cmd: 'go', arg: 'nube' });
  assert.deepEqual(parseCommand('go career'), { cmd: 'go', arg: 'trayectoria' });
});
test('an unknown section keeps the text so the reply can name it', () => {
  assert.deepEqual(parseCommand('ir marte'), { cmd: 'go', arg: '?marte' });
});
test('anything else is a question about the CV', () => {
  assert.deepEqual(parseCommand('¿Usás Python?'), { cmd: 'ask', arg: '¿Usás Python?' });
});
test('empty input does nothing', () => assert.equal(parseCommand('   '), null));
