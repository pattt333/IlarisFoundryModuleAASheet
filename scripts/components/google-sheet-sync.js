export const SHEET_MODULE = 'ilaris-alternative-actor-sheet';
export const DEFAULT_SHEET_ID = '1lDk5iPP-m6NdXzzH44Cr8uKnxLj7fCCgIsOIMrCMqE0';
export const SHEET_TABS = [
    { id: '143035513', name: 'Alchemie und Tränke' },
    { id: '1452306482', name: 'Ausrüstung und Gegenstände' },
];

export function parseCsv(text) {
    if (typeof text !== 'string' || !text.trim() || /^\s*</.test(text)) throw new Error('Ungültige CSV-Antwort.');
    const records = [];
    let row = [],
        cell = '',
        quoted = false,
        afterQuote = false;
    for (let i = 0; i < text.length; i++) {
        const c = text[i];
        if (quoted) {
            if (c === '"' && text[i + 1] === '"') {
                cell += '"';
                i++;
            } else if (c === '"') {
                quoted = false;
                afterQuote = true;
            } else cell += c;
        } else if (c === '"' && !cell && !afterQuote) quoted = true;
        else if (c === ',') {
            row.push(cell);
            cell = '';
            afterQuote = false;
        } else if (c === '\n' || c === '\r') {
            if (c === '\r' && text[i + 1] === '\n') i++;
            row.push(cell);
            records.push(row);
            row = [];
            cell = '';
            afterQuote = false;
        } else {
            if (afterQuote || c === '"') throw new Error('Ungültige CSV-Anführungszeichen.');
            cell += c;
        }
    }
    if (quoted) throw new Error('Nicht geschlossenes CSV-Feld.');
    if (cell || row.length || afterQuote) {
        row.push(cell);
        records.push(row);
    }
    return records;
}

function parseNumber(value, label) {
    const text = String(value ?? '')
        .trim()
        .replace(/\s*(?:Stein|kg)$/i, '')
        .replace(',', '.');
    if (!/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(text)) throw new Error(`${label}: ungültiger Zahlenwert.`);
    const number = Number(text);
    if (!Number.isFinite(number)) throw new Error(`${label}: ungültiger Zahlenwert.`);
    return number;
}

function escapeHtml(text) {
    return String(text ?? '')
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
}

export function parseSheets(sheetId, sheets) {
    if (!/^[\w-]+$/.test(sheetId) || !Array.isArray(sheets) || !sheets.length) throw new Error('Ungültiges Sheet.');
    const all = [],
        keys = new Set(),
        names = new Set();
    for (const sheet of sheets) {
        const records = parseCsv(sheet.text);
        const headers = records.shift()?.map((v, i) => (i === 0 ? v.replace(/^\uFEFF/, '').trim() : v.trim())) ?? [];
        for (const label of [
            'Name',
            'Beschreibung',
            'Kosten',
            'Gewicht',
            'Werkstatt',
            'Material',
            'Regeltext',
            'Hohe Qualität',
            'Probenschwierigkeit',
        ]) {
            if (!headers.includes(label)) throw new Error(`Tabellenblatt ${sheet.id}: Spalte ${label} fehlt.`);
        }
        let count = 0;
        for (const record of records) {
            if (record.every(value => !value.trim())) continue;
            const source = Object.fromEntries(headers.map((h, i) => [h || `Spalte ${i + 1}`, record[i] ?? '']));
            const name = source.Name.trim();
            if (!name || names.has(name))
                throw new Error(`Leerer oder doppelter Gegenstandsname: ${name || '(leer)'}.`);
            names.add(name);
            const key = `${sheet.id}\u0000${name}`;
            if (keys.has(key)) throw new Error(`Doppelter Eintrag: ${name}.`);
            keys.add(key);
            const text = [
                ['Beschreibung', source.Beschreibung],
                ['Regeltext', source.Regeltext],
                ['Hohe Qualität', source['Hohe Qualität']],
            ]
                .filter(([, value]) => value?.trim())
                .map(
                    ([label, value]) =>
                        `<p><strong>${label}:</strong> ${escapeHtml(value).replaceAll('\n', '<br>')}</p>`
                )
                .join('');
            all.push({
                name,
                type: 'gegenstand',
                system: { preis: parseNumber(source.Kosten, name), gewicht: parseNumber(source.Gewicht, name), text },
                flags: {
                    [SHEET_MODULE]: {
                        crafting: { material: source.Material.trim() },
                        sheetSync: {
                            sheetId,
                            tabId: String(sheet.id),
                            name,
                            source: headers.map((header, i) => ({
                                header: header || `Spalte ${i + 1}`,
                                value: record[i] ?? '',
                            })),
                        },
                    },
                },
            });
            count++;
        }
        if (!count) throw new Error(`Tabellenblatt ${sheet.id} enthält keine Gegenstände.`);
    }
    return all;
}

