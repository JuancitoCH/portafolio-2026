// Commands of the terminal. Names are English in both versions of the site; Spanish words work as aliases.
export const COMMANDS = [
  { name: 'about', aliases: ['whoami', 'sobre', 'quien'] },
  { name: 'experience', aliases: ['exp', 'career', 'experiencia', 'trayectoria'] },
  { name: 'projects', aliases: ['ls', 'proyectos'] },
  { name: 'stack', aliases: ['tools', 'skills', 'herramientas', 'tecnologias'] },
  { name: 'offer', aliases: ['match', 'job', 'oferta'] },
  { name: 'contact', aliases: ['email', 'contacto'] },
  { name: 'cv', aliases: ['resume', 'curriculum'] },
  { name: 'go', aliases: ['cd', 'ir'] },
  { name: 'runes', aliases: ['wake', 'runas', 'despertar'] },
  { name: 'theme', aliases: ['tema'] },
  { name: 'lang', aliases: ['language', 'idioma'] },
  { name: 'help', aliases: ['ayuda', '?'] },
  { name: 'clear', aliases: ['cls', 'limpiar'] },
  { name: 'exit', aliases: ['quit', 'close', 'salir', 'cerrar'] },
] as const;
export type CommandName = (typeof COMMANDS)[number]['name'];
export interface Command { cmd: CommandName | 'ask' | 'unknown'; arg: string }

/** Option shown in the menu → element id, plus the words that also work. */
const SECTIONS = [
  { name: 'top', id: 'top', aliases: ['home', 'start', 'inicio'] },
  { name: 'summary', id: 'resumen', aliases: ['resumen'] },
  { name: 'career', id: 'trayectoria', aliases: ['experience', 'trayectoria', 'experiencia'] },
  { name: 'hours', id: 'horas', aliases: ['horas'] },
  { name: 'cloud', id: 'nube', aliases: ['nube', 'aws'] },
  { name: 'ai', id: 'ia', aliases: ['ia'] },
  { name: 'projects', id: 'proyectos', aliases: ['proyectos'] },
  { name: 'offer', id: 'oferta', aliases: ['oferta'] },
  { name: 'stack', id: 'stack', aliases: ['tools', 'herramientas'] },
  { name: 'contact', id: 'contacto', aliases: ['contacto'] },
];
const GROUPS = [
  { name: 'lang', id: 'lang', aliases: ['languages', 'lenguajes'] },
  { name: 'web', id: 'web', aliases: ['backend'] },
  { name: 'cloud', id: 'cloud', aliases: ['nube', 'infra'] },
  { name: 'data', id: 'data', aliases: ['databases', 'datos'] },
  { name: 'arch', id: 'arch', aliases: ['architecture', 'arquitectura'] },
  { name: 'ai', id: 'ai', aliases: ['ia'] },
  { name: 'tools', id: 'tools', aliases: ['integrations', 'integraciones'] },
];
const OPTIONS: Partial<Record<CommandName, typeof SECTIONS>> = { go: SECTIONS, stack: GROUPS };

const plain = (s: string) => s.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
const named = <T extends { name: string; aliases: readonly string[] }>(list: readonly T[], word: string) => list.find((x) => x.name === word || x.aliases.includes(word));

export function parseCommand(input: string): Command | null {
  const raw = input.trim();
  if (!raw) return null;
  const slash = raw.startsWith('/');
  const [first = '', ...rest] = plain(slash ? raw.slice(1) : raw).split(/\s+/);
  const command = named(COMMANDS, first);
  const arg = rest.join(' ');
  if (command) {
    const cmd = command.name;
    if (!arg && (slash || cmd !== 'go')) return { cmd, arg };
    const option = named(OPTIONS[cmd] ?? [], arg);
    if (option) return { cmd, arg: option.id };
  }
  // Without the slash it was a sentence that happened to start with a command word.
  return { cmd: slash ? 'unknown' : 'ask', arg: raw };
}

export interface Suggestion {
  /** What the choice writes in the input. */
  value: string;
  command: CommandName;
  /** Set when the row is an option of the command: the id its description is stored under. */
  option?: string;
  /** Choosing it opens its options instead of running it. */
  more: boolean;
}

/** Rows of the menu for what is typed so far: names that start with it first, then aliases. */
export function suggest(input: string): Suggestion[] {
  const match = /^\/(\S*)(\s+)?(.*)$/.exec(input.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase());
  if (!match) return [];
  const [, word = '', space, typed = ''] = match;
  const rank = <T extends { name: string; aliases: readonly string[] }>(list: readonly T[], q: string) => {
    const byName = list.filter((x) => x.name.startsWith(q));
    return [...byName, ...list.filter((x) => !byName.includes(x) && x.aliases.some((a) => a.startsWith(q)))];
  };
  if (!space) return rank(COMMANDS, word).map(({ name }) => ({ value: `/${name}`, command: name, more: name === 'go' }));
  const command = named(COMMANDS, word)?.name;
  if (!command) return [];
  return rank(OPTIONS[command] ?? [], typed.trim()).map((o) => ({ value: `/${command} ${o.name}`, command, option: o.id, more: false }));
}
