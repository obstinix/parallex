import type { Meta } from '../../components/meta.ts';
import { site } from '../site.ts';
import type { Tool } from './build.ts';

export type Kept = Pick<Meta, 'id' | 'name' | 'exported' | 'sentence' | 'how' | 'keys' | 'calm' | 'cleanUp' | 'mustNotBreak' | 'dependencies'> & { webgl: boolean };

const SAFE_CONTEXTS = 8;
const list = (lines: string[]) => lines.map((line) => `- ${line}`).join('\n');
const block = (title: string, body: string) => `## ${title}\n\n${body}`;
const named = (pieces: Kept[]) => pieces.map((piece) => piece.name).join(', ').replace(/, ([^,]*)$/, ' and $1');

export const installAll = (ids: string[], base: string = site.url) =>
  `npx shadcn@latest add ${ids.map((id) => `${base}/r/${id}.json`).join(' ')}`;

export const trayAddress = (ids: string[], base: string = site.url) => `${base}/tray/?take=${ids.join('+')}`;

function together(pieces: Kept[]) {
  const lines = ['All of them read the same CSS variables: --foreground, --card, --background, --border and --ring. Set those once, from the tokens of this project.'];
  const drawn = pieces.filter((piece) => piece.webgl);
  if (drawn.length > 1) {
    lines.push(
      `${named(drawn)} each open a WebGL context, and a browser keeps about sixteen. Keep fewer than ${SAFE_CONTEXTS} on the page at once, and mount those further down when they come near.`,
    );
  }
  for (const piece of pieces) {
    for (const rule of piece.mustNotBreak.filter((each) => each.startsWith('The parent '))) lines.push(`${piece.name}: ${rule.charAt(0).toLowerCase()}${rule.slice(1)}`);
  }
  const packages = [...new Set(pieces.flatMap((piece) => piece.dependencies))];
  lines.push(packages.length ? `Packages they need: ${packages.join(', ')}. Add nothing else.` : 'None of them needs a package. Do not add any.');
  lines.push('All of them are under the MIT License, so they may be copied and changed.');
  lines.push('None of them knows about the others. If one should react to another, pass plain values between them through props and callbacks.');
  return lines;
}

export function writeTray(pieces: Kept[], tool: Tool, sources: Record<string, string> = {}) {
  const fileOf = (piece: Kept) => `${tool === 'chat' ? '' : tool === 'antigravity' || tool === 'grok-terminal' ? '' : '@'}components/${piece.id}.tsx`;
  const goal = `Put ${pieces.length === 1 ? pieces[0]!.name : `these ${pieces.length} pieces`} from Tuggernaut into this React project: ${named(pieces)}.`;
  const each = pieces
    .map((piece) =>
      [`### ${piece.name}`, `${tool === 'chat' ? `Exported as ${piece.exported}.` : `${fileOf(piece)}, exported as ${piece.exported}.`} ${piece.sentence} ${piece.how}`, list(piece.mustNotBreak.filter((rule) => !rule.startsWith('The parent ')))].join('\n\n'),
    )
    .join('\n\n');
  const checks = [
    'Run the type check, the linter and the tests this project already has.',
    'Open the page with all of them on it. The console stays empty.',
    ...pieces.map((piece) => `${piece.name}, with the keyboard alone: ${piece.keys.map((key) => key.press.toLowerCase()).join(', ')}.`),
    'Turn on reduced motion and use each one again. Nothing should travel.',
    'Take one off the page. The others keep working.',
  ].map((line, index) => `${index + 1}. ${line}`);

  const opening: Record<Tool, string> = {
    'claude-code': `${goal}\n\nFirst see how this project names, places and styles its components. Then build, one piece at a time.`,
    codex: `${block('Goal', goal)}\n\nFollow AGENTS.md for the commands and conventions of this repository.`,
    antigravity: `/plan ${goal}`,
    'grok-desktop': `${goal} Follow the patterns of the components next to them.`,
    'grok-terminal': `${goal} Follow AGENTS.md if there is one.`,
    'gemini-cli': goal,
    chat: `${goal} You cannot see my files, so every source is at the end. Answer with the files I should add and one example page that uses all of them.`,
  };
  const closing: Record<Tool, string> = {
    'claude-code': 'Show me each command you ran and what it printed, and a screenshot of the page.',
    codex: '',
    antigravity: 'Have the browser subagent go through this list and put a picture of each piece in the walkthrough.',
    'grok-desktop': '',
    'grok-terminal': 'Show me the output of each.',
    'gemini-cli': '',
    chat: 'Tell me anything in this list that you could not confirm.',
  };
  const source = pieces.filter((piece) => tool === 'chat' && sources[piece.id]).map((piece) => `### components/${piece.id}.tsx\n\n\`\`\`tsx\n${sources[piece.id]!.trimEnd()}\n\`\`\``);

  return [
    opening[tool],
    block('How they fit together', list(together(pieces))),
    block('The pieces', each),
    block(tool === 'codex' ? 'Done when' : 'Check', [checks.join('\n'), closing[tool]].filter(Boolean).join('\n\n')),
    ...(source.length ? [block('Sources', source.join('\n\n'))] : []),
  ].join('\n\n');
}
