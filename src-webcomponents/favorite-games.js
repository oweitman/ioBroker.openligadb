import { defineWebComponent, IobWebComponent } from '@iobroker/web-components/element';

const style = `
iob-openligadb-favorite-games { display:block; box-sizing:border-box; width:100%; height:100%; min-width:0; min-height:0; overflow:hidden; color:inherit; font:inherit }
iob-openligadb-favorite-games .scroll { box-sizing:border-box; width:100%; height:100%; min-width:0; min-height:0; overflow:auto }
iob-openligadb-favorite-games .oldb-tt { border-collapse:collapse; color:inherit; font:inherit; width:max-content }
iob-openligadb-favorite-games .oldb-tt td { white-space:nowrap; padding:2px 5px }
iob-openligadb-favorite-games .oldb-tt td.oldb-datetime { padding-right:1px }
iob-openligadb-favorite-games .oldb-tt td.oldb-first-icon { padding-left:1px }
iob-openligadb-favorite-games .oldb-center { text-align:center }
iob-openligadb-favorite-games .oldb-right { text-align:right }
iob-openligadb-favorite-games .oldb-left { text-align:left }
iob-openligadb-favorite-games .oldb-icon { display:block; margin:auto; object-fit:contain }
`;

function parseDate(value) {
    if (typeof value !== 'string') {
        return null;
    }
    const parts = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(value);
    if (!parts) {
        return null;
    }
    const date = new Date(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3]), Number(parts[4]), Number(parts[5]));
    return Number.isNaN(date.getTime()) ? null : date;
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

function matchingFilter(name, filters) {
    return filters.find(item => name.toLowerCase().includes(item.name.toLowerCase()));
}

function resultOf(results) {
    return Array.isArray(results)
        ? results.reduce((best, item) => (item.resultTypeID > (best.resultTypeID || 0) ? item : best), {})
        : {};
}

function addCell(row, value, className = '') {
    const cell = document.createElement('td');
    cell.className = className;
    cell.textContent = String(value);
    row.append(cell);
    return cell;
}

function addIcon(row, team, maxIcon, first = false) {
    const cell = addCell(row, '', `oldb-center oldb-tdicon${first ? ' oldb-first-icon' : ''}`);
    if (team.teamIconUrl) {
        const image = document.createElement('img');
        image.className = 'oldb-icon';
        image.src = team.teamIconUrl;
        image.alt = team.teamName;
        image.style.maxWidth = `${maxIcon}px`;
        image.style.maxHeight = `${maxIcon}px`;
        cell.append(image);
    }
}

function addName(row, name, filter) {
    const cell = addCell(row, '', 'oldb-full');
    if (!filter) {
        cell.textContent = name;
        return;
    }
    const bold = document.createElement('b');
    bold.classList.add('favorite');
    for (const token of filter.className.split(/\s+/).filter(Boolean)) {
        bold.classList.add(token);
    }
    bold.textContent = name;
    cell.append(bold);
}

class FavoriteGamesElement extends IobWebComponent {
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
        const ids = [];
        const count = Math.max(1, Math.min(20, Math.trunc(Number(settings.leagueCount) || 1)));
        for (let number = 1; number <= count; number++) {
            ids.push(settings[`allMatches${number}`], settings[`currentGameDay${number}`]);
        }
        return ids;
    }

    render() {
        const settings = this.settings;
        const count = Math.max(1, Math.min(20, Math.trunc(Number(settings.leagueCount) || 1)));
        const games = [];
        const missingFilters = [];
        for (let number = 1; number <= count; number++) {
            const filters = filtersOf(settings[`filter${number}`]);
            if (!filters.length) {
                missingFilters.push(number);
                continue;
            }
            const raw = this.states[settings[`allMatches${number}`]]?.val;
            let matches;
            try {
                matches = typeof raw === 'string' ? JSON.parse(raw) : raw;
            } catch {
                matches = [];
            }
            if (!Array.isArray(matches)) {
                continue;
            }
            const currentDay = Math.trunc(Number(this.states[settings[`currentGameDay${number}`]]?.val) || 1);
            const configuredDay = Math.trunc(Number(settings[`showGameDay${number}`]) || 0);
            const firstDay = configuredDay < 0 ? currentDay + configuredDay : configuredDay || currentDay;
            const dayCount = Math.max(1, Math.trunc(Number(settings[`showGameDayCount${number}`]) || 9999));
            for (const match of matches) {
                const day = Number(match?.group?.groupOrderID);
                const date = parseDate(match?.matchDateTime);
                if (
                    !date ||
                    !Number.isFinite(day) ||
                    !match?.team1?.teamName ||
                    !match?.team2?.teamName ||
                    day < firstDay ||
                    day >= firstDay + dayCount
                ) {
                    continue;
                }
                if (!matchingFilter(match.team1.teamName, filters) && !matchingFilter(match.team2.teamName, filters)) {
                    continue;
                }
                const firstName = settings[`shortName${number}`]
                    ? match.team1.shortName || match.team1.teamName
                    : match.team1.teamName;
                const secondName = settings[`shortName${number}`]
                    ? match.team2.shortName || match.team2.teamName
                    : match.team2.teamName;
                games.push({
                    match,
                    date,
                    firstName,
                    secondName,
                    firstFilter: matchingFilter(firstName, filters),
                    secondFilter: matchingFilter(secondName, filters),
                    abbreviation: settings[`abbreviation${number}`] || '',
                });
            }
        }
        games.sort((a, b) => a.date - b.date);
        const table = document.createElement('table');
        table.className = 'oldb-tt';
        const today = new Date();
        const lang = this.systemLang || 'en';
        const maxIcon = Math.max(0, Math.min(200, Number(settings.maxIcon) || 25));
        for (const game of games) {
            const row = table.insertRow();
            if (game.date.toDateString() === today.toDateString()) {
                row.classList.add('todaygame');
            }
            if (settings.showWeekday) {
                addCell(row, game.date.toLocaleString(lang, { weekday: 'short' }), 'oldb-left');
            }
            if (settings.showAbbreviation) {
                addCell(row, game.abbreviation, 'oldb-left');
            }
            const date = game.date.toLocaleString(lang, { month: '2-digit', day: '2-digit' });
            const time = game.date.toLocaleString(lang, { hour: '2-digit', minute: '2-digit' });
            addCell(row, `${date} ${time}`, 'oldb-left oldb-datetime');
            addIcon(row, game.match.team1, maxIcon, true);
            if (!settings.onlyLogo) {
                addName(row, game.firstName, game.firstFilter);
            }
            if (settings.showResult) {
                const result = resultOf(game.match.matchResults);
                addCell(row, result.pointsTeam1 ?? '-', 'oldb-left');
                addCell(row, ':', 'oldb-left');
                addCell(row, result.pointsTeam2 ?? '-', 'oldb-left');
            } else {
                addCell(row, ':', 'oldb-left');
            }
            addIcon(row, game.match.team2, maxIcon);
            if (!settings.onlyLogo) {
                addName(row, game.secondName, game.secondFilter);
            }
        }
        this.scroll.replaceChildren(table);
        if (missingFilters.length) {
            const warning = document.createElement('div');
            warning.textContent = `No filter set for: ${missingFilters.map(number => `group${number}`).join(' ')}`;
            this.scroll.append(warning);
        }
    }
}

defineWebComponent('iob-openligadb-favorite-games', FavoriteGamesElement);
