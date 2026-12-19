const MODULE = 'ilaris-alternative-actor-sheet';

export async function planWeaponUpdates(rows, configured, packs) {
    let ids;
    try {
        ids = JSON.parse(configured);
    } catch {
        throw new Error('Ungültige Ilaris-Waffenkompendien.');
    }
    if (!Array.isArray(ids) || !ids.length || ids.some(id => typeof id !== 'string'))
        throw new Error('Keine gültigen Ilaris-Waffenkompendien konfiguriert.');
    const sources = [],
        unavailable = [];
    for (const id of new Set(ids)) {
        const pack = packs.get(id);
        if (!pack || pack.visible === false || pack.documentName !== 'Item') {
            unavailable.push(id);
            continue;
        }
        try {
            const index = await pack.getIndex({ fields: ['name', 'type'] });
            sources.push({ id, pack, index: Array.from(index) });
        } catch {
            unavailable.push(id);
        }
    }
    const counts = new Map();
    for (const row of rows) {
        const key = JSON.stringify([row.name, row.weaponType]);
        counts.set(key, (counts.get(key) || 0) + 1);
    }
    const output = [];
    for (const row of rows) {
        const matches = sources.flatMap(source =>
            source.index
                .filter(entry => entry.name === row.name && entry.type === row.weaponType)
                .map(entry => ({ ...source, entry }))
        );
        let status = unavailable.length
            ? 'unavailable'
            : counts.get(JSON.stringify([row.name, row.weaponType])) > 1
              ? 'ambiguous'
              : !matches.length
                ? 'missing'
                : matches.length > 1
                  ? 'ambiguous'
                  : 'ready';
        let oldPrice = null,
            oldK = null,
            packId = '',
            documentId = '';
        if (status === 'ready') {
            const match = matches[0];
            packId = match.id;
            documentId = match.entry._id;
            if (
                match.pack.locked ||
                !(match.pack.metadata.packageType === 'world' || match.pack.metadata.package === 'world')
            )
                status = 'locked';
            else {
                try {
                    const doc = await match.pack.getDocument(documentId);
                    if (!doc || doc.name !== row.name || doc.type !== row.weaponType) status = 'missing';
                    else {
                        oldPrice = doc.system.preis;
                        oldK = doc.getFlag(MODULE, 'crafting')?.kValue ?? null;
                    }
                } catch {
                    status = 'unavailable';
                }
            }
        }
        if (status === 'ready' && row.price === null && row.kValue === null) status = 'no-values';
        output.push({ ...row, status, packId, documentId, oldPrice, oldK });
    }
    return { rows: output, unavailable };
}

export async function applyWeaponUpdates(rows, user, packs, configured) {
    if (!user?.isGM) throw new Error('Nur die Spielleitung darf Waffen aktualisieren.');
    const result = { updated: [], failed: [] };
    for (const row of rows) {
        try {
            if (!user.isGM) throw new Error('Berechtigung entzogen.');
            const fresh = await planWeaponUpdates(
                [row],
                typeof configured === 'function' ? configured() : configured,
                packs
            );
            const current = fresh.rows[0];
            if (
                current.status !== 'ready' ||
                current.packId !== row.packId ||
                current.documentId !== row.documentId ||
                current.oldPrice !== row.oldPrice ||
                current.oldK !== row.oldK
            )
                throw new Error('Ziel oder Werte haben sich geändert.');
            const pack = packs.get(row.packId);
            const doc = await pack.getDocument(row.documentId);
            if (pack.locked || !user.isGM) throw new Error('Kompendium gesperrt oder Berechtigung entzogen.');
            const update = {};
            if (row.price !== null && Number.isFinite(row.price)) update['system.preis'] = row.price;
            if (row.kValue !== null && Number.isFinite(row.kValue))
                update[`flags.${MODULE}.crafting.kValue`] = row.kValue;
            if (!Object.keys(update).length) throw new Error('Keine gültigen Werte.');
            const saved = await doc.update(update);
            if (!saved) throw new Error('Änderung nicht bestätigt.');
            result.updated.push(row.name);
        } catch (error) {
            result.failed.push({ name: row.name, error: error.message });
        }
    }
    return result;
}
