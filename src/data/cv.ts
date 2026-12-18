// Fuente: contexto/cv-ai-engineer.md y contexto/cv-fullstack.md
export const profile = {
  name: 'Juan Ignacio Saleme',
  email: 'juanignaciosaleme@gmail.com',
  linkedin: 'https://linkedin.com/in/juan-ignacio-saleme',
  github: 'https://github.com/JuancitoCH',
  cvPdf: 'cv/Juan-Ignacio-Saleme-CV.pdf',
};

// Source: Skills section of contexto/cv-*.md (plus Astro, used to build this site).
export const stackGroups = {
  lang: ['TypeScript', 'JavaScript', 'Node.js', 'Python', 'SQL', 'Go', 'Rust'],
  web: ['REST', 'GraphQL', 'Express', 'Flask', 'Next.js', 'React', 'Vite', 'Astro'],
  cloud: ['AWS', 'Lambda', 'API Gateway', 'EventBridge', 'SQS', 'SNS', 'S3', 'EC2', 'CloudFormation', 'Google Cloud', 'Vercel', 'Docker', 'Linux'],
  data: ['PostgreSQL', 'MongoDB', 'DynamoDB', 'SQLite', 'Mongoose', 'Prisma'],
  arch: ['Microservices', 'Event-driven', 'Serverless', 'DDD', 'Clean Architecture'],
  ai: ['Claude Code', 'Cursor', 'Augment', 'OpenCode', 'ChatGPT', 'Gemini', 'Lovable', 'Spec-driven development', 'Context engineering'],
  tools: ['Zoho CRM', 'NetSuite', 'Jira', 'Slack', 'Notion', 'Obsidian', 'Figma'],
} as const;
export type StackGroup = keyof typeof stackGroups;

/** One color per school of magic. Amber stays reserved for AI, the site's thesis. */
export const stackColors: Record<StackGroup, string> = {
  lang: '79,227,193',
  web: '110,199,255',
  cloud: '138,164,255',
  data: '192,139,255',
  arch: '255,127,166',
  ai: '255,180,84',
  tools: '196,242,90',
};

/** The CV lists these as basic; the site must not overstate them. */
export const stackBasic: readonly string[] = ['Rust'];

export const stack = Object.values(stackGroups).flat();

export const wires = [
  'M200 100 H300',
  'M460 100 H600 V182',
  'M200 320 H360 V210 H520',
  'M680 210 H720 V110 H760',
  'M680 210 H720 V310 H760',
];

export const nodes = [
  { x: 40, y: 72, label: 'EventBridge' },
  { x: 40, y: 292, label: 'API Gateway' },
  { x: 300, y: 72, label: 'SQS' },
  { x: 520, y: 182, label: 'Lambda' },
  { x: 760, y: 82, label: 'DynamoDB' },
  { x: 760, y: 282, label: 'SNS' },
];
