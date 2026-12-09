// @ts-check
import { readFileSync } from 'node:fs';

const translations = JSON.parse(
    readFileSync(new URL('../widgets/openligadb/myi18n/translations.json', import.meta.url), 'utf8'),
);
/** @param {string} key Translation key */
const label = key => translations[key] || { en: key, de: key };

/** @satisfies {import('@iobroker/web-components').WebComponentManifest} */
export const goalgettersManifest = {
    $schema: 'https://raw.githubusercontent.com/ioBroker/web-components/main/schemas/manifest.json',
    manifestVersion: 1,
    tag: 'iob-openligadb-goalgetters',
    name: {
        en: 'OpenLigaDB goalgetters wc',
        de: 'OpenLigaDB Torschützen wc',
        ru: 'Бомбардиры OpenLigaDB wc',
        pt: 'Artilheiros OpenLigaDB wc',
        nl: 'OpenLigaDB topscorers wc',
        fr: 'Buteurs OpenLigaDB wc',
        it: 'Marcatori OpenLigaDB wc',
        es: 'Goleadores OpenLigaDB wc',
        pl: 'Strzelcy OpenLigaDB wc',
        uk: 'Бомбардири OpenLigaDB wc',
        'zh-cn': 'OpenLigaDB 射手榜 wc',
    },
    description: {
        en: 'Top scorers of a league or season',
        de: 'Torschützenliste einer Liga oder Saison',
        ru: 'Лучшие бомбардиры лиги или сезона',
        pt: 'Maiores artilheiros de uma liga ou temporada',
        nl: 'Topscorers van een competitie of seizoen',
        fr: 'Meilleurs buteurs d’une ligue ou saison',
        it: 'Migliori marcatori di un campionato o stagione',
        es: 'Máximos goleadores de una liga o temporada',
        pl: 'Najlepsi strzelcy ligi lub sezonu',
        uk: 'Найкращі бомбардири ліги або сезону',
        'zh-cn': '联赛或赛季的最佳射手',
    },
    icon: 'goalgetters.png',
    module: 'goalgetters.js',
    settings: {
        type: 'panel',
        items: {
            goalgetters: { type: 'objectId', label: label('oid-goalgetters') },
            maxCount: { type: 'number', label: label('maxcount'), min: 1, max: 10000 },
            sort: {
                type: 'select',
                label: label('sort'),
                default: 'goal',
                options: [
                    { value: 'goal', label: label('Tore') },
                    { value: 'name', label: label('Name') },
                ],
            },
            showOnlyHighlight: { type: 'checkbox', label: label('showonlyhighlight'), default: false },
            highlight: { type: 'text', label: label('highlight'), default: '' },
        },
    },
};