export async function fetchSheets(sheetId, fetcher = globalThis.fetch) {
    const id = String(sheetId ?? '')
        .trim()
        .match(/(?:\/spreadsheets\/d\/)?([\w-]{10,})(?:\/|$)/)?.[1];
    if (!id) throw new Error('Ungültige Google-Sheet-ID oder URL.');
    const sheets = await Promise.all(
        SHEET_TABS.map(async tab => {
            const response = await fetcher(
                `https://docs.google.com/spreadsheets/d/${id}/export?format=csv&gid=${tab.id}`,
                { cache: 'no-store', credentials: 'omit' }
            );
            if (!response.ok || !(response.headers.get('content-type') ?? '').toLowerCase().includes('text/csv'))
                throw new Error(`${tab.name} konnte nicht als CSV geladen werden.`);
            return { id: tab.id, text: await response.text() };
        })
    );
    return { rows: parseSheets(id, sheets), snapshot: JSON.stringify(sheets), sheetId: id };
}

const plain = doc => (typeof doc?.toObject === 'function' ? doc.toObject() : doc);
const flag = doc => doc?.flags?.[SHEET_MODULE]?.sheetSync;
const docId = doc => doc?._id ?? doc?.id;
const signature = doc => JSON.stringify(plain(doc));
const itemKey = item => `${flag(item)?.tabId}\u0000${flag(item)?.name}`;
const managed = item => ({
    name: item.name,
    preis: item.system?.preis,
    gewicht: item.system?.gewicht,
    text: item.system?.text,
    material: item.flags?.[SHEET_MODULE]?.crafting?.material ?? '',
    ...Object.fromEntries(
        (Array.isArray(flag(item)?.source) ? flag(item).source : []).map(({ header, value }) => [header, value])
    ),
});

export function buildPlan(sheetId, sourceRows, documents) {
    const docs = Array.from(documents, plain),
        rows = [],
        sourceKeys = new Set(sourceRows.map(itemKey));
    let index = 0;
    for (const item of sourceRows) {
        const matched = docs.filter(
            doc => doc.type === 'gegenstand' && flag(doc)?.sheetId === sheetId && itemKey(doc) === itemKey(item)
        );
        const sameName = docs.filter(doc => doc.type === 'gegenstand' && doc.name === item.name);
        let status = 'create',
            changes = [],
            reason = '';
        if (
            matched.length > 1 ||
            (sameName.length && (matched.length !== 1 || sameName.some(doc => docId(doc) !== docId(matched[0]))))
        ) {
            status = 'conflict';
            reason = 'Gleichnamiger oder mehrfach zugeordneter Gegenstand; keine automatische Übernahme.';
        } else if (matched.length === 1) {
            const old = managed(matched[0]),
                next = managed(item);
            changes = Object.keys(next)
                .filter(key => JSON.stringify(old[key]) !== JSON.stringify(next[key]))
                .map(key => ({
                    field: key,
                    old: String(old[key] ?? ''),
                    new: String(next[key] ?? ''),
                }));
            status = changes.length ? 'update' : 'unchanged';
        }
        rows.push({
            id: String(index++),
            status,
            name: item.name,
            changes,
            reason,
            item,
            docId: docId(matched[0]),
            before: matched[0] ? signature(matched[0]) : null,
        });
    }
    for (const doc of docs) {
        const origin = flag(doc);
        if (
            doc.type !== 'gegenstand' ||
            origin?.sheetId !== sheetId ||
            !SHEET_TABS.some(tab => tab.id === String(origin.tabId)) ||
            !origin.name ||
            sourceKeys.has(itemKey(doc))
        )
            continue;
        const duplicates = docs.filter(other => flag(other)?.sheetId === sheetId && itemKey(other) === itemKey(doc));
        rows.push({
            id: String(index++),
            status: duplicates.length === 1 ? 'delete' : 'conflict',
            name: doc.name,
            reason: duplicates.length === 1 ? '' : 'Herkunft ist mehrfach zugeordnet.',
            docId: docId(doc),
            before: signature(doc),
            changes: [],
        });
    }
    return { rows };
}

