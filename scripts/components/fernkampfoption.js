const MODULE = 'ilaris-alternative-actor-sheet';
const pending = new Set();

export function shouldHandleWeapon(item, options, userId, user) {
    return Boolean(
        user &&
        user.id === userId &&
        !options?.weaponBuilderCreated &&
        !options?.fernkampfOptionAutoAdded &&
        item?.type === 'nahkampfwaffe' &&
        item.parent?.documentName === 'Actor' &&
        item.parent.type === 'held' &&
        item.parent.testUserPermission(user, 'OWNER')
    );
}

export async function findRangedWeapon(name, configured, packs) {
    let ids;
    try {
        ids = JSON.parse(configured);
    } catch {
        throw new Error('Die Ilaris-Waffenkompendien sind ungültig konfiguriert.');
    }
    if (!Array.isArray(ids) || ids.some(id => typeof id !== 'string')) {
        throw new Error('Die Ilaris-Waffenkompendien sind ungültig konfiguriert.');
    }
    if (!ids.length) throw new Error('In Ilaris sind keine Waffenkompendien ausgewählt.');
    const unavailable = [],
        matches = [];
    let first;
    for (const id of new Set(ids)) {
        const pack = packs.get(id);
        if (!pack || pack.documentName !== 'Item' || pack.visible === false) {
            unavailable.push(id);
            continue;
        }
        try {
            const index = await pack.getIndex({ fields: ['name', 'type'] });
            const entries = Array.from(index).filter(entry => entry.name === name && entry.type === 'fernkampfwaffe');
            for (const entry of entries) {
                matches.push(id);
                first ??= { pack, id: entry._id };
            }
        } catch {
            unavailable.push(id);
        }
    }
    const document = first ? await first.pack.getDocument(first.id) : null;
    if (first && !document) throw new Error(`Die Fernkampfwaffe „${name}“ konnte nicht geladen werden.`);
    return { document, matches, unavailable };
}

export async function createRangedOption(melee, actor, search) {
    const key = `${actor.uuid}:${melee.id}`;
    if (pending.has(key)) return { status: 'pending' };
    const linked = () =>
        Array.from(actor.items.values()).find(
            item => item.type === 'fernkampfwaffe' && item.getFlag(MODULE, 'linkedMeleeId') === melee.id
        );
    const exists = () => actor.items.get(melee.id) === melee;
    pending.add(key);
    let ranged;
    try {
        if (!exists()) return { status: 'stale' };
        if (linked()) return { status: 'linked' };
        const name = melee.system.eigenschaften?.find(entry => entry.key === 'Fernkampfoption')?.parameters?.[0];
        if (!name) return { status: 'none' };
        const result = await search(name);
        if (!exists()) return { status: 'stale' };
        if (linked()) return { status: 'linked' };
        if (!result.document) return { status: 'missing', name, ...result };
        const data = result.document.toObject();
        delete data._id;
        // Establish the reverse link during creation so cleanup never deletes an unrelated item.
        data.flags ??= {};
        data.flags[MODULE] = { ...data.flags[MODULE], linkedMeleeId: melee.id };
        delete data.flags[MODULE].linkedRangedId;
        [ranged] = await actor.createEmbeddedDocuments('Item', [data], { fernkampfOptionAutoAdded: true });
        if (!ranged) throw new Error('Die Fernkampfwaffe wurde nicht erstellt.');
        if (!exists()) throw new Error('Die Nahkampfwaffe wurde während der Erstellung entfernt.');
        await ranged.setFlag(MODULE, 'linkedMeleeId', melee.id);
        await melee.setFlag(MODULE, 'linkedRangedId', ranged.id);
        return { status: 'created', name, ...result };
    } catch (error) {
        if (ranged && actor.items.get(ranged.id) === ranged) {
            try {
                // Avoid the existing cascading delete hook during rollback.
                await actor.deleteEmbeddedDocuments('Item', [ranged.id], { linkedWeaponDeletion: true });
                if (exists() && melee.getFlag(MODULE, 'linkedRangedId') === ranged.id)
                    await melee.unsetFlag(MODULE, 'linkedRangedId');
            } catch (cleanupError) {
                throw new Error(`${error.message} Bereinigung fehlgeschlagen: ${cleanupError.message}`);
            }
        }
        throw error;
    } finally {
        pending.delete(key);
    }
}
