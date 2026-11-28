import type { Theme } from './theme';

// The event that opens the command palette from other components.
export const PALETTE_EVENT = 'palette:open';

type Command = { name: string; help: string } & (
  | { kind: 'help' }
  | { kind: 'route'; href: string }
  | { kind: 'theme'; theme: Theme }
  | { kind: 'hire' }
);

export const commands: Command[] = [
  { name: 'help', help: 'List all commands', kind: 'help' },
  { name: 'projects', help: 'Open the projects', kind: 'route', href: '/work' },
  { name: 'contact', help: 'Open the contact page', kind: 'route', href: '/contact' },
  { name: 'now', help: 'See what is happening now', kind: 'route', href: '/now' },
  { name: 'lab', help: 'Open the lab', kind: 'route', href: '/lab' },
  { name: 'music', help: 'Open the orbit player', kind: 'route', href: '/music' },
  { name: 'uses', help: 'See the tools in use', kind: 'route', href: '/uses' },
  { name: 'about', help: 'Read about the owner', kind: 'route', href: '/about' },
  { name: 'events', help: 'See the events attended', kind: 'route', href: '/events' },
  { name: 'hall-of-fame', help: 'Open the Hall of Fame', kind: 'route', href: '/hall-of-fame' },
  { name: 'theme dark', help: 'Switch to the dark theme', kind: 'theme', theme: 'dark' },
  { name: 'theme light', help: 'Switch to the light theme', kind: 'theme', theme: 'light' },
  { name: 'sudo hire me', help: 'Try your luck', kind: 'hire' },
];

// Extra spaces and capital letters do not matter.
const normalize = (input: string) => input.trimStart().toLowerCase().replace(/\s+/g, ' ');

export const findCommand = (input: string) => commands.find((c) => c.name === normalize(input).trimEnd());

// Tab completion: the longest text that all matching commands share, and the matches.
export function complete(input: string): { value: string; matches: string[] } {
  const typed = normalize(input);
  const matches = typed ? commands.map((c) => c.name).filter((name) => name.startsWith(typed)) : [];
  if (!matches.length) return { value: input, matches };
  let value = matches[0];
  for (const name of matches) {
    while (!name.startsWith(value)) value = value.slice(0, -1);
  }
  return { value, matches };
}
