export const site = {
  name: 'Tuggernaut',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://tuggernaut.vercel.app',
  repository: 'https://github.com/obstinix/tuggernaut',
  author: 'Piyush Pandey',
  authorUrl: 'https://github.com/obstinix',
} as const;

export const describe = (count: number) =>
  `Interface motion you can pick up. ${count} animated React and HTML components with live previews, editable code, shadcn install and ready prompts for coding agents.`;

export const installCommand = (id: string, base: string = site.url) => `npx shadcn@latest add ${base}/r/${id}.json`;
