import type { Meta } from '../../components/meta.ts';
import { installCommand, site } from '../site.ts';

export type Tool = 'claude-code' | 'codex' | 'antigravity' | 'grok-desktop' | 'grok-terminal' | 'gemini-cli' | 'chat';
export type Project = 'react' | 'next' | 'vue' | 'svelte' | 'html';
export type Task = 'add' | 'match' | 'rebuild';
export type Order = { tool: Tool; model: string; project: Project; task: Task; change: string; values: Record<string, string> };
export type Written = { message: string; file?: { path: string; text: string }; first: string; page: string };
type Sources = { react: string; html: string };
type Model = { id: string; name: string; page: string };

const docs = 'https://platform.claude.com/docs/en/build-with-claude/prompt-engineering';

export const tools: { id: Tool; name: string; page: string; models: Model[] }[] = [
  {
    id: 'claude-code',
    name: 'Claude Code',
    page: 'https://code.claude.com/docs/en/best-practices',
    models: [
      { id: 'fable-5.2', name: 'Fable 5.2', page: `${docs}/prompting-claude-fable-5-2` },
      { id: 'sonnet-5.6', name: 'Sonnet 5.6', page: `${docs}/prompting-claude-sonnet-5-6` },
    ],
  },
  {
    id: 'codex',
    name: 'Codex',
    page: 'https://developers.openai.com/codex/learn/best-practices',
    models: [
      { id: 'gpt-6.3-astra', name: 'GPT-6.3 Astra', page: 'https://developers.openai.com/api/docs/guides/latest-model/gpt-6.3-astra' },
      { id: 'gpt-6.2', name: 'GPT-6.2', page: 'https://learn.chatgpt.com/guides/prompting-gpt-6-2-astra' },
    ],
  },
  {
    id: 'antigravity',
    name: 'Antigravity',
    page: 'https://antigravity.google/docs/learn/prompting',
    models: [
      { id: 'gemini-carbon', name: 'Gemini Carbon', page: 'https://aistudio.google.com/learn/gemini-4-carbon-developer-guide' },
    ],
  },
  { id: 'grok-desktop', name: 'Grok Build (Cursor)', page: 'https://docs.grok.com/build/agents-window/rules', models: [] },
  { id: 'grok-terminal', name: 'Grok Build, terminal', page: 'https://docs.grok.com/build/features/project-rules', models: [] },
  { id: 'gemini-cli', name: 'Gemini CLI', page: 'https://geminicli.com/docs/reference/commands/', models: [] },
  { id: 'chat', name: 'Any chat', page: `${site.url}/llms.txt`, models: [] },
];

export const projects: { id: Project; name: string }[] = [
  { id: 'react', name: 'React' },
  { id: 'next', name: 'Next.js' },
  { id: 'vue', name: 'Vue' },
  { id: 'svelte', name: 'Svelte' },
  { id: 'html', name: 'Plain HTML' },
];

export const tasks: { id: Task; name: string }[] = [
  { id: 'add', name: 'Add it as it is' },
  { id: 'match', name: 'Match my design system' },
  { id: 'rebuild', name: 'Rebuild it with a change' },
];

const usesReact = (project: Project) => project === 'react' || project === 'next';
const list = (lines: string[]) => lines.map((line) => `- ${line}`).join('\n');
const steps = (lines: string[]) => lines.map((line, index) => `${index + 1}. ${line}`).join('\n');
const block = (title: string, body: string) => `## ${title}\n\n${body}`;

