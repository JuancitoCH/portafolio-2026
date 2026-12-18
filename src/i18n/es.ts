// Fuente de contenido: contexto/cv-*.md y contexto/proyectos.md. No inventar métricas.
export const es = {
  lang: 'es',
  meta: {
    title: 'Juan Ignacio Saleme — Backend & IA aplicada · Portafolio 2026',
    description:
      'Ingeniero backend y de soluciones con IA. Automatización que devuelve horas, AWS serverless y desarrollo asistido por IA. Abierto a trabajo remoto.',
  },
  nav: { open: 'Abierto a trabajo remoto', cv: 'CV (PDF)', contact: 'Contacto', switchLabel: 'EN', switchAria: 'Read this site in English' },
  hero: {
    kicker: 'Portafolio · 2026',
    role: 'Backend & AI Solutions Engineer',
    seeking: 'Busco un rol backend o de IA aplicada, 100% remoto.',
    hint: 'deslizá',
  },
  snapshot: {
    label: 'En 20 segundos',
    items: [
      { k: '5 años', v: 'de desarrollo, 3 en producción internacional' },
      { k: 'Backend + IA', v: 'TypeScript, Node.js, Python y AWS serverless' },
      { k: '~97 h/día', v: 'de trabajo manual automatizado en un solo proyecto' },
      { k: 'Remoto', v: 'Tucumán, Argentina · español e inglés (B2)' },
    ],
  },
  ch1: {
    label: '01 · Horas devueltas',
    title: ['Automatizar lo que ', 'nadie quería', ' hacer.'],
    unit: 'h/día',
    lead: 'Dos automatizaciones críticas en TechBite / Savvy que cambiaron el trabajo diario de un equipo.',
    barsAria: 'Tiempo por registro: antes 3 minutos, ahora 5 segundos',
    before: 'Antes · 3 min',
    after: 'Ahora · 5 s',
    caseLabels: { problem: 'Problema', did: 'Qué hice', result: 'Resultado' },
    cases: [
      {
        title: 'Expedientes judiciales',
        problem: 'Descargar expedientes autenticados a mano: 3 minutos por registro.',
        did: 'Automaticé la extracción autenticada de los expedientes.',
        result: '5 segundos por registro, 2.000 casos por día, ~97 horas manuales ahorradas diarias.',
      },
      {
        title: 'Facturas electrónicas → ERP',
        problem: 'Facturas pendientes de la autoridad tributaria cargadas a mano en Zoho CRM y NetSuite.',
        did: 'Construí un pipeline diario que las obtiene y las sincroniza.',
        result: 'De horas de trabajo manual a 5 minutos por día.',
      },
    ],
  },
  ch2: {
    label: '02 · La nube como lienzo',
    title: ['Servicios que ', 'se hablan', ' solos.'],
    lead: 'Arquitecturas serverless y orientadas a eventos en AWS, desplegadas como infraestructura como código con CloudFormation.',
    aria: 'Diagrama: EventBridge y API Gateway alimentan Lambda, que escribe en DynamoDB y publica en SNS',
  },
  ch3: {
    label: '03 · La IA como método',
    title: ['Contexto en ', 'carpetas', ', no en prompts.'],
    lead: 'Diseñé reglas, skills y desarrollo guiado por especificaciones sobre Cursor y Augment: el código sale alineado con los estándares del equipo y la revisión pasó de unos 40 minutos a una validación enfocada (~2 horas diarias ahorradas). Este mismo sitio y mi app Cartera se construyeron así.',
    treeAria: 'Estructura de carpetas de contexto de este proyecto',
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
    label: '04 · Proyectos propios',
    title: ['Código que podés ', 'abrir', '.'],
    lead: 'Lo que hago en mi tiempo libre, con repositorios públicos para que lo revises.',
    demo: 'Ver demo',
    code: 'Código',
    featured: 'Destacado',
    items: [
      {
        name: 'Cartera',
        year: '2026',
        featured: true,
        text: 'Organizador de cartera de inversiones para instrumentos argentinos (CEDEARs, bonos, FCI). Local-first: una sola app HTML, archivo cifrado .cartera, cotizaciones de Data912 y aritmética decimal para el dinero. Más de 400 pruebas automáticas. Desarrollada con documentación de contexto para agentes (AGENTS.md y decisiones tipo ADR).',
        tags: ['TypeScript', 'Vite', 'Vitest'],
        demo: 'https://juancitoch.github.io/organizador_instrumentos_cartera/',
        code: 'https://github.com/JuancitoCH/organizador_instrumentos_cartera',
      },
      {
        name: 'img_clasifyServer',
        year: '2023',
        text: 'Reconocimiento de imágenes: un módulo gRPC recibe las imágenes y un módulo TensorFlow devuelve las etiquetas que las describen.',
        tags: ['TypeScript', 'gRPC', 'TensorFlow'],
        code: 'https://github.com/JuancitoCH/img_clasifyServer',
      },
      {
        name: 'Ecommerce API',
        year: '2023',
        text: 'Backend de e-commerce con cliente web y pagos con Stripe.',
        tags: ['TypeScript', 'Node.js', 'Express', 'Prisma', 'MongoDB', 'Stripe'],
        code: 'https://github.com/JuancitoCH/Ecommerce_TypescriptAPI',
      },
      {
        name: 'translator_rust_window',
        year: '2023',
        text: 'App de escritorio para Windows: reconocimiento de texto (Tesseract OCR) y traducción.',
        tags: ['Rust', 'Tesseract'],
        code: 'https://github.com/JuancitoCH/translator_rust_window',
      },
    ],
  },
  trail: {
    label: '05 · Trayectoria',
    title: ['Cinco años', 'construyendo.'],
    items: [
      {
        when: '2023 — 2026',
        title: 'Backend & AI Solutions Engineer',
        where: 'TechBite / Savvy · Costa Rica (remoto)',
        text: 'Automatizaciones críticas, arquitectura serverless en AWS, flujos de desarrollo con IA y gestión de producto durante un año.',
      },
      {
        when: '2023',
        title: 'Software Engineer Intern',
        where: 'Greenie Web · Singapur (remoto)',
        text: 'Funcionalidades con Node.js y React en equipo ágil; mentoría a nuevos desarrolladores.',
      },
      {
        when: '2021 — 2023',
        title: 'Full Stack Developer freelance',
        where: 'Clientes comerciales e instituciones educativas',
        text: 'Aplicaciones y sistemas de gestión a medida con MongoDB, Express, React y Node.js.',
      },
      {
        when: '2021 — hoy',
        title: 'Formación',
        where: 'UTN · ITBA · Tzuzul Code',
        text: 'Ingeniería en Sistemas de Información (en curso), Tecnicatura en Programación, beca Full Stack en ITBA y bootcamp backend.',
      },
    ],
  },
  stack: { label: '06 · Herramientas' },
  contact: {
    label: '07 · Hablemos',
    title: ['Si algo se puede ', 'automatizar', ', lo hacemos.'],
    email: 'Email',
    cv: 'Descargar CV',
  },
  footer: 'Tucumán, Argentina · remoto',
  hrefs: { home: '/portafolio-2026/', alt: '/portafolio-2026/en/' },
};

export type Copy = typeof es;
