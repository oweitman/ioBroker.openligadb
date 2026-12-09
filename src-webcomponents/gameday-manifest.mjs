// @ts-check
import { readFileSync } from 'node:fs';

const translations = JSON.parse(
    readFileSync(new URL('../widgets/openligadb/myi18n/translations.json', import.meta.url), 'utf8'),
);
/** @param {string} key Translation key */
const label = key => translations[key] || { en: key, de: key };

/** @satisfies {import('@iobroker/web-components').WebComponentManifest} */
export const gameDayManifest = {
    $schema: 'https://raw.githubusercontent.com/ioBroker/web-components/main/schemas/manifest.json',
    manifestVersion: 1,
    tag: 'iob-openligadb-gameday',
    name: {
        en: 'OpenLigaDB gameday wc',
        de: 'OpenLigaDB Spieltag wc',
        ru: 'Игровой день OpenLigaDB wc',
        pt: 'Rodada OpenLigaDB wc',
        nl: 'OpenLigaDB speelronde wc',
        fr: 'Journée OpenLigaDB wc',
        it: 'Giornata OpenLigaDB wc',
        es: 'Jornada OpenLigaDB wc',
        pl: 'Kolejka OpenLigaDB wc',
        uk: 'Ігровий день OpenLigaDB wc',
        'zh-cn': 'OpenLigaDB 比赛日 wc',
    },
    description: {
        en: 'Matches and results for one or more gamedays',
        de: 'Spiele und Ergebnisse eines oder mehrerer Spieltage',
        ru: 'Матчи и результаты одного или нескольких игровых дней',
        pt: 'Jogos e resultados de uma ou mais rodadas',
        nl: 'Wedstrijden en uitslagen van een of meer speelronden',
        fr: 'Matchs et résultats d’une ou plusieurs journées',
        it: 'Partite e risultati di una o più giornate',
        es: 'Partidos y resultados de una o varias jornadas',
        pl: 'Mecze i wyniki jednej lub kilku kolejek',
        uk: 'Матчі та результати одного або кількох ігрових днів',
        'zh-cn': '一个或多个比赛日的赛程与结果',
    },
    icon: 'gameday.png',
    module: 'gameday.js',
    size: {
        height: 442,
        width: 486,
        noResize: false,
    },
    settings: {
        type: 'panel',
        items: {
            allMatches: { type: 'objectId', label: label('oid-allmatches') },
            currentGameDay: { type: 'objectId', label: label('oid-currgameday') },
            maxIcon: { type: 'number', label: label('maxicon'), default: 25, min: 0, max: 200 },
            onlyLogo: { type: 'checkbox', label: label('onlylogo'), default: false },
            shortName: { type: 'checkbox', label: label('shortname'), default: false },
            showWeekday: { type: 'checkbox', label: label('showweekday'), default: false },
            highlight: { type: 'text', label: label('highlight'), default: '' },
            showGameDay: { type: 'number', label: label('showgameday'), min: -100, max: 1000 },
            showGameDayCount: { type: 'number', label: label('showgamedaycount'), default: 1, min: 1, max: 100 },
            showGoals: {
                type: 'checkbox',
                label: {
                    en: 'Show goal scorers',
                    de: 'Torschützen anzeigen',
                    ru: 'Показывать авторов голов',
                    pt: 'Mostrar autores dos gols',
                    nl: 'Doelpuntenmakers tonen',
                    fr: 'Afficher les buteurs',
                    it: 'Mostra marcatori',
                    es: 'Mostrar goleadores',
                    pl: 'Pokaż strzelców goli',
                    uk: 'Показувати авторів голів',
                    'zh-cn': '显示进球球员',
                },
                default: false,
            },
        },
    },
};
