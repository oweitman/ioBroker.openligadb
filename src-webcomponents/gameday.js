import { defineWebComponent, IobWebComponent } from '@iobroker/web-components/element';

const style = `
iob-openligadb-gameday { display:block; box-sizing:border-box; width:100%; height:100%; min-width:0; min-height:0; overflow:hidden; color:inherit; font:inherit }
iob-openligadb-gameday .scroll { box-sizing:border-box; width:100%; height:100%; min-width:0; min-height:0; overflow:auto }
iob-openligadb-gameday .oldb-tt { border-collapse:collapse; color:inherit; font:inherit; width:100%; min-width:max-content }
iob-openligadb-gameday .oldb-tt td { white-space:nowrap; padding:2px 5px }
iob-openligadb-gameday .oldb-wrap { white-space:normal !important }
iob-openligadb-gameday .oldb-goal { white-space:nowrap; display:inline-block }
iob-openligadb-gameday .oldb-center { text-align:center }
iob-openligadb-gameday .oldb-right { text-align:right }
iob-openligadb-gameday .oldb-left { text-align:left }
iob-openligadb-gameday .oldb-datetime { font-weight:bold }
iob-openligadb-gameday .oldb-icon { display:block; margin:auto; object-fit:contain }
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

function sameDay(a, b) {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function resultOf(results) {
    return Array.isArray(results)
        ? results.reduce((best, item) => (item.resultTypeID > (best.resultTypeID || 0) ? item : best), {})
        : {};
}

function highlights(value) {
    return String(value || '')
        .split(';')
        .map(part => {
            const match = /^(.*?)\[(.*?)\]$/.exec(part.trim());
            return { name: (match ? match[1] : part).trim(), className: match ? match[2].trim() : '' };
        })
        .filter(item => item.name);
}

function highlightFor(name, filters) {
    return filters.find(item => name.toLowerCase().includes(item.name.toLowerCase()));
}

function addCell(row, value, className = '', colSpan = 1) {
    const cell = document.createElement('td');
    cell.className = className;
    cell.colSpan = colSpan;
    cell.textContent = String(value);
    row.append(cell);
    return cell;
}

function addIcon(row, team, maxIcon) {
    const cell = addCell(row, '', 'oldb-center oldb-tdicon');
    if (team.teamIconUrl) {
        const img = document.createElement('img');
        img.className = 'oldb-icon';
        img.src = team.teamIconUrl;
        img.alt = team.teamName;
        img.style.maxWidth = `${maxIcon}px`;
        img.style.maxHeight = `${maxIcon}px`;
        cell.append(img);
    }
}

function addTeamName(row, name, highlight, className, onlyLogo) {
    const cell = addCell(row, '', `${className} oldb-full`);
    if (onlyLogo) {
        cell.textContent = '\u00a0';
    } else if (highlight) {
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

function addGoals(table, goals) {
    if (!Array.isArray(goals) || !goals.length) {
        return;
    }
    const row = table.insertRow();
    const cell = addCell(row, '', 'oldb-center oldb-wrap', 7);
    const small = document.createElement('small');
    goals.forEach((goal, index) => {
        const span = document.createElement('span');
        span.className = 'oldb-goal';
        const name = goal.goalGetterName ? ` ${goal.goalGetterName}` : '';
        const minute = goal.matchMinute ? ` (${goal.matchMinute})` : '';
        span.textContent = `${goal.scoreTeam1}:${goal.scoreTeam2}${name}${minute}${goal.isPenalty ? ' (Elfmeter)' : ''}${goal.isOwnGoal ? ' (Eigentor)' : ''}`;
        small.append(span);
        if (index < goals.length - 1) {
            small.append(', ');
        }
    });
    cell.append(small);
}

class GameDayElement extends IobWebComponent {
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
        return [settings.allMatches, settings.currentGameDay];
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
        const currentGameDay = Number(this.states[settings.currentGameDay]?.val) || 1;
        const configuredDay = Math.trunc(Number(settings.showGameDay) || 0);
        const firstDay = configuredDay < 0 ? currentGameDay + configuredDay : configuredDay || currentGameDay;
        const count = Math.max(1, Math.trunc(Number(settings.showGameDayCount) || 1));
        const maxIcon = Math.max(0, Math.min(200, Number(settings.maxIcon) || 25));
        const filters = highlights(settings.highlight);
        const groups = new Map();
        for (const match of matches) {
            const day = Number(match?.group?.groupOrderID);
            if (
                !match?.team1?.teamName ||
                !match?.team2?.teamName ||
                !parseDate(match.matchDateTime) ||
                day < firstDay ||
                day >= firstDay + count
            ) {
                continue;
            }
            let group = groups.get(match.matchDateTime);
            if (!group) {
                group = { date: parseDate(match.matchDateTime), matches: [], favorite: false };
                groups.set(match.matchDateTime, group);
            }
            const firstName = settings.shortName ? match.team1.shortName || match.team1.teamName : match.team1.teamName;
            const secondName = settings.shortName
                ? match.team2.shortName || match.team2.teamName
                : match.team2.teamName;
            const firstHighlight = highlightFor(firstName, filters);
            const secondHighlight = highlightFor(secondName, filters);
            group.favorite ||= !!firstHighlight || !!secondHighlight;
            group.matches.push({ match, firstName, secondName, firstHighlight, secondHighlight });
        }

        const table = document.createElement('table');
        table.className = 'oldb-tt';
        const today = new Date();
        const dateOptions = settings.showWeekday
            ? { weekday: 'short', month: '2-digit', day: '2-digit' }
            : { month: '2-digit', day: '2-digit' };
        const timeOptions = { hour: '2-digit', minute: '2-digit' };
        const language = this.systemLang || 'en';
        for (const group of groups.values()) {
            const header = table.insertRow();
            if (sameDay(today, group.date)) {
                header.classList.add('todaygameheader');
            }
            if (group.favorite) {
                header.classList.add('favorite');
            }
            addCell(header, group.date.toLocaleString(language, dateOptions), 'oldb-right oldb-datetime', 3);
            addCell(header, '');
            addCell(header, group.date.toLocaleString(language, timeOptions), 'oldb-left oldb-datetime', 3);
            for (const item of group.matches) {
                const row = table.insertRow();
                if (sameDay(today, parseDate(item.match.matchDateTime))) {
                    row.classList.add('todaygame');
                }
                const result = resultOf(item.match.matchResults);
                addTeamName(row, item.firstName, item.firstHighlight, 'oldb-right', settings.onlyLogo);
                addIcon(row, item.match.team1, maxIcon);
                addCell(row, result.pointsTeam1 ?? '-', 'oldb-center');
                addCell(row, ':', 'oldb-center');
                addCell(row, result.pointsTeam2 ?? '-', 'oldb-center');
                addIcon(row, item.match.team2, maxIcon);
                addTeamName(row, item.secondName, item.secondHighlight, 'oldb-left', settings.onlyLogo);
                if (settings.showGoals) {
                    addGoals(table, item.match.goals);
                }
            }
        }
        this.scroll.replaceChildren(table);
    }
}

defineWebComponent('iob-openligadb-gameday', GameDayElement);
