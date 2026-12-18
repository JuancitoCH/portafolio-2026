import type { Copy } from './es';

export const en: Copy = {
  lang: 'en',
  meta: {
    title: 'Juan Ignacio Saleme — Backend & Applied AI Engineer · Portfolio 2026',
    description:
      'Backend and AI solutions engineer. Automation that gives hours back, serverless AWS and AI-assisted engineering. Open to remote work.',
  },
  nav: { open: 'Open to remote work', cv: 'CV (PDF)', contact: 'Contact', switchLabel: 'ES', switchAria: 'Leer este sitio en español' },
  hero: {
    kicker: 'Portfolio · 2026',
    role: 'Backend & AI Solutions Engineer',
    seeking: 'Looking for a backend or applied-AI role, fully remote.',
    hint: 'scroll',
  },
  snapshot: {
    label: 'In 20 seconds',
    items: [
      { k: '5 years', v: 'of development, 3 in international production' },
      { k: 'Backend + AI', v: 'TypeScript, Node.js, Python and serverless AWS' },
      { k: '~97 h/day', v: 'of manual work automated in a single project' },
      { k: 'Remote', v: 'Tucumán, Argentina · Spanish and English (B2)' },
    ],
  },
  ch1: {
    label: '01 · Hours given back',
    title: ['Automating what ', 'nobody wanted', ' to do.'],
    unit: 'h/day',
    lead: 'Two critical automations at TechBite / Savvy that changed a team’s daily work.',
    barsAria: 'Time per record: before 3 minutes, now 5 seconds',
    before: 'Before · 3 min',
    after: 'Now · 5 s',
    caseLabels: { problem: 'Problem', did: 'What I did', result: 'Result' },
    cases: [
      {
        title: 'Court case files',
        problem: 'Downloading authenticated case files by hand: 3 minutes per record.',
        did: 'Automated the authenticated extraction of the files.',
        result: '5 seconds per record, 2,000 cases a day, ~97 manual hours saved daily.',
      },
      {
        title: 'Electronic invoices → ERP',
        problem: 'Pending invoices from the tax authority entered by hand into Zoho CRM and NetSuite.',
        did: 'Built a daily pipeline that fetches and syncs them.',
        result: 'From hours of manual work to 5 minutes a day.',
      },
    ],
  },
  ch2: {
    label: '02 · The cloud as a canvas',
    title: ['Services that ', 'talk to each other', '.'],
    lead: 'Serverless, event-driven architectures on AWS, deployed as infrastructure as code with CloudFormation.',
    aria: 'Diagram: EventBridge and API Gateway feed Lambda, which writes to DynamoDB and publishes to SNS',
  },
  ch3: {
    label: '03 · AI as a method',
    title: ['Context in ', 'folders', ', not in prompts.'],
    lead: 'I designed rules, skills and spec-driven development on Cursor and Augment: code comes out aligned with the team’s standards and review went from about 40 minutes to a focused validation (~2 hours saved daily). This site and my Cartera app were built the same way.',
    treeAria: 'Context folder structure of this project',
    tree: [
      '.claude/',
      '  skills/',
      '    estilo-visual/SKILL.md',
      'contexto/',
      '  cv.md',
      '  decisiones.md',
      '  proyectos.md',
      'CLAUDE.md',
    ],
  },
  projects: {
    label: '04 · Personal projects',
    title: ['Code you can ', 'open', '.'],
    lead: 'What I build on my own time, with public repositories you can review.',
    demo: 'Live demo',
    code: 'Code',
    featured: 'Featured',
    items: [
      {
        name: 'Cartera',
        year: '2026',
        featured: true,
        text: 'Portfolio tracker for Argentine instruments (CEDEARs, bonds, mutual funds). Local-first: a single HTML app, an encrypted .cartera file, quotes from Data912 and decimal math for money. 400+ automated tests. Built with agent context docs (AGENTS.md and ADR-style decisions).',
        tags: ['TypeScript', 'Vite', 'Vitest'],
        demo: 'https://juancitoch.github.io/organizador_instrumentos_cartera/',
        code: 'https://github.com/JuancitoCH/organizador_instrumentos_cartera',
      },
      {
        name: 'Ecommerce API',
        year: '2023',
        text: 'E-commerce backend with a web client and Stripe payments.',
        tags: ['TypeScript', 'Node.js', 'Express', 'Prisma', 'MongoDB', 'Stripe'],
        code: 'https://github.com/JuancitoCH/Ecommerce_TypescriptAPI',
      },
      {
        name: 'translator_rust_window',
        year: '2023',
        text: 'Windows desktop app for text recognition (Tesseract OCR) and translation.',
        tags: ['Rust', 'Tesseract'],
        code: 'https://github.com/JuancitoCH/translator_rust_window',
      },
    ],
  },
  trail: {
    label: '05 · Career',
    title: ['Five years', 'building.'],
    items: [
      {
        when: '2023 — 2026',
        title: 'Backend & AI Solutions Engineer',
        where: 'TechBite / Savvy · Costa Rica (remote)',
        text: 'Critical automations, serverless architecture on AWS, AI-assisted development workflows and a year of product management.',
      },
      {
        when: '2023',
        title: 'Software Engineer Intern',
        where: 'Greenie Web · Singapore (remote)',
        text: 'Features with Node.js and React in an agile team; mentored new developers.',
      },
      {
        when: '2021 — 2023',
        title: 'Freelance Full Stack Developer',
        where: 'Commercial clients and educational institutions',
        text: 'Custom web applications and management systems with MongoDB, Express, React and Node.js.',
      },
      {
        when: '2021 — now',
        title: 'Education',
        where: 'UTN · ITBA · Tzuzul Code',
        text: 'B.Eng. in Information Systems Engineering (in progress), Technical Degree in Programming, ITBA Full Stack scholarship and a backend bootcamp.',
      },
    ],
  },
  stack: {
    label: 'Tools',
    all: 'All',
    filterAria: 'Filter tools by category',
    groups: { lang: 'Languages', cloud: 'Cloud and infra', data: 'Data', web: 'Web', ai: 'AI and method' },
  },
  contact: {
    label: '07 · Let’s talk',
    title: ['If something can be ', 'automated', ', let’s do it.'],
    email: 'Email',
    cv: 'Download CV',
  },
  footer: 'Tucumán, Argentina · remote',
  hrefs: { home: '/portafolio-2026/en/', alt: '/portafolio-2026/' },
};
