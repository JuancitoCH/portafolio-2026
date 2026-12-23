// Compares a pasted job offer with the tools listed in the CV. Plain pattern matching: no AI, nothing leaves the browser.
import { stack } from '../data/cv.ts';

const word = (source: string, flags = 'i') => new RegExp(`(?<![\\w.#+-])(?:${source})(?![\\w#+])`, flags);

/** One pattern per tool. Names that are also common words stay case-sensitive. */
export const TOOL_PATTERNS: Record<string, RegExp> = {
  TypeScript: word('typescript'),
  JavaScript: word('javascript'),
  'Node.js': word('node(?:\\.?js)?'),
  Python: word('python'),
  SQL: word('sql(?! server)'),
  Go: new RegExp(`${word('[Gg]olang', '').source}|${word('Go(?![ -](?:to|live|ahead|beyond|above|the|further)\\b)', '').source}`),
  Rust: word('Rust|rust(?:lang)?(?= |,|\\.|$)', ''),
  REST: word('REST|RESTful|[Rr]estful|[Rr]est api', ''),
  GraphQL: word('graphql'),
  Express: word('Express|[Ee]xpress\\.?js', ''),
  Flask: word('flask'),
  'Next.js': word('next\\.?js'),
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
  Datadog: word('datadog'), Grafana: word('grafana'), Playwright: word('playwright'), Cypress: word('cypress'), Jest: word('Jest', ''),
};

export interface Match { hits: string[]; gaps: string[] }

export function matchOffer(text: string): Match {
  return {
    hits: stack.filter((tool) => TOOL_PATTERNS[tool]?.test(text)),
    gaps: Object.keys(NOT_IN_CV).filter((name) => NOT_IN_CV[name]!.test(text)),
  };
}