function facts(meta: Meta, order: Order) {
  const { project, task, values } = order;
  const react = usesReact(project);
  const file = react ? `components/${meta.id}.tsx` : `tuggernaut/${meta.id}.html`;
  const changed = Object.entries(values);
  const language = projects.find((each) => each.id === project)!.name;
  const change = order.change.trim() || 'describe your change here';

  const goal = {
    add: react
      ? `Put the ${meta.name} from Tuggernaut into this ${language} project, unchanged.`
      : `Bring the ${meta.name} from Tuggernaut into this ${language} project, with the same behaviour.`,
    match: `Bring the ${meta.name} from Tuggernaut into this ${language} project and restyle it with the design system that is already here.`,
    rebuild: `Build a version of the Tuggernaut ${meta.name} for this ${language} project with one change: ${change}`,
  }[task];

  const fit: string[] = [];
  if (project === 'next') fit.push("The file is a client component and starts with 'use client'. Import it from a server component as it is.");
  if (project === 'vue') fit.push('Rewrite it as one single-file component with <script setup lang="ts">. Start it in onMounted and stop it in onBeforeUnmount.');
  if (project === 'svelte') fit.push('Rewrite it as one Svelte component. Start it in an $effect and return the clean-up from that effect.');
  if (project === 'html') fit.push('Keep it dependency-free: one style block, the markup and one module script.');
  if (task === 'add' && react) fit.push('Do not edit the file. Set it up through its props.');
  if (task === 'match') {
    fit.push('It reads its colours from --foreground, --card, --border and --ring. Point those at the tokens of this project, and leave the movement alone.');
  }
  if (task === 'rebuild') fit.push('Change only what the request needs. Everything under "Must not break" still holds.');
  if (changed.length) {
    fit.push(`Use these values, chosen on the page: ${changed.map(([name, value]) => `${name} ${value}`).join(', ')}.`);
  }
  if (!meta.dependencies.length) fit.push('It needs no packages. Do not add any.');

  fit.push('The component is under the MIT License, so it may be copied and changed.');

  const parts = meta.parts.map((part) => `${part.name}: \`${part.selector}\``);
  const options = meta.props.map((prop) => `\`${prop.name}\`${prop.standard ? ` (${prop.standard})` : ''}: ${prop.does}`);
  const keep = [...meta.mustNotBreak, meta.calm, meta.cleanUp];
  const checks = [
    'Run the type check, the linter and the tests this project already has.',
    `Use it with the pointer, then with the keyboard alone: ${meta.keys.map((key) => key.press.toLowerCase()).join(', ')}.`,
    'Interrupt it halfway and reverse it.',
    'Turn on reduced motion and use it again. Nothing should travel.',
    'Put two on one page, then remove one. The other keeps working and the console stays empty.',
  ];
  const first = react
    ? installCommand(meta.id)
    : `curl --create-dirs -o ${file} ${site.url}/components/${meta.id}.html`;
  return { file, goal, fit, parts, options, keep, checks, first, react };
}

type Facts = ReturnType<typeof facts>;

const about = (meta: Meta) => `${meta.sentence} ${meta.how}`;

const everything = (meta: Meta, from: Facts) =>
  [
    block('What it does', about(meta)),
    block('Parts', list(from.parts)),
    block('Options', list(from.options)),
    block('Must not break', list(from.keep)),
  ].join('\n\n');

function claudeCode(meta: Meta, order: Order, from: Facts): Written {
  const owner =
    order.model === 'fable-5.2' && order.task !== 'add'
      ? '\n\nYou own this codebase and maintain it. If it already has a spring, a colour helper or a switch like this one, build on that instead of adding a second.'
      : '';
  const narrow =
    order.model === 'sonnet-5.6'
      ? '\n\nFinish all of it before you reply. If a detail is open, take the sensible option and tell me which. Make the smallest change that does the job, and suggest anything further instead of doing it.'
      : '';
  return {
    first: from.first,
    page: '',
    message: `${from.goal} The source is @${from.file}

First see how this project names, places and styles its components, and read that file to the end. Then build.${owner}${narrow}

${block('Fit it in', list(from.fit))}

${everything(meta, from)}

${block('Check', `${steps(from.checks)}\n\nShow me each command you ran and what it printed, and a screenshot of both states.`)}`,
  };
}

function codex(meta: Meta, order: Order, from: Facts): Written {
  const decide =
    order.model === 'gpt-6.3-astra'
      ? `\n\n${block('Yours to decide', 'Where the file goes, what it is called and how its styles are split, following what is here. Ask me only before you change how it behaves or add a package.')}\n\n${block('How it moves', `${meta.how} Look at the rendered sequence and check the movement from frame to frame, not only the two ends.`)}`
      : '';
  const review =
    order.model === 'gpt-6.2'
      ? `\n\n${block('What I will look at', 'I will flip it ten times quickly, reverse it halfway, and try it at 0.1 speed. It should never jump.')}`
      : '';
  return {
    first: from.first,
    page: '',
    message: `${block('Goal', from.goal)}

${block('Context', `The source is @${from.file}. Follow AGENTS.md for the commands and conventions of this repository.\n\n${about(meta)}\n\n${list(from.parts)}`)}

${block('Constraints', list([...from.fit, ...from.keep]))}

${block('Options', list(from.options))}${decide}${review}

${block('Done when', list(from.checks))}`,
  };
}

