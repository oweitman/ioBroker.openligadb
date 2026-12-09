import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { checkManifest, syncWebComponentEntries } from '@iobroker/web-components';
import { pivotTableManifest } from './pivot-table-manifest.mjs';
import { gameDayManifest } from './gameday-manifest.mjs';
import { favoriteGamesManifest } from './favorite-games-manifest.mjs';
import { tableManifest } from './table-manifest.mjs';
import { goalgettersManifest } from './goalgetters-manifest.mjs';

await mkdir('admin/webcomponents', { recursive: true });
for (const [component, file] of [
    [pivotTableManifest, 'pivot-table'],
    [gameDayManifest, 'gameday'],
    [favoriteGamesManifest, 'favorite-games'],
    [tableManifest, 'table'],
    [goalgettersManifest, 'goalgetters'],
]) {
    const error = checkManifest(component);
    if (error) {
        throw new Error(`${file}: ${error}`);
    }
    await build({
        entryPoints: [`src-webcomponents/${file}.js`],
        outfile: `admin/webcomponents/${file}.js`,
        bundle: true,
        format: 'esm',
        target: 'es2022',
    });
    await writeFile(`admin/webcomponents/${file}.json`, `${JSON.stringify(component, null, 2)}\n`);
}
const ioPackage = JSON.parse(await readFile('io-package.json', 'utf8'));
ioPackage.common.webComponents = ioPackage.common.webComponents || ['webcomponents/pivot-table.json'];
for (const file of ['gameday', 'favorite-games', 'table', 'goalgetters']) {
    if (
        !ioPackage.common.webComponents.some(
            entry => (typeof entry === 'string' ? entry : entry.manifest) === `webcomponents/${file}.json`,
        )
    ) {
        ioPackage.common.webComponents.push(`webcomponents/${file}.json`);
    }
}
const synced = await syncWebComponentEntries(ioPackage.common.webComponents, file => readFile(`admin/${file}`, 'utf8'));
if (synced.problems.length) {
    throw new Error(synced.problems.map(problem => problem.message).join('\n'));
}
ioPackage.common.webComponents = synced.entries;
await writeFile('io-package.json', `${JSON.stringify(ioPackage, null, 2)}\n`);
