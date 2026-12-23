import { test } from 'node:test';
import assert from 'node:assert/strict';
import { askCv } from '../src/lib/ask.ts';

const tools = (q: string) => {
  const a = askCv(q);
  return a.kind === 'tools' ? [...a.hits, ...a.gaps.map((g) => `!${g}`)] : [a.kind];
};
const topic = (q: string) => {
  const a = askCv(q);
  return a.kind === 'topic' ? a.topic : a.kind === 'group' ? `group:${a.group}` : a.kind;
};

const TOOL_QUESTIONS: Array<[string, string[]]> = [
  ['do you use rust?', ['Rust']], ['Do you use Rust?', ['Rust']], ['RUST', ['Rust']], ['rust!', ['Rust']], ['is rust something you know', ['Rust']], ['usás rust?', ['Rust']],
  ['are you good at go?', ['Go']], ['do you know go', ['Go']], ['go?', ['Go']], ['sabés go?', ['Go']], ['golang', ['Go']], ['programás en Go?', ['Go']],
  ['do you use express?', ['Express']], ['usas rest?', ['REST']], ['cursor?', ['Cursor']], ['conocés notion', ['Notion']], ['lovable', ['Lovable']],
  ['have you worked with aws', ['AWS']], ['¿Trabajaste con Node?', ['Node.js']], ['where did you use typescript', ['TypeScript']], ['tell me about your python experience', ['Python']],
  ['how many years of python do you have?', ['Python']], ['do you know python and kubernetes?', ['Python', '!Kubernetes']], ['any experience with java?', ['!Java']],
  ['do you know spring boot', ['!Spring']], ['can you do sql', ['SQL']], ['manejás docker o k8s?', ['Docker', '!Kubernetes']], ['react or vue?', ['React', '!Vue']],
  ['i need someone who knows postgres', ['PostgreSQL']], ['did you ever touch mongo?', ['MongoDB']], ['clean architecture', ['Clean Architecture']], ['claude', ['Claude Code']],
];
for (const [q, want] of TOOL_QUESTIONS) test(`tool: ${q}`, () => assert.deepEqual(new Set(tools(q)), new Set(want)));

const TOPIC_QUESTIONS: Array<[string, string]> = [
  ['how many years of experience do you have?', 'years'], ['cuántos años de experiencia tenés?', 'years'], ['are you senior?', 'years'], ['¿sos senior o junior?', 'years'], ['years of experience', 'years'],
  ['do you speak english?', 'spoken'], ['hablás inglés?', 'spoken'], ['what languages do you speak', 'spoken'], ['nivel de inglés', 'spoken'], ['idiomas', 'spoken'],
  ['where are you from?', 'location'], ['dónde vivís?', 'location'], ['what is your time zone', 'location'], ['where are you based', 'location'], ['would you relocate?', 'location'],
  ['trabajás remoto?', 'remote'], ['do you work remotely?', 'remote'], ['can you come to the office', 'remote'], ['aceptás híbrido?', 'remote'],
  ['are you available?', 'available'], ['when can you start?', 'available'], ['what are you looking for?', 'available'], ['estás buscando trabajo?', 'available'], ['qué rol buscás', 'available'],
  ['how much do you charge', 'salary'], ['cuánto cobrás?', 'salary'], ['pretensión salarial', 'salary'], ['salary expectations', 'salary'],
  ['what did you study?', 'education'], ['tenés título?', 'education'], ['do you have a degree', 'education'], ['dónde estudiaste', 'education'],
  ['have you led a team?', 'lead'], ['experiencia en gestión de producto', 'lead'], ['do you have product management experience?', 'lead'], ['trabajaste con clientes?', 'lead'],
  ['what is your biggest achievement', 'impact'], ['cuál es tu mayor logro?', 'impact'], ['what have you automated?', 'impact'],
  ['do you use AI?', 'ai'], ['cómo usás la IA?', 'ai'], ['do you build ai agents', 'ai'],
  ['do you write tests?', 'testing'], ['hacés testing?', 'testing'],
  ['what databases do you know?', 'group:data'], ['qué bases de datos usás', 'group:data'], ['what programming languages do you know?', 'group:lang'], ['qué lenguajes manejás', 'group:lang'],
  ['which cloud services do you use', 'group:cloud'], ['sabés de nube?', 'group:cloud'], ['frameworks?', 'group:web'], ['what is your tech stack?', 'group:all'], ['qué tecnologías usás', 'group:all'],
  ['do you know design patterns or architecture', 'group:arch'],
  ['where have you worked?', 'experience'], ['dónde trabajaste?', 'experience'], ['what companies did you work for', 'experience'], ['your last job', 'experience'],
  ['show me your projects', 'projects'], ['tenés proyectos propios?', 'projects'], ['how can I contact you?', 'contact'], ['cómo te contacto', 'contact'], ['cuál es tu linkedin', 'contact'], ['can i see your resume', 'cv'],
  ['who are you?', 'about'], ['quién sos', 'about'], ['tell me about yourself', 'about'], ['hello', 'hello'], ['hola!', 'hello'], ['thanks!', 'thanks'], ['gracias', 'thanks'],
];
for (const [q, want] of TOPIC_QUESTIONS) test(`topic: ${q}`, () => assert.equal(topic(q), want));

