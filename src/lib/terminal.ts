// Parses what the visitor types in the terminal. Commands work in Spanish and English on both versions of the site.
export type CommandName =
  | 'help' | 'about' | 'experience' | 'projects' | 'stack' | 'offer' | 'cv' | 'contact' | 'go' | 'theme' | 'lang' | 'wake' | 'clear' | 'exit' | 'ask';
export interface Command { cmd: CommandName; arg: string }

const ALIASES: Record<string, CommandName> = {
  help: 'help', ayuda: 'help', '?': 'help',
  about: 'about', whoami: 'about', sobre: 'about', quien: 'about',
  experience: 'experience', experiencia: 'experience', exp: 'experience', career: 'experience',
  projects: 'projects', proyectos: 'projects', ls: 'projects',
  stack: 'stack', tools: 'stack', herramientas: 'stack',
  offer: 'offer', oferta: 'offer', match: 'offer',
  cv: 'cv', resume: 'cv',
  contact: 'contact', contacto: 'contact', email: 'contact',
  go: 'go', ir: 'go', cd: 'go',
  theme: 'theme', tema: 'theme',
  lang: 'lang', idioma: 'lang',
  wake: 'wake', despertar: 'wake',
  clear: 'clear', limpiar: 'clear',
  exit: 'exit', salir: 'exit', quit: 'exit',
};

const SECTIONS: Record<string, string> = {
  inicio: 'top', top: 'top', home: 'top',
  resumen: 'resumen', summary: 'resumen',
  trayectoria: 'trayectoria', experiencia: 'trayectoria', career: 'trayectoria', experience: 'trayectoria',
  horas: 'horas', hours: 'horas',
  nube: 'nube', cloud: 'nube',
  ia: 'ia', ai: 'ia',
  proyectos: 'proyectos', projects: 'proyectos',
  stack: 'stack', herramientas: 'stack', tools: 'stack',
  oferta: 'oferta', offer: 'oferta',
  contacto: 'contacto', contact: 'contacto',
};

const plain = (s: string) => s.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');

export function parseCommand(input: string): Command | null {
  const raw = input.trim();
  if (!raw) return null;
  const [first = '', ...rest] = plain(raw).split(/\s+/);
  const cmd = Object.hasOwn(ALIASES, first) ? ALIASES[first]! : null;
  const arg = rest.join(' ');
  if (cmd === 'go') return { cmd, arg: Object.hasOwn(SECTIONS, arg) ? SECTIONS[arg]! : `?${arg}` };
  // A command followed by more words ("contacto por python") is a sentence, not a command.
  if (cmd && !arg) return { cmd, arg: '' };
  return { cmd: 'ask', arg: raw };
}
