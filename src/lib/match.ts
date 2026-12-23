// Compares a pasted job offer with the tools listed in the CV. Plain pattern matching: no AI, nothing leaves the browser.
import { stack } from '../data/cv.ts';

const word = (source: string, flags = 'i') => new RegExp(`(?<![\\w.#+-])(?:${source})(?![\\w#+])`, flags);

/** Names that are also everyday words count in lower case only inside a list: "node, go, rust". */
const listed = (name: string) => `(?<=(?:[,/(]|\\b(?:and|or|y|o))\\s?)${name}(?=\\s*(?:[,/).]|$|\\n|(?:and|or|y|o)\\b))`;
const either = (...sources: string[]) => new RegExp(sources.join('|'));

/** One pattern per tool. Names that are also common words stay case-sensitive. */
export const TOOL_PATTERNS: Record<string, RegExp> = {
  TypeScript: either(word('[Tt]ype[Ss]cript|TYPESCRIPT|typeScript').source, word('TS').source),
  JavaScript: either(word('[Jj]ava[Ss]cript|JAVASCRIPT').source, '(?<![\\w.])(?<!(?:[Nn]ode|[Nn]ext|[Nn]est|[Vv]ue|[Rr]eact|[Ee]xpress) )JS(?!\\w)'),
  'Node.js': word('node(?:[. ]?js)?'),
  Python: word('python'),
  SQL: word('sql(?! server)'),
  Go: either(word('[Gg]olang').source, word('Go(?![ -](?:to|live|ahead|beyond|above|the|further)\\b)').source, listed('go')),
  Rust: word('rust(?:lang)?'),
  REST: either(word('REST|RESTful|[Rr]estful|[Rr]est api').source, listed('rest')),
  GraphQL: word('graphql'),
  Express: either(word('Express|[Ee]xpress\\.?js').source, listed('express')),
  Flask: word('flask'),
  'Next.js': word('next[. ]?js'),
  React: word('react(?:\\.?js)?(?![ -]?native)'),
  Vite: word('vite'),
  Astro: word('astro'),
  AWS: word('aws|amazon web services'),
  Lambda: word('lambdas?'),
  'API Gateway': word('api gateway'),
  EventBridge: word('event ?bridge'),
  SQS: word('sqs'),
  SNS: word('sns'),
  S3: word('s3'),
  EC2: word('ec2'),
  CloudFormation: word('cloud ?formation'),
  'Google Cloud': word('google cloud|gcp'),
  Vercel: word('vercel'),
  Docker: word('docker'),
  Linux: word('linux'),
  PostgreSQL: word('postgres(?:ql)?'),
  MongoDB: word('mongo(?: ?db)?'),
  DynamoDB: word('dynamo(?: ?db)?'),
  SQLite: word('sqlite'),
  Mongoose: word('mongoose'),
  Prisma: word('prisma'),
  Microservices: word('micro-?servic(?:es?|ios?)'),
  'Event-driven': word('event[ -]driven|orientad[ao]s? a eventos|eda'),
  Serverless: word('serverless'),
  DDD: word('ddd|domain[ -]driven'),
  'Clean Architecture': word('clean architecture|arquitectura limpia'),
  'Claude Code': word('claude(?: code)?'),
  Cursor: word('Cursor', ''),
  Augment: word('Augment', ''),
  OpenCode: word('opencode'),
  ChatGPT: word('chatgpt'),
  Gemini: word('gemini'),
  Lovable: word('Lovable', ''),
  'Spec-driven development': word('spec(?:ification)?[ -]driven(?: development)?'),
  'Context engineering': word('(?:context|prompt) engineering|llms?'),
  'Zoho CRM': word('zoho(?: crm)?'),
  NetSuite: word('netsuite'),
  Jira: word('jira'),
  Slack: word('slack'),
  Notion: word('Notion', ''),
  Obsidian: word('obsidian'),
  Figma: word('figma'),
};

