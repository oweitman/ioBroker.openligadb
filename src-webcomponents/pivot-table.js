import { defineWebComponent, IobWebComponent } from '@iobroker/web-components/element';
import translations from '../widgets/openligadb/myi18n/translations.json';

const style = `
iob-openligadb-pivot-table { display:block; box-sizing:border-box; width:100%; height:100%; min-width:0; min-height:0; overflow:hidden; color:inherit; font:inherit }
iob-openligadb-pivot-table .scroll { box-sizing:border-box; width:100%; height:100%; min-width:0; min-height:0; overflow:auto }
iob-openligadb-pivot-table .oldb-tt { border-collapse:collapse; color:inherit; font:inherit; width:max-content }
iob-openligadb-pivot-table .oldb-tt th,
iob-openligadb-pivot-table .oldb-tt td { white-space:nowrap; padding:2px 5px }
iob-openligadb-pivot-table .center { text-align:center }
iob-openligadb-pivot-table img { display:block; margin:auto; object-fit:contain }
`;

function resultOf(results) {
    return Array.isArray(results)
        ? results.reduce((best, item) => (item.resultTypeID > (best.resultTypeID || 0) ? item : best), {})
        : {};
}

function rank(teams) {
    return [...teams.values()].sort((a, b) => b.points - a.points || b.goalDiff - a.goalDiff);
}

function createTable(matches, currentGameDay) {
    const teams = new Map();
    const games = new Map();
    const sortedMatches = [...matches].sort((a, b) => Number(a.group.groupOrderID) - Number(b.group.groupOrderID));
    for (const match of sortedMatches) {
        for (const side of ['team1', 'team2']) {
            const source = match[side];
            if (!teams.has(source.teamName)) {
                teams.set(source.teamName, {
                    teamName: source.teamName,
                    shortName: source.shortName || source.teamName,
                    teamIconUrl: source.teamIconUrl || '',
                    points: 0,
                    goalDiff: 0,
                    goals: 0,
                    opponentGoals: 0,
                    ranking: 0,
                });
            }
        }
        const day = Number(match.group.groupOrderID);
        const result = resultOf(match.matchResults);
        if (
            day > currentGameDay ||
            !Number.isFinite(Number(result.pointsTeam1)) ||
            !Number.isFinite(Number(result.pointsTeam2)) ||
            result.pointsTeam1 == null ||
            result.pointsTeam2 == null
        ) {
            continue;
        }
        const a = teams.get(match.team1.teamName);
        const b = teams.get(match.team2.teamName);
        const goalsA = Number(result.pointsTeam1);
        const goalsB = Number(result.pointsTeam2);
        a.points += goalsA > goalsB ? 3 : goalsA === goalsB ? 1 : 0;
        b.points += goalsB > goalsA ? 3 : goalsA === goalsB ? 1 : 0;
        a.goals += goalsA;
        a.opponentGoals += goalsB;
        b.goals += goalsB;
        b.opponentGoals += goalsA;
        a.goalDiff = a.goals - a.opponentGoals;
        b.goalDiff = b.goals - b.opponentGoals;
    }
    rank(teams).forEach((team, index) => {
        team.ranking = index + 1;
    });
    for (const match of sortedMatches) {
        const day = Number(match.group.groupOrderID);
        const result = resultOf(match.matchResults);
        const score =
            day <= currentGameDay && result.pointsTeam1 != null && result.pointsTeam2 != null
                ? `${result.pointsTeam1}:${result.pointsTeam2}`
                : '-:-';
        games.set(`${match.team1.teamName}\u0000${match.team2.teamName}`, score);
    }
    return { teams: [...teams.values()], games };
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

function addCell(row, tag, value, className = '') {
    const cell = document.createElement(tag);
    cell.className = className;
    cell.textContent = String(value);
    row.append(cell);
    return cell;
}

function addIcon(row, tag, team, maxIcon) {
    const cell = addCell(row, tag, '', 'center');
    if (team.teamIconUrl) {
        const img = document.createElement('img');
        img.src = team.teamIconUrl;
        img.alt = team.teamName;
        img.style.maxWidth = `${maxIcon}px`;
        img.style.maxHeight = `${maxIcon}px`;
        cell.append(img);
    }
}

class PivotTableElement extends IobWebComponent {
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
        matches = matches.filter(match => match?.team1?.teamName && match?.team2?.teamName && match?.group);
        const currentGameDay = Number(this.states[settings.currentGameDay]?.val) || 1;
        const maxIcon = Math.max(0, Math.min(200, Number(settings.maxIcon) || 25));
        const { teams, games } = createTable(matches, currentGameDay);
        const marked = highlights(settings.highlight);
        teams.sort(
            settings.sort === 'name'
                ? (a, b) =>
                      (settings.shortName ? a.shortName : a.teamName).localeCompare(
                          settings.shortName ? b.shortName : b.teamName,
                      )
                : (a, b) => a.ranking - b.ranking,
        );
        if (settings.highlightOnTop) {
            teams.sort((a, b) => {
                const index = team =>
                    marked.findIndex(entry => team.teamName.toLowerCase().includes(entry.name.toLowerCase()));
                const aIndex = index(a);
                const bIndex = index(b);
                return (aIndex < 0 ? Infinity : aIndex) - (bIndex < 0 ? Infinity : bIndex);
            });
        }
        const table = document.createElement('table');
        table.className = 'oldb-tt';
        const header = table.insertRow();
        addCell(header, 'th', '#', 'center');
        addCell(header, 'th', '');
        if (!settings.onlyLogo) {
            addCell(header, 'th', '');
        }
        for (const team of teams) {
            addIcon(header, 'th', team, maxIcon);
        }
        const translate = key => translations[key]?.[this.systemLang] || translations[key]?.en || key;
        const diff = addCell(header, 'th', translate('Diff'), 'center');
        diff.title = translate('Diff_tooltip');
        const points = addCell(header, 'th', translate('Punkte'), 'center');
        points.title = translate('Punkte_tooltip');
        for (const team of teams) {
            const row = table.insertRow();
            addCell(row, 'td', team.ranking, 'center');
            addIcon(row, 'td', team, maxIcon);
            if (!settings.onlyLogo) {
                const cell = addCell(row, 'td', '', 'team-name');
                const name = settings.shortName ? team.shortName : team.teamName;
                const highlight = marked.find(item => team.teamName.toLowerCase().includes(item.name.toLowerCase()));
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
            for (const opponent of teams) {
                addCell(
                    row,
                    'td',
                    team === opponent ? '' : games.get(`${team.teamName}\u0000${opponent.teamName}`) || '-',
                    'center',
                );
            }
            addCell(row, 'td', team.goalDiff, 'center');
            addCell(row, 'td', team.points, 'center');
        }
        this.scroll.replaceChildren(table);
    }
}

defineWebComponent('iob-openligadb-pivot-table', PivotTableElement);
