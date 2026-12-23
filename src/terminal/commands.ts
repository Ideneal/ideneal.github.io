import { profile } from '../content/profile';
import { posts, type Post } from '../content/posts';

export type LineKind = 'out' | 'err' | 'muted';

export interface Line {
  kind: LineKind;
  text: string;
}

export interface CommandResult {
  lines: Line[];
  /** When true, the terminal history is wiped instead of appending output. */
  clear?: boolean;
  /** An external URL the terminal should open in a new tab. */
  open?: string;
}

const out = (text = ''): Line => ({ kind: 'out', text });
const err = (text: string): Line => ({ kind: 'err', text });
const muted = (text: string): Line => ({ kind: 'muted', text });

const HELP = [
  ['help', 'show this list'],
  ['whoami', 'who is this'],
  ['about', 'a short bio'],
  ['ls [posts]', 'list writing, newest first'],
  ['cat <n|slug>', 'show a post (n = number from ls)'],
  ['open <n|slug>', 'open a post in a new tab'],
  ['links', 'where to find me online'],
  ['date', 'print the current date'],
  ['clear', 'clear the screen'],
];

function formatDate(iso: string): string {
  // Parse as UTC so the date never shifts with the viewer's timezone.
  const d = new Date(`${iso}T00:00:00Z`);
  return d.toLocaleDateString('en-GB', { year: 'numeric', month: 'short', day: '2-digit', timeZone: 'UTC' });
}

/** Resolve "3" (1-based index as shown by `ls`) or a slug to a post. */
export function findPost(ref: string | undefined, list: readonly Post[] = posts): Post | undefined {
  if (!ref) return undefined;
  if (/^\d+$/.test(ref)) {
    const n = Number(ref);
    return n >= 1 && n <= list.length ? list[n - 1] : undefined;
  }
  return list.find((p) => p.slug === ref);
}

function listPosts(): Line[] {
  const width = String(posts.length).length;
  return posts.flatMap((p, i) => [
    out(`${String(i + 1).padStart(width, ' ')}. ${formatDate(p.date)}  ${p.title}`),
  ]);
}

function showPost(p: Post): Line[] {
  const lines = [out(p.title), muted(`date:  ${formatDate(p.date)}`), muted(`slug:  ${p.slug}`)];
  if (p.description) lines.push(out(p.description));
  lines.push(muted(`url:   ${p.url}`));
  return lines;
}

const NOT_FOUND = (cmd: string) => err(`bash: ${cmd}: command not found. Type "help" for a list.`);

/**
 * Run one line of terminal input. Pure: no DOM, no network.
 * Returns the output lines to append, or a clear/open instruction.
 */
export function runCommand(input: string): CommandResult {
  const trimmed = input.trim();
  if (trimmed === '') return { lines: [] };

  const [cmd, ...rest] = trimmed.split(/\s+/);
  const arg = rest[0];

  switch (cmd) {
    case 'help':
      return {
        lines: [
          out('available commands:'),
          ...HELP.map(([name, desc]) => out(`  ${name.padEnd(14, ' ')}${desc}`)),
        ],
      };

    case 'whoami':
      return { lines: [out(`${profile.handle} — ${profile.name}`), muted(profile.role)] };

    case 'about':
      return { lines: profile.bio.map((l) => out(l)) };

    case 'ls':
      if (arg === undefined || arg === 'posts' || arg === './posts') {
        return { lines: listPosts() };
      }
      return { lines: [err(`ls: cannot access '${arg}': no such directory`)] };

    case 'cat': {
      if (arg === undefined) return { lines: [err('cat: missing operand (try: cat 1)')] };
      const p = findPost(arg);
      return { lines: p ? showPost(p) : [err(`cat: ${arg}: no such post`)] };
    }

    case 'open': {
      if (arg === undefined) return { lines: [err('open: missing operand (try: open 1)')] };
      const p = findPost(arg);
      if (!p) return { lines: [err(`open: ${arg}: no such post`)] };
      return { lines: [muted(`opening ${p.url}`)], open: p.url };
    }

    case 'links':
      return { lines: profile.links.map((l) => out(`${l.name.padEnd(10, ' ')}${l.url}`)) };

    case 'date':
      return { lines: [out(new Date().toUTCString())] };

    case 'clear':
      return { lines: [], clear: true };

    case 'sudo':
      return { lines: [err('sudo: nice try. this site is read-only.')] };

    default:
      return { lines: [NOT_FOUND(cmd)] };
  }
}

/** Commands offered by Tab completion. */
export const COMPLETIONS = ['help', 'whoami', 'about', 'ls', 'cat', 'open', 'links', 'date', 'clear'];
