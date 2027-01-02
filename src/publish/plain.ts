import type { Meta } from '../../components/meta.ts';
import { installCommand, site } from '../site.ts';

const fence = (language: string, text: string) => `\`\`\`${language}\n${text.trimEnd()}\n\`\`\``;

export const usage = (meta: Meta) => {
  if (meta.usage) return meta.usage;
  const props = Object.entries(meta.demo)
    .map(([name, value]) => (typeof value === 'string' ? `${name}="${value}"` : `${name}={${JSON.stringify(value)}}`))
    .join(' ');
  return `import { ${meta.exported} } from '@/components/${meta.id}';\n\n<${meta.exported} ${props} />`;
};

export const propsTable = (meta: Meta) =>
  [
    '| Prop | Type | Default | What it does |',
    '|---|---|---|---|',
    ...meta.props.map(
      (prop) => `| \`${prop.name}\` | \`${prop.type.replaceAll('|', '\\|')}\` | ${prop.standard ? `\`${prop.standard}\`` : ''} | ${prop.does} |`,
    ),
  ].join('\n');

export const componentPage = (meta: Meta, react: string, html: string) => `# ${meta.name}

${meta.sentence}

Page: ${site.url}/components/${meta.id}/
Dependencies: ${meta.dependencies.join(', ') || 'none beyond React'}
License: MIT for this component, see ${site.url}/license/

## Install

${fence('bash', installCommand(meta.id))}

## Use

${fence('tsx', usage(meta))}

## How it works

${meta.how}

## Props

${propsTable(meta)}

## Keyboard

${meta.keys.map((key) => `- ${key.press}: ${key.does}`).join('\n')}

## Reduced motion

${meta.calm}

## Clean-up

${meta.cleanUp}

## React source

${fence('tsx', react)}

## HTML source

${fence('html', html)}
`;

export const directory = (metas: readonly Meta[]) => `# ${site.name}

> Working interface motion for React and plain HTML. Every component is one file with no build step to copy, and each has a plain text page with its full source.

Install any component with \`npx shadcn@latest add ${site.url}/r/<id>.json\`.
The registry list is at ${site.url}/r/registry.json.
The components are under the MIT License. The website and its design are not: ${site.url}/license/

## Components

${metas.map((meta) => `- [${meta.name}](${site.url}/components/${meta.id}.md): ${meta.sentence}`).join('\n')}
`;
