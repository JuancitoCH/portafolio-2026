// Fuente: contexto/cv-ai-engineer.md y contexto/cv-fullstack.md
export const profile = {
  name: 'Juan Ignacio Saleme',
  email: 'juanignaciosaleme@gmail.com',
  linkedin: 'https://linkedin.com/in/juan-ignacio-saleme',
  github: 'https://github.com/JuancitoCH',
  cvPdf: 'cv/Juan-Ignacio-Saleme-CV.pdf',
};

export const stackGroups = {
  lang: ['TypeScript', 'Node.js', 'Python'],
  cloud: ['AWS', 'Lambda', 'DynamoDB', 'EventBridge', 'SQS', 'SNS', 'CloudFormation', 'Docker', 'Linux'],
  data: ['PostgreSQL', 'MongoDB'],
  web: ['React', 'Next.js', 'Astro'],
  ai: ['Claude Code', 'Cursor', 'Augment', 'Spec-driven development'],
} as const;
export type StackGroup = keyof typeof stackGroups;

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