test('a typo is corrected and said out loud', () => {
  for (const [q, name] of [['sabes pyton?', 'Python'], ['do you use typscript', 'TypeScript'], ['kuberntes', 'Kubernetes'], ['dokcer?', 'Docker']] as const) {
    const a = askCv(q);
    assert.ok(a.kind === 'tools' && a.guess === name, `${q} -> ${JSON.stringify(a)}`);
  }
});
test('a technology nobody listed is named, not ignored', () => {
  assert.deepEqual(askCv('do you use Haskell?'), { kind: 'missing', term: 'Haskell' });
  assert.deepEqual(askCv('¿Sabés Fortran?'), { kind: 'missing', term: 'Fortran' });
  assert.deepEqual(askCv('cobol'), { kind: 'missing', term: 'cobol' });
});
test('everyday words are not taken for tools', () => {
  assert.deepEqual(tools('can you go remote?'), ['topic']);
  assert.deepEqual(tools('do you rest on sundays and party on fridays or not'), ['unknown']);
});
test('years next to a tool adds what the CV can answer', () => {
  const a = askCv('how many years of python?');
  assert.ok(a.kind === 'tools' && a.years);
});

const CV = [
  { title: 'Backend & AI Solutions Engineer · TechBite / Savvy', text: 'Critical automations and serverless architecture.' },
  { title: 'Education · UTN · ITBA · Tzuzul Code', text: 'Backend bootcamp.' },
  { title: 'Cartera', text: 'Portfolio tracker for Argentine instruments.' },
  { title: '', text: 'I integrate systems through REST APIs and webhooks.', words: 'webhook' },
];
for (const [q, want] of [['tell me about savvy', 0], ['utn', 1], ['what is cartera?', 2], ['do you know webhooks?', 3], ['qué es Cartera', 2]] as const)
  test(`text search: ${q}`, () => {
    const a = askCv(q, CV);
    assert.ok(a.kind === 'passages' && a.found[0] === CV[want], JSON.stringify(a));
  });
for (const [q, want] of [['do you know js?', ['JavaScript']], ['sabés js y ts?', ['JavaScript', 'TypeScript']], ['next js', ['Next.js']], ['node js', ['Node.js']], ['have you used gpt', ['ChatGPT']], ['do you have go experience', ['Go']], ['rag', ['!RAG']]] as const)
  test(`tool: ${q}`, () => assert.deepEqual(new Set(tools(q)), new Set(want)));
for (const [q, want] of [['how old are you', 'age'], ['cuántos años tenés?', 'age'], ['sos una ia?', 'bot'], ['are you a robot', 'bot'], ['cómo hiciste esta página', 'site'], ['why should i hire you', 'impact'], ['en qué sos bueno', 'impact'], ['weaknesses', 'weak'], ['sos fullstack?', 'profile'], ['part time?', 'terms'], ['háblame de ti', 'about'], ['cómo te llamas', 'about'], ['where can i see your code', 'projects'], ['hace cuánto que programás', 'years'], ['dame tu mail', 'contact'], ['where do you work now', 'experience'], ['can you build a chatbot', 'ai']] as const)
  test(`topic: ${q}`, () => assert.equal(topic(q), want));
test('small talk is not reported as missing from the CV', () => {
  for (const q of ['do you like coffee', 'ok then sure', '???']) assert.equal(askCv(q).kind, 'unknown', q);
});