/** Common requirements that are not in the CV. Showing them keeps the answer honest. */
const NOT_IN_CV: Record<string, RegExp> = {
  Java: word('java'), Kotlin: word('kotlin'), Spring: word('Spring(?: Boot)?|spring boot', ''), Scala: word('scala'),
  'C#': word('c#'), '.NET': /(?<!\w)\.net\b/i, 'C++': word('c\\+\\+'), PHP: word('php'), Laravel: word('laravel'),
  Ruby: word('ruby'), Rails: word('Rails|ruby on rails', ''), Swift: word('Swift', ''), Flutter: word('flutter'),
  'React Native': word('react[ -]native'), Angular: word('angular'), Vue: word('vue(?:\\.?js)?'), Svelte: word('svelte'),
  NestJS: word('nest\\.?js'), Django: word('django'), FastAPI: word('fast ?api'),
  Kubernetes: word('kubernetes|k8s'), Terraform: word('terraform'), Ansible: word('ansible'), Azure: word('azure'), Jenkins: word('jenkins'),
  Kafka: word('kafka'), RabbitMQ: word('rabbit ?mq'), Redis: word('redis'), Elasticsearch: word('elastic ?search'),
  MySQL: word('mysql'), 'SQL Server': word('(?:ms ?)?sql server|mssql'), Oracle: word('Oracle', ''), Snowflake: word('snowflake'),
  Spark: word('(?:apache |py)spark|Spark'), Airflow: word('airflow'), PyTorch: word('pytorch'), TensorFlow: word('tensorflow'), LangChain: word('langchain'),
  Datadog: word('datadog'), Grafana: word('grafana'), Tailwind: word('tailwind(?: ?css)?'), 'Machine learning': word('machine learning'), RAG: word('RAG', ''), 'Fine-tuning': word('fine[ -]?tuning'),
  Playwright: word('playwright'), Cypress: word('cypress'), Jest: word('Jest', ''),
};

export interface Match { hits: string[]; gaps: string[] }

export function matchOffer(text: string): Match {
  return {
    hits: stack.filter((tool) => TOOL_PATTERNS[tool]?.test(text)),
    gaps: Object.keys(NOT_IN_CV).filter((name) => NOT_IN_CV[name]!.test(text)),
  };
}

export type Condition = { kind: 'years'; value: number } | { kind: 'english' | 'remote' | 'office' | 'degree' };
export interface Offer extends Match { optional: string[]; conditions: Condition[] }

const OPTIONAL = /nice to have|bonus|\bplus\b|preferred|desirable|\bsuman?\b|deseable|valora(?:mos|remos|ble)|opcional/i;
const YEARS = /(\d{1,2})\s*\+?(?:\s*(?:-|–|to|a)\s*\d{1,2})?\s*(?:years?|yrs?|años?)(?=[^.\n]{0,60}(?:experien|develop|desarroll|backend|engineer|program))|experien[^.\n\d]{0,30}(\d{1,2})\s*\+?\s*(?:years?|yrs?|años?)/gi;

/** Reads a whole offer: tools, which of them are only a plus, and the conditions the CV can answer. */
export function readOffer(text: string): Offer {
  const required = new Set<string>();
  let optionalBlock = false;
  for (const part of text.split(/\n|;|\.(?=\s|$)/)) {
    const { hits, gaps } = matchOffer(part);
    const found = [...hits, ...gaps];
    const marked = OPTIONAL.test(part);
    // A heading ("Nice to have:") rules the lines below it until the next heading.
    if (!found.length && /:\s*$/.test(part)) optionalBlock = marked;
    if (!marked && !optionalBlock) found.forEach((name) => required.add(name));
  }
  const match = matchOffer(text);
  const conditions: Condition[] = [];
  const years = Math.max(0, ...Array.from(text.matchAll(YEARS), (m) => Number(m[1] ?? m[2])));
  if (years) conditions.push({ kind: 'years', value: years });
  if (/english|ingl[eé]s/i.test(text)) conditions.push({ kind: 'english' });
  if (/h[iíy]brid|on-?site|presencial/i.test(text)) conditions.push({ kind: 'office' });
  else if (/remot/i.test(text)) conditions.push({ kind: 'remote' });
  if (/degree|bachelor|universitari|t[ií]tulo (?:de|en|univ)|licenciatura|ingenier[ií]a en/i.test(text)) conditions.push({ kind: 'degree' });
  return { ...match, optional: [...match.hits, ...match.gaps].filter((name) => !required.has(name)), conditions };
}

export const ALL_NAMES: string[] = [...stack, ...Object.keys(NOT_IN_CV)];
