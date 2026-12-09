// @ts-check
import { readFileSync } from 'node:fs';

const translations = JSON.parse(
    readFileSync(new URL('../widgets/openligadb/myi18n/translations.json', import.meta.url), 'utf8'),
);
/** @param {string} key Translation key */
const label = key => translations[key] || { en: key, de: key };

/** @satisfies {import('@iobroker/web-components').WebComponentManifest} */
export const pivotTableManifest = {
    $schema: 'https://raw.githubusercontent.com/ioBroker/web-components/main/schemas/manifest.json',
    manifestVersion: 1,
    tag: 'iob-openligadb-pivot-table',
    name: {
        en: 'OpenLigaDB pivot table wc',
        de: 'OpenLigaDB Kreuztabelle wc',
        ru: 'Сводная таблица OpenLigaDB wc',
        pt: 'Tabela cruzada OpenLigaDB wc',
        nl: 'OpenLigaDB kruistabel wc',
        fr: 'Tableau croisé OpenLigaDB wc',
        it: 'Tabella incrociata OpenLigaDB wc',
        es: 'Tabla cruzada OpenLigaDB wc',
        pl: 'Tabela krzyżowa OpenLigaDB wc',
        uk: 'Зведена таблиця OpenLigaDB wc',
        'zh-cn': 'OpenLigaDB 交叉表 wc',
    },
    description: {
        en: 'Match results of all teams in a league',
        de: 'Spielergebnisse aller Mannschaften einer Liga',
        ru: 'Результаты матчей всех команд лиги',
        pt: 'Resultados dos jogos de todas as equipes de uma liga',
        nl: 'Wedstrijdresultaten van alle teams in een competitie',
        fr: 'Résultats des matchs de toutes les équipes d’une ligue',
        it: 'Risultati delle partite di tutte le squadre di un campionato',
        es: 'Resultados de los partidos de todos los equipos de una liga',
        pl: 'Wyniki meczów wszystkich drużyn w lidze',
        uk: 'Результати матчів усіх команд ліги',
        'zh-cn': '联赛所有球队的比赛结果',
    },
    icon: 'pivottable.png',
    module: 'pivot-table.js',
    size: {
        height: 590,
        width: 979,
        noResize: false,
    },
    settings: {
        type: 'panel',
        items: {
            allMatches: { type: 'objectId', label: label('oid-allmatches') },
            currentGameDay: { type: 'objectId', label: label('oid-currgameday') },
            maxIcon: { type: 'number', label: label('maxicon'), default: 25, min: 0, max: 200 },
            sort: {
                type: 'select',
                label: label('sort'),
                default: 'table',
                options: [
                    {
                        value: 'table',
                        label: {
                            en: 'Table',
                            de: 'Tabelle',
                            ru: 'Таблица',
                            pt: 'Tabela',
                            nl: 'Tabel',
                            fr: 'Classement',
                            it: 'Classifica',
                            es: 'Tabla',
                            pl: 'Tabela',
                            uk: 'Таблиця',
                            'zh-cn': '积分榜',
                        },
                    },
                    {
                        value: 'name',
                        label: {
                            en: 'Name',
                            de: 'Name',
                            ru: 'Название',
                            pt: 'Nome',
                            nl: 'Naam',
                            fr: 'Nom',
                            it: 'Nome',
                            es: 'Nombre',
                            pl: 'Nazwa',
                            uk: 'Назва',
                            'zh-cn': '名称',
                        },
                    },
                ],
            },
            onlyLogo: { type: 'checkbox', label: label('onlylogo'), default: false },
            shortName: { type: 'checkbox', label: label('shortname'), default: false },
            highlightOnTop: { type: 'checkbox', label: label('highlightontop'), default: false },
            highlight: { type: 'text', label: label('highlight'), default: '' },
        },
    },
};