function assertPack(user, pack) {
    if (!user?.isGM) throw new Error('Nur die Spielleitung darf synchronisieren.');
    if (
        !pack ||
        pack.documentName !== 'Item' ||
        pack.locked ||
        !(pack.metadata?.packageType === 'world' || pack.metadata?.package === 'world')
    )
        throw new Error('Ein entsperrtes Welt-Item-Kompendium ist erforderlich.');
}

export async function applyPlan({ user, pack, plan, selected, fetchCurrent, create }) {
    assertPack(user, pack);
    if ((await fetchCurrent()).snapshot !== plan.snapshot)
        throw new Error('Das Sheet wurde geändert; bitte erneut prüfen.');
    const wanted = new Set(selected),
        actions = plan.rows.filter(row => wanted.has(row.id) && ['create', 'update', 'delete'].includes(row.status));
    const current = await pack.getDocuments();
    for (const row of actions) {
        if (row.status === 'create') {
            if (current.some(doc => doc.type === 'gegenstand' && doc.name === row.name))
                throw new Error('Das Kompendium wurde geändert; bitte erneut prüfen.');
        } else {
            const doc = current.find(entry => docId(plain(entry)) === row.docId);
            if (!doc || signature(doc) !== row.before)
                throw new Error('Das Kompendium wurde geändert; bitte erneut prüfen.');
            if (
                row.status === 'update' &&
                current.some(
                    entry => entry.type === 'gegenstand' && entry.name === row.name && docId(plain(entry)) !== row.docId
                )
            )
                throw new Error('Ein gleichnamiger Gegenstand wurde hinzugefügt; bitte erneut prüfen.');
            if (
                row.status === 'delete' &&
                current.some(
                    entry =>
                        docId(plain(entry)) !== row.docId &&
                        flag(plain(entry))?.sheetId === flag(plain(doc))?.sheetId &&
                        itemKey(plain(entry)) === itemKey(plain(doc))
                )
            )
                throw new Error('Die Herkunft ist nicht mehr eindeutig; bitte erneut prüfen.');
        }
    }
    const result = { created: [], updated: [], deleted: [], failed: [] };
    for (const row of actions) {
        try {
            assertPack(user, pack);
            if (row.status === 'create') {
                const fresh = await pack.getDocuments();
                if (fresh.some(doc => doc.type === 'gegenstand' && doc.name === row.name))
                    throw new Error('Name inzwischen vorhanden.');
                const doc = await create(row.item);
                if (!doc?.id) throw new Error('Erstellung nicht bestätigt.');
                result.created.push(row.name);
            } else {
                const doc = await pack.getDocument(row.docId);
                if (
                    !doc ||
                    signature(doc) !== row.before ||
                    !doc.canUserModify?.(user, row.status === 'delete' ? 'delete' : 'update')
                )
                    throw new Error('Dokument geändert oder keine Berechtigung.');
                if (row.status === 'delete') {
                    await doc.delete();
                    result.deleted.push(row.name);
                } else {
                    await doc.update({
                        name: row.item.name,
                        'system.preis': row.item.system.preis,
                        'system.gewicht': row.item.system.gewicht,
                        'system.text': row.item.system.text,
                        [`flags.${SHEET_MODULE}.crafting.material`]: row.item.flags[SHEET_MODULE].crafting.material,
                        [`flags.${SHEET_MODULE}.sheetSync`]: row.item.flags[SHEET_MODULE].sheetSync,
                    });
                    result.updated.push(row.name);
                }
            }
        } catch (error) {
            result.failed.push({ name: row.name, error: error.message });
            break;
        }
    }
    return result;
}
