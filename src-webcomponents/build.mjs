import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { checkManifest, syncWebComponentEntries } from '@iobroker/web-components';
import { manifest } from './manifest.mjs';

const error = checkManifest(manifest);
if (error) {
    throw new Error(error);
}
await mkdir('admin/webcomponents', { recursive: true });
await build({
    entryPoints: ['src-webcomponents/pivot-table.js'],
    outfile: 'admin/webcomponents/pivot-table.js',
    bundle: true,
    format: 'esm',
    target: 'es2022',
});
await writeFile('admin/webcomponents/pivot-table.json', `${JSON.stringify(manifest, null, 2)}\n`);
const ioPackage = JSON.parse(await readFile('io-package.json', 'utf8'));
ioPackage.common.webComponents = ioPackage.common.webComponents || ['webcomponents/pivot-table.json'];
const synced = await syncWebComponentEntries(ioPackage.common.webComponents, file => readFile(`admin/${file}`, 'utf8'));
if (synced.problems.length) {
    throw new Error(synced.problems.map(problem => problem.message).join('\n'));
}
ioPackage.common.webComponents = synced.entries;
await writeFile('io-package.json', `${JSON.stringify(ioPackage, null, 2)}\n`);
