import { defineWebComponent, IobWebComponent } from '@iobroker/web-components/element';
import translations from '../widgets/openligadb/myi18n/translations.json';

const style = `
iob-openligadb-table { display:block; box-sizing:border-box; width:100%; height:100%; min-width:0; min-height:0; overflow:hidden; color:inherit; font:inherit }
iob-openligadb-table .scroll { box-sizing:border-box; width:100%; height:100%; min-width:0; min-height:0; overflow:auto }
iob-openligadb-table .oldb-tt { border-collapse:collapse; color:inherit; font:inherit; width:max-content }
iob-openligadb-table .oldb-tt th, iob-openligadb-table .oldb-tt td { white-space:nowrap; padding:2px 5px }
iob-openligadb-table .oldb-center { text-align:center }
iob-openligadb-table .oldb-clubheader { text-align:left }
iob-openligadb-table .oldb-icon { display:block; margin:auto; object-fit:contain }
`;

const modes = new Set(['1total', '2home', '3away', '4round1', '5round2']);
const defaultTrendIcons = {
    up: new URL('./trend_up.png', import.meta.url).href,
    down: new URL('./trend_dn.png', import.meta.url).href,
    stable: new URL('./trend_st.png', import.meta.url).href,
};

function trendImageSources(value, defaultImage) {
    if (typeof value !== 'string' || !value.trim()) {
        return [defaultImage];
    }
    const input = value.trim();
    if (/^https?:\/\//i.test(input) || /^data:image\//i.test(input)) {
        return [input, defaultImage];
    }
    if (/^(?:<\?xml[\s\S]*?\?>\s*)?<svg[\s>]/i.test(input)) {
        return [`data:image/svg+xml;charset=utf-8,${encodeURIComponent(input)}`, defaultImage];
    }
    const base64 = input.replace(/\s+/g, '');
    if (base64.length >= 32 && /^[A-Za-z0-9+/]+={0,2}$/.test(base64)) {
        try {
            const header = atob(base64.slice(0, Math.min(128, base64.length) & ~3));
            const mime = header.startsWith('\x89PNG')
                ? 'image/png'
                : header.startsWith('\xff\xd8\xff')
                  ? 'image/jpeg'
                  : header.startsWith('GIF8')
                    ? 'image/gif'
                    : header.startsWith('RIFF') && header.slice(8, 12) === 'WEBP'
                      ? 'image/webp'
                      : header.startsWith('BM')
                        ? 'image/bmp'
                        : /^\s*(?:<\?xml[\s\S]*?\?>\s*)?<svg[\s>]/i.test(header)
                          ? 'image/svg+xml'
                          : null;
            if (mime) {
                return [`data:${mime};base64,${base64}`, defaultImage];
            }
        } catch {
            // A non-image value is handled as a file path below.
        }
    }
    const path = input
        .replaceAll('\\', '/')
        .replace(/^\/+/, '')
        .replace(/^(?:iobroker-data\/)?files\//i, '');
    const parts = path.split('/');
    if (!path || parts.some(part => part === '..' || part === '.')) {
        return [defaultImage];
    }
    const encoded = parts.map(encodeURIComponent).join('/');
    return [`/${encoded}`, `/webfs/${encoded}`, defaultImage];
}

function resultOf(results) {
    return Array.isArray(results)
        ? results.reduce((best, item) => (item?.resultTypeID > (best.resultTypeID || 0) ? item : best), {})
        : {};
}

function filtersOf(value) {
    return String(value || '')
        .split(';')
        .map(part => {
            const match = /^(.*?)\[(.*?)\]$/.exec(part.trim());
            return { name: (match ? match[1] : part).trim(), className: match ? match[2].trim() : '' };
        })
        .filter(item => item.name);
}

function isMatch(name, filters) {
    return filters.some(item => name.toLowerCase().includes(item.name.toLowerCase()));
}

function sortTeams(teams) {
    return [...teams.values()].sort((a, b) => b.points - a.points || b.goalDiff - a.goalDiff);
}

function makeTeam(source) {
    return {
        name: source.teamName,
        shortName: source.shortName || source.teamName,
        icon: source.teamIconUrl || '',
        matches: 0,
        won: 0,
        draw: 0,
        lost: 0,
        goals: 0,
        opponentGoals: 0,
        goalDiff: 0,
        points: 0,
        rank: 0,
        previousRank: null,
    };
}

function recordResult(team, goals, opponentGoals) {
    team.matches++;
    team.goals += goals;
    team.opponentGoals += opponentGoals;
    team.goalDiff = team.goals - team.opponentGoals;
    if (goals > opponentGoals) {
        team.won++;
        team.points += 3;
    } else if (goals === opponentGoals) {
        team.draw++;
        team.points++;
    } else {
        team.lost++;
    }
}

function calculateTable(matches, mode, displayDay, lastGameCount) {
    const teams = new Map();
    const valid = matches.filter(
        match =>
            match?.team1?.teamName && match?.team2?.teamName && Number.isFinite(Number(match?.group?.groupOrderID)),
    );
    for (const match of valid) {
        for (const side of ['team1', 'team2']) {
            if (!teams.has(match[side].teamName)) {
                teams.set(match[side].teamName, makeTeam(match[side]));
            }
        }
    }
    const maxDay = Math.max(0, ...valid.map(match => Number(match.group.groupOrderID)));
    const selected = valid
        .filter(match => {
            const day = Number(match.group.groupOrderID);
            return (
                day <= displayDay &&
                day > displayDay - lastGameCount &&
                (mode !== '4round1' || day <= maxDay / 2) &&
                (mode !== '5round2' || day > maxDay / 2)
            );
        })
        .sort((a, b) => Number(a.group.groupOrderID) - Number(b.group.groupOrderID));
    let activeDay = null;
    let previousRanks = null;
    for (const match of selected) {
        const day = Number(match.group.groupOrderID);
        if (activeDay !== null && day !== activeDay) {
            previousRanks = new Map(sortTeams(teams).map((team, index) => [team.name, index + 1]));
        }
        activeDay = day;
        const result = resultOf(match.matchResults);
        if (result.pointsTeam1 == null || result.pointsTeam2 == null) {
            continue;
        }
        const firstGoals = Number(result.pointsTeam1);
        const secondGoals = Number(result.pointsTeam2);
        if (!Number.isFinite(firstGoals) || !Number.isFinite(secondGoals)) {
            continue;
        }
        if (mode !== '3away') {
            recordResult(teams.get(match.team1.teamName), firstGoals, secondGoals);
        }
        if (mode !== '2home') {
            recordResult(teams.get(match.team2.teamName), secondGoals, firstGoals);
        }
    }
    return sortTeams(teams).map((team, index) => ({
        ...team,
        rank: index + 1,
        previousRank: previousRanks?.get(team.name) ?? null,
    }));
}

function addCell(row, tag, value, className = '', title = '') {
    const cell = document.createElement(tag);
    cell.className = className;
    cell.textContent = String(value);
    if (title) {
        cell.title = title;
    }
    row.append(cell);
    return cell;
}

function addImage(cell, sources, alt, maxIcon) {
    const remaining = Array.isArray(sources) ? [...sources] : [sources];
    if (!remaining[0]) {
        return;
    }
    const image = document.createElement('img');
    image.className = 'oldb-icon';
    image.src = remaining.shift();
    image.addEventListener('error', () => {
        if (remaining.length) {
            image.src = remaining.shift();
        }
    });
    image.alt = alt;
    image.style.maxWidth = `${maxIcon}px`;
    image.style.maxHeight = `${maxIcon}px`;
    cell.append(image);
}

class TableElement extends IobWebComponent {
    constructor() {
        super();
        this.sheet = document.createElement('style');
        this.sheet.textContent = style;
        this.scroll = document.createElement('div');
        this.scroll.className = 'scroll';
    }

    connectedCallback() {
        this.append(this.sheet, this.scroll);
        super.connectedCallback();
    }

    getStateIds(settings) {
        return [settings.allMatches, settings.currentGameDay, settings.modeBinding];
    }

    render() {
        const settings = this.settings;
        const raw = this.states[settings.allMatches]?.val;
        let matches;
        try {
            matches = typeof raw === 'string' ? JSON.parse(raw) : raw;
        } catch {
            matches = [];
        }
        if (!Array.isArray(matches)) {
            matches = [];
        }
        const boundMode = this.states[settings.modeBinding]?.val;
        const mode = [boundMode, settings.mode].find(value => modes.has(value)) || '1total';
        const currentDay = Math.trunc(Number(this.states[settings.currentGameDay]?.val) || 1);
        const displayDay = Math.trunc(Number(settings.showGameDay) || currentDay);
        const lastGameCount = Math.max(1, Math.trunc(Number(settings.lastGameCount) || displayDay));
        const teams = calculateTable(matches, mode, displayDay, lastGameCount);
        const maxIcon = Math.max(0, Math.min(200, Number(settings.maxIcon) || 25));
        const marked = filtersOf(settings.highlight);
        const filtered = filtersOf(settings.filter);
        const translate = key => translations[key]?.[this.systemLang] || translations[key]?.en || key;
        const table = document.createElement('table');
        table.className = 'oldb-tt';
        const header = table.createTHead().insertRow();
        addCell(header, 'th', '#', 'oldb-center oldb-rank');
        const club = addCell(header, 'th', translate('Club'), 'oldb-clubheader', translate('Club_tooltip'));
        club.colSpan = settings.onlyLogo ? 1 : 2;
        for (const [label, className] of [
            ['Sp', 'oldb-games'],
            ['S', 'oldb-won'],
            ['U', 'oldb-draw'],
            ['N', 'oldb-lost'],
            ['Tore', 'oldb-goals'],
            ['Diff', 'oldb-goaldiff'],
            ['Punkte', 'oldb-points'],
        ]) {
            addCell(header, 'th', translate(label), `oldb-center ${className}`, translate(`${label}_tooltip`));
        }
        if (settings.showTrend) {
            addCell(header, 'th', translate('T'), 'oldb-center oldb-trend', translate('T_tooltip'));
        }
        const body = table.createTBody();
        for (const team of teams) {
            const name = settings.shortName ? team.shortName : team.name;
            if (filtered.length && !isMatch(team.name, filtered) && !isMatch(team.shortName, filtered)) {
                continue;
            }
            const row = body.insertRow();
            addCell(row, 'td', team.rank, 'oldb-center oldb-rank');
            addImage(addCell(row, 'td', '', 'oldb-center'), team.icon, team.name, maxIcon);
            if (!settings.onlyLogo) {
                const cell = addCell(row, 'td', '', 'oldb-teamname oldb-full');
                const highlight = marked.find(item => name.toLowerCase().includes(item.name.toLowerCase()));
                if (highlight) {
                    const bold = document.createElement('b');
                    bold.classList.add('favorite');
                    for (const token of highlight.className.split(/\s+/).filter(Boolean)) {
                        bold.classList.add(token);
                    }
                    bold.textContent = name;
                    cell.append(bold);
                } else {
                    cell.textContent = name;
                }
            }
            for (const [value, className] of [
                [team.matches, 'oldb-games'],
                [team.won, 'oldb-won'],
                [team.draw, 'oldb-draw'],
                [team.lost, 'oldb-lost'],
                [`${team.goals}:${team.opponentGoals}`, 'oldb-goals'],
                [team.goalDiff, 'oldb-goaldiff'],
            ]) {
                addCell(row, 'td', value, `oldb-center ${className}`);
            }
            const points = addCell(row, 'td', '', 'oldb-center oldb-points');
            const strong = document.createElement('strong');
            strong.textContent = String(team.points);
            points.append(strong);
            if (settings.showTrend) {
                const trend = addCell(row, 'td', '', 'oldb-center oldb-trend');
                const icon =
                    team.previousRank === null
                        ? ''
                        : team.rank < team.previousRank
                          ? 'up'
                          : team.rank > team.previousRank
                            ? 'down'
                            : 'stable';
                const sources =
                    icon === 'up'
                        ? trendImageSources(settings.iconUp, defaultTrendIcons.up)
                        : icon === 'down'
                          ? trendImageSources(settings.iconDown, defaultTrendIcons.down)
                          : icon === 'stable'
                            ? trendImageSources(settings.iconStable, defaultTrendIcons.stable)
                            : '';
                addImage(trend, sources, icon, maxIcon);
            }
        }
        this.scroll.replaceChildren(table);
    }
}

defineWebComponent('iob-openligadb-table', TableElement);
