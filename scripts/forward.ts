import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { site } from '../src/site.ts';

const folder = join(import.meta.dirname, '../forward');

const page = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Parallex has moved</title>
<link rel="canonical" href="${site.url}/">
<script>
location.replace('${site.url}' + (location.pathname.replace(/^\\/parallex(?=\\/|$)/, '') || '/') + location.search + location.hash);
</script>
<noscript><meta http-equiv="refresh" content="0; url=${site.url}/"></noscript>
</head>
<body>
<p>Parallex has moved to <a href="${site.url}/">${new URL(site.url).host}</a>.</p>
</body>
</html>
`;

await mkdir(folder, { recursive: true });
for (const name of ['index.html', '404.html']) await writeFile(join(folder, name), page);
