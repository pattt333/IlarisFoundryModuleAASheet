const TYPES = new Set(['gegenstand']);

export async function importRows({ user, pack, rows, create, allowDuplicates = false }) {
    if (!user?.isGM) throw new Error('Nur die Spielleitung darf importieren.');
    const isWorld = pack?.metadata?.packageType === 'world' || pack?.metadata?.package === 'world';
    if (!pack || pack.documentName !== 'Item' || !isWorld || pack.locked)
        throw new Error('Das Ziel muss ein entsperrtes Welt-Item-Kompendium sein.');
    const result = { created: [], skipped: [], failed: [] };
    const index = await pack.getIndex({ fields: ['name', 'type'] });
    const existing = new Set(Array.from(index, entry => JSON.stringify([entry.name, entry.type])));
    for (const row of rows.filter(entry => entry.selected)) {
        if (!user.isGM || pack.locked) {
            result.failed.push({ name: row.name, error: 'Berechtigung oder Kompendiumsperre geändert.' });
            break;
        }
        if (!row.name?.trim() || !TYPES.has(row.type)) {
            result.failed.push({ name: row.name, error: 'Ungültiger Name oder nicht unterstützter Itemtyp.' });
            continue;
        }
        const key = JSON.stringify([row.name, row.type]);
        if (existing.has(key) && !allowDuplicates) {
            result.skipped.push(row.name);
            continue;
        }
        try {
            const doc = await create({ name: row.name, type: row.type, system: row.system, flags: row.flags });
            if (!doc?.id) throw new Error('Erstellung nicht bestätigt.');
            existing.add(key);
            result.created.push({ name: row.name, id: doc.id });
        } catch (error) {
            result.failed.push({ name: row.name, error: error.message || String(error) });
        }
    }
    return result;
}
