import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { meta } from '../../components/buttons-and-switches/polarity-switch/meta.ts';
import { changedLines, type Order, projects, tasks, tools, writePrompt } from '../../src/prompts/build.ts';

const folder = join(import.meta.dirname, '../../components/buttons-and-switches/polarity-switch');
const sources = {
  react: await readFile(join(folder, 'react.tsx'), 'utf8'),
  html: await readFile(join(folder, 'vanilla.html'), 'utf8'),
};
const order = (given: Partial<Order>): Order => ({
  tool: 'claude-code',
  model: '',
  project: 'react',
  task: 'add',
  change: '',
  values: {},
  ...given,
});

test('every prompt names what must not break and ends with checks', () => {
  for (const tool of tools) {
    for (const project of projects) {
      for (const task of tasks) {
        for (const model of ['', ...tool.models.map((each) => each.id)]) {
          const { message, file } = writePrompt(meta, order({ tool: tool.id, model, project: project.id, task: task.id }), sources);
          const all = `${message}\n${file?.text ?? ''}`;
          const where = `${tool.id} ${model} ${project.id} ${task.id}`;
          for (const rule of meta.mustNotBreak) assert.ok(all.includes(rule), where);
          assert.ok(all.includes(meta.calm) && all.includes(meta.cleanUp), where);
          assert.match(message, /reduced motion/i, where);
          assert.match(message, /type check/, where);
          const own = all.replace(sources.react.trimEnd(), '').replace(sources.html.trimEnd(), '');
          assert.doesNotMatch(own, /undefined|\[object|NaN/, where);
        }
      }
    }
  }
});

test('no two tools get the same prompt', () => {
  const messages = tools.map((tool) => writePrompt(meta, order({ tool: tool.id }), sources).message);
  assert.equal(new Set(messages).size, tools.length);
});

test('each tool gets the form it reads', () => {
  const write = (tool: Order['tool']) => writePrompt(meta, order({ tool }), sources);
  assert.match(write('claude-code').message, /@components\/polarity-switch\.tsx/);
  for (const title of ['Goal', 'Context', 'Constraints', 'Done when']) assert.match(write('codex').message, new RegExp(`^## ${title}$`, 'm'));
  assert.equal(write('antigravity').file?.path, '.agents/skills/polarity-switch/SKILL.md');
  assert.match(write('antigravity').message, /walkthrough/);
  assert.equal(write('grok-desktop').file?.path, '.cursor/rules/polarity-switch.mdc');
  assert.match(write('grok-desktop').file!.text, /^---\ndescription: .+\nglobs: .+\nalwaysApply: false\n---/);
  assert.equal(write('grok-terminal').file?.path, '.grok/rules/polarity-switch.md');
  assert.match(write('gemini-cli').message, /^@components\/polarity-switch\.tsx\n/);
  assert.ok(write('chat').message.includes(sources.react.trimEnd()));
  assert.ok(!write('chat').message.includes('@components'));
});

test('projects without React start from the plain version', () => {
  for (const project of ['vue', 'svelte', 'html'] as const) {
    const written = writePrompt(meta, order({ project }), sources);
    assert.match(written.message, /tuggernaut\/polarity-switch\.html/);
    assert.match(written.first, /^curl /);
    assert.ok(writePrompt(meta, order({ project, tool: 'chat' }), sources).message.includes(sources.html.trimEnd()));
  }
});

test('values changed on the page and the described change reach the prompt', () => {
  const { message } = writePrompt(meta, order({ task: 'rebuild', change: 'three positions, not two', values: { reach: '40' } }), sources);
  assert.match(message, /three positions, not two/);
  assert.match(message, /reach 40/);
});

test('a model is offered only with the page its advice comes from', () => {
  for (const tool of tools) {
    for (const model of tool.models) {
      const plain = writePrompt(meta, order({ tool: tool.id, task: 'match' }), sources);
      const written = writePrompt(meta, order({ tool: tool.id, task: 'match', model: model.id }), sources);
      assert.notEqual(written.message, plain.message);
      assert.equal(written.page, model.page);
      assert.match(model.page, /^https:\/\//);
    }
  }
});

test('only the lines that changed are marked', () => {
  assert.deepEqual(changedLines('a\nb\nc', 'a\nx\n\nc'), [false, true, false, false]);
});
