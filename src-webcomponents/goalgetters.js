import { defineWebComponent, IobWebComponent } from '@iobroker/web-components/element';
import translations from '../widgets/openligadb/myi18n/translations.json';

const style = `
iob-openligadb-goalgetters { display:block; box-sizing:border-box; width:100%; height:100%; min-width:0; min-height:0; overflow:hidden; color:inherit; font:inherit }
iob-openligadb-goalgetters .scroll { box-sizing:border-box; width:100%; height:100%; min-width:0; min-height:0; overflow:auto }
iob-openligadb-goalgetters .oldb-gg { border-collapse:collapse; color:inherit; font:inherit; width:max-content }
iob-openligadb-goalgetters .oldb-gg th, iob-openligadb-goalgetters .oldb-gg td { white-space:nowrap; padding:2px 5px }
iob-openligadb-goalgetters .oldb-left { text-align:left }
`;

function parsedName(value) {
    const name = String(value || '').trim();
    let match = /^(.+),\s*(.+)$/.exec(name);
    if (match) {
        return { last: match[1].trim(), first: match[2].trim() };
    }
    match = /^(.+)\.\s*(.+)$/.exec(name);
    if (match) {
        return { last: match[2].trim(), first: `${match[1].trim()}.` };
    }
    const parts = name.split(/\s+/).filter(Boolean);
    return { last: parts.pop() || '', first: parts.join(' ') };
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

function addCell(row, tag, value, title = '') {
    const cell = document.createElement(tag);
    cell.className = 'oldb-left';
    cell.textContent = String(value);
    if (title) {
        cell.title = title;
    }
    row.append(cell);
    return cell;
}

class GoalgettersElement extends IobWebComponent {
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
        return [settings.goalgetters];
    }

    render() {
        const settings = this.settings;
        const raw = this.states[settings.goalgetters]?.val;
        let scorers;
        try {
            scorers = typeof raw === 'string' ? JSON.parse(raw) : raw;
        } catch {
            scorers = [];
        }
        if (!Array.isArray(scorers)) {
            scorers = [];
        }
        const sorted = scorers
            .filter(item => item && typeof item.goalGetterName === 'string')
            .map(item => ({ ...item, ...parsedName(item.goalGetterName) }))
            .sort(
                settings.sort === 'name'
                    ? (a, b) => `${a.last} ${a.first}`.localeCompare(`${b.last} ${b.first}`, this.systemLang)
                    : (a, b) => Number(b.goalCount) - Number(a.goalCount),
            );
        const marked = highlights(settings.highlight);
        const maxCount = Math.max(1, Math.trunc(Number(settings.maxCount) || 99999));
        const translate = key => translations[key]?.[this.systemLang] || translations[key]?.en || key;
        const table = document.createElement('table');
        table.className = 'oldb-gg oldb-tt';
        const header = table.createTHead().insertRow();
        addCell(header, 'th', translate('Name'), translate('Name_tooltip'));
        addCell(header, 'th', translate('Tore'), translate('Tore_tooltip'));
        const body = table.createTBody();
        let count = 0;
        for (const scorer of sorted) {
            if (count >= maxCount) {
                break;
            }
            const name = scorer.first ? `${scorer.last}, ${scorer.first}` : scorer.last;
            const highlight = marked.find(item => name.toLowerCase().includes(item.name.toLowerCase()));
            if (settings.showOnlyHighlight && !highlight) {
                continue;
            }
            const row = body.insertRow();
            const nameCell = addCell(row, 'td', '');
            if (highlight) {
                const bold = document.createElement('b');
                bold.classList.add('favorite');
                for (const token of highlight.className.split(/\s+/).filter(Boolean)) {
                    bold.classList.add(token);
                }
                bold.textContent = name;
                nameCell.append(bold);
            } else {
                nameCell.textContent = name;
            }
            addCell(row, 'td', scorer.goalCount ?? 0);
            count++;
        }
        this.scroll.replaceChildren(table);
    }
}

defineWebComponent('iob-openligadb-goalgetters', GoalgettersElement);
