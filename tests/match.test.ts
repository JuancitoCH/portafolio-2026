import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matchOffer, readOffer, TOOL_PATTERNS } from '../src/lib/match.ts';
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

test('lower-case lists find names that are also words', () => {
  assert.deepEqual(new Set(names('stack: node, go, rust, express')), new Set(['Node.js', 'Go', 'Rust', 'Express']));
});

const offer = `Senior Backend Engineer (fully remote)
Requirements:
- 6+ years of experience in backend development
- Node.js, TypeScript and PostgreSQL
- Advanced English
Nice to have:
- Kubernetes
- Docker
We offer:
- Paid holidays`;
test('separates required from optional', () => {
  const r = readOffer(offer);
  assert.deepEqual(new Set(r.hits), new Set(['Node.js', 'TypeScript', 'PostgreSQL', 'Docker']));
  assert.deepEqual(new Set(r.optional), new Set(['Kubernetes', 'Docker']));
});
test('reads the conditions of the offer', () => {
  assert.deepEqual(readOffer(offer).conditions, [{ kind: 'years', value: 6 }, { kind: 'english' }, { kind: 'remote' }]);
  assert.deepEqual(readOffer('Modalidad híbrida. Experiencia mínima de 3 años. Inglés B2. Título universitario.').conditions, [{ kind: 'years', value: 3 }, { kind: 'english' }, { kind: 'office' }, { kind: 'degree' }]);
  assert.deepEqual(readOffer('A company with 20 years of history. Python.').conditions, []);
});
test('an inline "plus" only affects its sentence', () => {
  assert.deepEqual(readOffer('Python is required. Docker is a plus. AWS every day.').optional, ['Docker']);
  assert.deepEqual(readOffer('Requisitos: Node.js y AWS. Suma experiencia con Redis.').optional, ['Redis']);
});
test('hybrid is on-site work in both languages, even next to "remote"', () => {
  for (const text of ['Hybrid, Madrid', 'Modalidad híbrida', 'Hybrid or remote', 'On-site role']) assert.deepEqual(readOffer(text).conditions, [{ kind: 'office' }], text);
});
