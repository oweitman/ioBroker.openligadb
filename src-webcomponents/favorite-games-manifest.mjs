// @ts-check
import { readFileSync } from 'node:fs';

const translations = JSON.parse(
    readFileSync(new URL('../widgets/openligadb/myi18n/translations.json', import.meta.url), 'utf8'),
);
/** @param {string} key Translation key */
const label = key => translations[key] || { en: key, de: key };

const leagueFields = Object.fromEntries(
    Array.from({ length: 20 }, (_, index) => {
        const number = index + 1;
        const hidden = `data.leagueCount < ${number}`;
        return [
            [
                `league${number}`,
                {
                    type: 'header',
                    text: Object.fromEntries(
                        Object.entries(label('group_leagues')).map(([lang, value]) => [lang, `${value} ${number}`]),
                    ),
                    hidden,
                },
            ],
            [`allMatches${number}`, { type: 'objectId', label: label('oid-allmatches'), hidden }],
            [`currentGameDay${number}`, { type: 'objectId', label: label('oid-currgameday'), hidden }],
            [`showGameDay${number}`, { type: 'number', label: label('showgameday'), min: -100, max: 1000, hidden }],
            [
                `showGameDayCount${number}`,
                { type: 'number', label: label('showgamedaycount'), min: 0, max: 9999, hidden },
            ],
            [`shortName${number}`, { type: 'checkbox', label: label('shortname'), default: false, hidden }],
            [`abbreviation${number}`, { type: 'text', label: label('abbreviation'), default: '', hidden }],
            [`filter${number}`, { type: 'text', label: label('filter'), default: '', hidden }],
        ];
    }).flat(),
);

/** @satisfies {import('@iobroker/web-components').WebComponentManifest} */
export const favoriteGamesManifest = {
    $schema: 'https://raw.githubusercontent.com/ioBroker/web-components/main/schemas/manifest.json',
    manifestVersion: 1,
    tag: 'iob-openligadb-favorite-games',
    name: {
        en: 'OpenLigaDB games of favorite clubs wc',
        de: 'OpenLigaDB Spiele der Lieblingsvereine wc',
        ru: 'Матчи любимых клубов OpenLigaDB wc',
        pt: 'Jogos dos clubes favoritos OpenLigaDB wc',
        nl: 'Wedstrijden van favoriete clubs OpenLigaDB wc',
        fr: 'Matchs des clubs favoris OpenLigaDB wc',
        it: 'Partite dei club preferiti OpenLigaDB wc',
        es: 'Partidos de clubes favoritos OpenLigaDB wc',
        pl: 'Mecze ulubionych klubów OpenLigaDB wc',
        uk: 'Матчі улюблених клубів OpenLigaDB wc',
        'zh-cn': 'OpenLigaDB 收藏俱乐部比赛 wc',
    },
    description: {
        en: 'Upcoming matches of favorite clubs from up to 20 leagues',
        de: 'Anstehende Spiele der Lieblingsvereine aus bis zu 20 Ligen',
        ru: 'Предстоящие матчи любимых клубов из 20 лиг',
        pt: 'Próximos jogos dos clubes favoritos de até 20 ligas',
        nl: 'Komende wedstrijden van favoriete clubs uit maximaal 20 competities',
        fr: 'Prochains matchs des clubs favoris de 20 ligues au maximum',
        it: 'Prossime partite dei club preferiti di massimo 20 campionati',
        es: 'Próximos partidos de clubes favoritos de hasta 20 ligas',
        pl: 'Nadchodzące mecze ulubionych klubów z maksymalnie 20 lig',
        uk: 'Майбутні матчі улюблених клубів із 20 ліг',
        'zh-cn': '最多 20 个联赛中收藏俱乐部的未来比赛',
    },
    icon: 'favorite-games.png',
    module: 'favorite-games.js',
    size: {
        width: 608,
        height: 200,
        noResize: false,
    },
    settings: {
        type: 'panel',
        items: {
            leagueCount: { type: 'number', label: label('lcount'), default: 1, min: 1, max: 20 },
            maxIcon: { type: 'number', label: label('maxicon'), default: 25, min: 0, max: 200 },
            showResult: { type: 'checkbox', label: label('showresult'), default: false },
            onlyLogo: { type: 'checkbox', label: label('onlylogo'), default: false },
            showAbbreviation: { type: 'checkbox', label: label('showabbreviation'), default: false },
            showWeekday: { type: 'checkbox', label: label('showweekday'), default: false },
            ...leagueFields,
        },
    },
};
