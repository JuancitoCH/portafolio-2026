import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matchOffer, TOOL_PATTERNS } from '../src/lib/match.ts';
import { evidence, stack } from '../src/data/cv.ts';

const names = (text: string) => matchOffer(text).hits;

test('every tool in the CV has a pattern that finds its own name', () => {
  for (const tool of stack) {
    assert.ok(TOOL_PATTERNS[tool], `missing pattern: ${tool}`);
    assert.ok(names(`We use ${tool}.`).includes(tool), `not found: ${tool}`);
  }
});

test('evidence only names tools that are in the stack', () => {
  for (const tool of Object.keys(evidence)) assert.ok((stack as readonly string[]).includes(tool), tool);
});

test('finds lower-case names and aliases', () => {
  assert.deepEqual(new Set(names('node, react, postgres, golang, gcp and restful services')), new Set(['Node.js', 'React', 'PostgreSQL', 'Go', 'Google Cloud', 'REST']));
});

test('reads Spanish offers', () => {
  assert.deepEqual(new Set(names('Arquitectura orientada a eventos y microservicios')), new Set(['Event-driven', 'Microservices']));
});

test('reports what the CV does not have', () => {
  const r = matchOffer('Java, Kubernetes, C#, .NET and TypeScript');
  assert.deepEqual(r.hits, ['TypeScript']);
  assert.deepEqual(new Set(r.gaps), new Set(['Java', 'Kubernetes', 'C#', '.NET']));
});

test('does not claim look-alikes', () => {
  assert.deepEqual(matchOffer('React Native').hits, []);
  assert.deepEqual(matchOffer('React Native').gaps, ['React Native']);
  assert.deepEqual(matchOffer('SQL Server').hits, []);
  assert.deepEqual(matchOffer('JavaScript').gaps, []);
  assert.deepEqual(names('You will go the extra mile, express ideas and rest well. Go to market, Go-live.'), []);
});

test('empty or unrelated text gives nothing', () => {
  assert.deepEqual(matchOffer('We sell bread.'), { hits: [], gaps: [] });
});
