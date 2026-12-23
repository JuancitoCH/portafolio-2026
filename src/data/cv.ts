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

/** Where each tool was used, as stated in the CV and in the public repos. Tools missing here are only listed as skills. */
const usedIn: Record<string, readonly string[]> = {
  'TechBite / Savvy': [
    'TypeScript', 'Node.js', 'Python', 'React', 'REST', 'AWS', 'Lambda', 'API Gateway', 'DynamoDB', 'EventBridge', 'SQS', 'SNS', 'S3', 'EC2', 'CloudFormation',
    'Docker', 'Linux', 'PostgreSQL', 'MongoDB', 'Microservices', 'Event-driven', 'Serverless', 'DDD', 'Clean Architecture', 'Claude Code', 'Cursor',
    'Augment', 'Spec-driven development', 'Context engineering', 'Zoho CRM', 'NetSuite', 'Figma',
  ],
  'Greenie Web': ['Node.js', 'React'],
  Freelance: ['MongoDB', 'Express', 'React', 'Node.js'],
  Cartera: ['TypeScript', 'Vite'],
  'Ecommerce API': ['TypeScript', 'Node.js', 'Express', 'Prisma', 'MongoDB'],
  translator_rust_window: ['Rust'],
};
export const evidence: Record<string, string[]> = {};
for (const [place, tools] of Object.entries(usedIn)) for (const tool of tools) (evidence[tool] ??= []).push(place);

export const wires = [
  'M200 100 H300',
  'M460 100 H600 V182',
  'M200 320 H360 V210 H520',
  'M680 210 H720 V110 H760',
  'M680 210 H720 V310 H760',
];

/** Same diagram stacked vertically, readable on a phone without sideways scrolling. */
export const wiresTall = [
  'M90 58 V120',
  'M90 176 V210 H180 V244',
  'M270 58 V210 H180 V244',
  'M180 300 V334 H90 V368',
  'M180 300 V334 H270 V368',
];

export const nodesTall = [
  { x: 10, y: 2, label: 'EventBridge' },
  { x: 190, y: 2, label: 'API Gateway' },
  { x: 10, y: 120, label: 'SQS' },
  { x: 100, y: 244, label: 'Lambda' },
  { x: 10, y: 368, label: 'DynamoDB' },
  { x: 190, y: 368, label: 'SNS' },
];

export const nodes = [
  { x: 40, y: 72, label: 'EventBridge' },
  { x: 40, y: 292, label: 'API Gateway' },
  { x: 300, y: 72, label: 'SQS' },
  { x: 520, y: 182, label: 'Lambda' },
  { x: 760, y: 82, label: 'DynamoDB' },
  { x: 760, y: 282, label: 'SNS' },
];