function antigravity(meta: Meta, order: Order, from: Facts): Written {
  const carbon =
    order.model === 'gemini-carbon'
      ? '\n\nBefore you plan, ask me about anything here that could be read two ways. Then write a small script that drives the page through the checks below, record what fails at the start, and keep going until all of it passes.'
      : '';
  return {
    first: from.first,
    page: '',
    file: {
      path: `.agents/skills/${meta.id}/SKILL.md`,
      text: `---
name: ${meta.id}
description: Use when working on the ${meta.name} component or a file that imports it. Lists what it must keep doing.
---

# ${meta.name}

${about(meta)}

## Parts

${list(from.parts)}

## Must not break

${list(from.keep)}
`,
    },
    message: `/plan ${from.goal}${carbon}

${block('Scope and inputs', `The source is ${from.file}. The skill ${meta.id} in .agents/skills/ lists what it must keep doing.\n\n${about(meta)}`)}

${block('Constraints', list([...from.fit, ...from.keep]))}

${block('Options', list(from.options))}

${block('Verification', `${steps(from.checks)}\n${from.checks.length + 1}. Have the browser subagent open the page and repeat steps 2 to 5. Put a picture of each state in the walkthrough, at desktop width and at 390 pixels.`)}`,
  };
}

const ruleBody = (meta: Meta, from: Facts) => `# ${meta.name}

${about(meta)}

${list(from.keep)}
`;

function grokDesktop(meta: Meta, _: Order, from: Facts): Written {
  return {
    first: from.first,
    page: '',
    file: {
      path: `.cursor/rules/${meta.id}.mdc`,
      text: `---
description: What the ${meta.name} component must keep doing
globs: ${from.file}
alwaysApply: false
---

${ruleBody(meta, from)}`,
    },
    message: `${from.goal} Start from @${from.file} and follow the patterns of the components next to it. The rule ${meta.id} says what must not break.

${list(from.fit)}

${block('Options', list(from.options))}

When it is in:

${steps(from.checks)}`,
  };
}

function grokTerminal(meta: Meta, _: Order, from: Facts): Written {
  return {
    first: from.first,
    page: '',
    file: { path: `.grok/rules/${meta.id}.md`, text: ruleBody(meta, from) },
    message: `${from.goal} The source is ${from.file}. The rule .grok/rules/${meta.id}.md says what must not break.

${list(from.fit)}

${block('Options', list(from.options))}

Then run these and show me the output:

${steps(from.checks)}`,
  };
}

function geminiCli(meta: Meta, _: Order, from: Facts): Written {
  return {
    first: from.first,
    page: '',
    message: `@${from.file}

The file above is the ${meta.name} from Tuggernaut.

${everything(meta, from)}

${block('Task', `${from.goal}\n\n${list(from.fit)}`)}

${block('Check', steps(from.checks))}`,
  };
}

function chat(meta: Meta, _: Order, from: Facts, sources: Sources): Written {
  const source = from.react ? sources.react : sources.html;
  return {
    first: '',
    page: '',
    message: `${from.goal} You cannot see my files, so the whole source is at the end. Answer with one complete file I can paste, then a short example that uses it.

${list(from.fit)}

${everything(meta, from)}

${block('Before you answer', `Go through this list against your code and tell me anything you could not confirm:\n\n${steps(from.checks)}`)}

${block('Source', `\`\`\`${from.react ? 'tsx' : 'html'}\n${source.trimEnd()}\n\`\`\``)}`,
  };
}

const writers: Record<Tool, (meta: Meta, order: Order, from: Facts, sources: Sources) => Written> = {
  'claude-code': claudeCode,
  codex,
  antigravity,
  'grok-desktop': grokDesktop,
  'grok-terminal': grokTerminal,
  'gemini-cli': geminiCli,
  chat,
};

export function writePrompt(meta: Meta, order: Order, sources: Sources): Written {
  const tool = tools.find((each) => each.id === order.tool)!;
  const model = tool.models.find((each) => each.id === order.model);
  const written = writers[order.tool](meta, order, facts(meta, order), sources);
  return { ...written, page: model?.page ?? tool.page };
}

export function changedLines(before: string, after: string) {
  const old = new Map<string, number>();
  for (const line of before.split('\n')) old.set(line, (old.get(line) ?? 0) + 1);
  return after.split('\n').map((line) => {
    const left = old.get(line) ?? 0;
    if (left) old.set(line, left - 1);
    return !left && line.trim() !== '';
  });
}
