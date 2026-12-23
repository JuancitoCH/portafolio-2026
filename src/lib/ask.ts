// Finds what a question is about and where the CV answers it. Patterns only: no AI, and every answer comes from the site's own copy.
import { stackGroups, type StackGroup } from '../data/cv.ts';
import { ALL_NAMES, matchOffer } from './match.ts';

export type Topic =
  | 'years' | 'spoken' | 'location' | 'remote' | 'available' | 'salary' | 'education' | 'lead' | 'impact' | 'ai' | 'testing'
  | 'age' | 'terms' | 'profile' | 'weak' | 'bot' | 'site' | 'experience' | 'projects' | 'contact' | 'cv' | 'about' | 'hello' | 'thanks';
export type Answer =
  | { kind: 'tools'; hits: string[]; gaps: string[]; guess?: string; years?: boolean }
  | { kind: 'topic'; topic: Topic }
  | { kind: 'group'; group: StackGroup | 'all' }
  | { kind: 'passages'; found: Passage[] }
  | { kind: 'missing'; term: string }
  | { kind: 'unknown' };

/** A piece of the CV the question can land on. `words` also match but are not shown. */
export interface Passage { title: string; text: string; words?: string }

const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');

/** Everyday words that name a tool only when they are the object of the question: "do you know go?", "usás rest?". */
const VERB = String.raw`(?:use|used|using|know|knows|with|in|at|en|con|usas|usaste|usar|sabes|conoces|manejas|about|learn|write|code|program|programas|have|your|and|or|y|o|de)`;
const AMBIGUOUS: Record<string, string> = { go: 'Go', rest: 'REST' };
/** In a question these can only be the tool, whatever the case. */
const LOOSE: Record<string, string> = {
  express: 'Express', cursor: 'Cursor', augment: 'Augment', lovable: 'Lovable', notion: 'Notion', spring: 'Spring Boot', swift: 'Swift', oracle: 'Oracle', rails: 'Rails', jest: 'Jest',
  '(?<!\\.)(?<!(?:node|next|nest|vue|react|express) )js': 'JavaScript', ts: 'TypeScript', gpt: 'ChatGPT', openai: 'ChatGPT', rag: 'RAG',
};

/** Rewrites the question so the offer patterns, which are strict on purpose, can read it. */
const clarify = (question: string) => {
  let q = question.normalize('NFD').replace(/\p{M}/gu, '');
  for (const [word, name] of Object.entries(AMBIGUOUS)) q = q.replace(new RegExp(`(^\\W*|\\b${VERB}\\s+)${word}(?=\\s*(?:$|[?!.,]|(?:and|or|y|o|experience)\\b))`, 'gi'), `$1${name}`);
  for (const [word, name] of Object.entries(LOOSE)) q = q.replace(new RegExp(`\\b${word}\\b`, 'gi'), name);
  return q;
};

// Order matters: the first pattern that fits wins, so the specific ones go first.
const TOPICS: Array<[Topic | `group:${StackGroup | 'all'}`, RegExp]> = [
  ['bot', /\brobot|\bbot\b|are you (?:an? )?(?:real|human|ai\b|person)|(?:sos|eres) (?:una? )?(?:ia\b|humano|persona|real)/],
  ['site', /this (?:site|page|website|portfolio)|(?:esta|la) (?:pagina|web)|este (?:sitio|portafolio)|quien hizo/],
  ['age', /how old|\bage\b|\bedad\b|cuantos anos (?:tenes|tienes)\W*$/],
  ['weak', /weak|debilidad|improve|mejorar/],
  ['terms', /contractor|part.?time|full.?time|\bvisa\b|contrato|jornada|monotribut|invoice you/],
  ['impact', /strength|fortaleza|good at\W*$|en que (?:sos|eres) buen|should (?:i|we) hire|deberia(?:mos)? contratar/],
  ['salary', /salar|\brate\b|sueldo|pretension|\bcobr|\bcharge|\bcost\b|compensation/],
  ['spoken', /english|\bingles|spanish|\bespanol|idioma|\bspeak|\bhabl(?:as?|o)\b/],
  ['cv', /\b(?:cv|resume|curriculum)\b/],
  ['contact', /contact|\be?-?mail|correo|linkedin|github|phone|telefono|whatsapp|reach you|(?:write|escrib)\w* (?:to )?(?:you|te)\b|escribirte|get in touch/],
  ['group:data', /databases?|bases? de datos|nosql/],
  ['group:lang', /(?:programming|coding) language|lenguaje|languages?\b/],
  ['group:cloud', /\bcloud\b|\bnube\b|devops|infra/],
  ['group:arch', /architect|arquitect|patterns?|patrones|\bsolid\b|hexagonal/],
  ['ai', /\b(?:ai|ia|llms?|agents?|agentes?|prompts?|chatbots?)\b|artificial/],
  ['testing', /\btest/],
  ['lead', /\b(?:lead|led|leader\w*|mentor\w*|manag\w*|product|producto|lider\w*|gestion\w*|team|equipos?|clients?|clientes?|stakeholders?)\b/],
  ['remote', /remot|hybrid|hibrid|on-?site|presencial|\boffice|oficina/],
  ['education', /stud(?:y|ied|ies)|estudi|degree|universi|college|educat|formacion|titulo|carrera|bootcamp|certif|graduat/],
  ['location', /\bhours\b|\bhorario|where (?:are|do) you (?:live|from|based)|where.*(?:live|from|based)|\blocat|\bbased\b|ubicac|donde (?:vivis|vives|estas|sos|eres)|de donde|time ?zone|zona horaria|relocat|mudar|reubic|\bcountry|\bpais\b/],
  ['available', /availab|disponib|looking for|busc|\bstart\b|empezar|open to|\bhire|contratar|notice period|what role|que rol/],
  ['years', /\byears?\b|\banos?\b|senior|\bjunior|how long|cuanto tiempo|how much experience|cuanta experiencia|hace cuanto|desde cuando|since when|\blevel\b|\bnivel\b/],
  ['impact', /achiev|impact|\bproud|logro|result|automat|orgullo/],
  ['projects', /project|proyecto|portfolio|portafolio|\bdemo|repositor|side work|(?:your|see|the) code\b|(?:tu|ver|el) codigo/],
  ['experience', /work(?:ed|ing)? (?:for|at|before)|\bworked\b|\bjobs?\b|compan|empresa|\bwork\b|trabaj|experien|employ|career|trayectoria/],
  ['profile', /full.?stack|back-?end|front-?end/],
  ['group:web', /frameworks?|\bapis?\b/],
  ['group:tools', /integrac|integrat/],
  ['group:all', /\bstack\b|\btools?\b|\btech\b|technolog|tecnolog|herramient|skills?|habilidades|sabes hacer|can you do/],
  ['about', /who are you|about you|yourself|quien (?:sos|eres)|sobre vos|sobre ti|present(?:ate|arte)|what do you do|que haces|a que te dedicas|(?:contame|cuentame|hablame) (?:de|sobre) (?:ti|vos)|your name|te llamas|tu nombre/],
  ['hello', /^\W*(?:hi|hello|hey|hola|buenas|buen dia|good (?:morning|afternoon|evening))\b/],
  ['thanks', /thank|gracias|^\W*(?:bye|chau|adios)\b/],
];

