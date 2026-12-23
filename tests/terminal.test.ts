import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COMMANDS, parseCommand, suggest } from '../src/lib/terminal.ts';

test('every command runs with or without the slash', () => {
  for (const { name } of COMMANDS) {
    assert.equal(parseCommand(`/${name}`)?.cmd, name);
    if (name !== 'go') assert.equal(parseCommand(name)?.cmd, name);
  }
});
test('Spanish words keep working even if the menu is in English', () => {
  assert.equal(parseCommand('/ayuda')?.cmd, 'help');
  assert.equal(parseCommand('  Proyectos ')?.cmd, 'projects');
  assert.deepEqual(parseCommand('ir nube'), { cmd: 'go', arg: 'nube' });
});
test('/go needs a known section; the bare word is the language', () => {
  assert.deepEqual(parseCommand('/go career'), { cmd: 'go', arg: 'trayectoria' });
  assert.deepEqual(parseCommand('/go mars'), { cmd: 'unknown', arg: '/go mars' });
  assert.deepEqual(parseCommand('go'), { cmd: 'ask', arg: 'go' });
});
test('/stack accepts a group', () => assert.deepEqual(parseCommand('/stack cloud'), { cmd: 'stack', arg: 'cloud' }));
test('an unknown slash command is reported', () => assert.deepEqual(parseCommand('/dance'), { cmd: 'unknown', arg: '/dance' }));
test('a sentence is a question', () => assert.deepEqual(parseCommand('¿Usás Python?'), { cmd: 'ask', arg: '¿Usás Python?' }));
test('empty input does nothing', () => assert.equal(parseCommand('   '), null));

const values = (t: string) => suggest(t).map((s) => s.value);
test('the slash alone lists every command', () => assert.equal(suggest('/').length, COMMANDS.length));
test('typing narrows the list, best match first', () => {
  assert.deepEqual(values('/pro'), ['/projects']);
  assert.equal(values('/c')[0], '/contact');
  assert.deepEqual(values('/proy'), ['/projects']);
  assert.deepEqual(values('/zzz'), []);
});
test('a command with options lists them', () => {
  assert.ok(values('/go ').includes('/go cloud'));
  assert.deepEqual(values('/go ca'), ['/go career']);
  assert.ok(values('/stack ').includes('/stack data'));
});
test('no slash, no list', () => assert.deepEqual(suggest('python'), []));