/** Damerau-Levenshtein, stopping early: only near misses matter. */
function distance(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  const d = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i ? (j ? 0 : i) : j)));
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1];
      d[i]![j] = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + (same ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i]![j] = Math.min(d[i]![j]!, d[i - 2]![j - 2]! + 1);
    }
  return d[a.length]![b.length]!;
}

/** Real words one letter away from a tool. */
const NOT_TYPOS = new Set(['reach', 'react', 'flash', 'black', 'slick', 'stack', 'party', 'spare', 'sparks', 'motion', 'nation', 'option', 'native', 'course', 'figure', 'spring', 'string', 'curso']);
function nearest(words: string[]) {
  for (const w of words) {
    if (w.length < 5 || NOT_TYPOS.has(w)) continue;
    const name = ALL_NAMES.find((n) => !n.includes(' ') && n.length > 4 && distance(w, plain(n)) <= (w.length >= 8 ? 2 : 1));
    if (name) return name;
  }
  return null;
}

/** What is left of "do you use X?" once the question words are gone. */
const FILLER = new Set(
  ('a an the do does did you your u have has had ever any some use used using know known knows familiar experience with in at of for to is are was can could would work worked working touch tried like good and or i me my about tell what which how something someone need ' +
    'usas usaste usa sabes conoces manejas trabajas trabajaste hiciste tenes tienes experiencia con en de el la los las un una algo alguna vez vos tu te sobre que cual y o programas programar haces hacer').split(' '),
);

/** Passages that share the meaningful words of the question, best first. */
function search(words: string[], passages: readonly Passage[]): Passage[] {
  if (!words.length) return [];
  const same = (a: string, b: string) => a === b || (a.length >= 4 && b.startsWith(a)) || (b.length >= 5 && a.startsWith(b));
  return passages
    .map((p) => {
      const tokens = plain(`${p.title} ${p.text} ${p.words ?? ''}`).split(/[^a-z0-9+#]+/);
      return { p, score: words.filter((w) => tokens.some((token) => token && same(w, token))).length };
    })
    .filter(({ score }) => score > 0 && score >= words.length / 2)
    .sort((a, b) => b.score - a.score)
    .filter(({ score }, _, all) => score === all[0]!.score)
    .slice(0, 2)
    .map(({ p }) => p);
}

/** The question names a thing: "do you know X", or just "X". Only then is "X is not in my CV" a fair answer. */
const ASKS_FOR_A_THING = /\b(?:use|used|using|know|familiar|worked with|experience (?:with|in)|usas|usaste|sabes|conoces|manejas|experiencia (?:con|en))\b/;

export function askCv(question: string, passages: readonly Passage[] = []): Answer {
  const text = plain(question);
  const { hits, gaps } = matchOffer(clarify(question));
  if (hits.length || gaps.length) return { kind: 'tools', hits, gaps, ...(/\byears?\b|\banos?\b|how long|cuanto tiempo/.test(text) && hits.length ? { years: true } : {}) };

  const topic = TOPICS.find(([, pattern]) => pattern.test(text))?.[0];
  if (topic?.startsWith('group:')) return { kind: 'group', group: topic.slice(6) as StackGroup | 'all' };
  if (topic) return { kind: 'topic', topic: topic as Topic };

  const words = question.split(/[^\p{L}\p{N}.#+-]+/u).map((w) => w.replace(/^[.-]+|[.-]+$/g, '')).filter(Boolean);
  const rest = words.filter((w) => !FILLER.has(plain(w)));
  const found = search(rest.map(plain).filter((w) => w.length > 2 || w === 'ci'), passages);
  if (found.length) return { kind: 'passages', found };

  const guess = nearest(words.map(plain));
  if (guess) return { kind: 'tools', ...matchOffer(guess), guess };

  const alone = words.length === 1 && question.trim().length > 2;
  if (rest.length && rest.length <= 2 && (alone || ASKS_FOR_A_THING.test(text))) return { kind: 'missing', term: rest.join(' ') };
  return { kind: 'unknown' };
}

export const groupTools = (group: StackGroup | 'all') => (group === 'all' ? (Object.keys(stackGroups) as StackGroup[]) : [group]).map((g) => [g, stackGroups[g].join(', ')] as const);
