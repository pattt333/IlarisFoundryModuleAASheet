const MODULE_ID = 'ilaris-alternative-actor-sheet';
const LIBRARY_PREFIX = `Compendium.${MODULE_ID}.effect-library.`;

export function isAdvantageEffect(effect) {
    return effect.parent?.type === 'vorteil' || effect.flags?.ilaris?.sourceType === 'vorteil';
}

function changeSignature({ key, type, mode, value, phase, priority }) {
    return JSON.stringify([key, type ?? mode, value, phase, priority]);
}

export function getStackDefinition(effect) {
    const system = effect.system;
    const source = effect.flags?.ilaris?.sourceType;
    if (
        effect.parent?.documentName === 'Item' ||
        isAdvantageEffect(effect) ||
        (source && source !== 'manual') ||
        (system?.ilarisSource && !['ordinary', 'manual'].includes(system.ilarisSource)) ||
        Object.keys(effect.flags?.ilaris ?? {}).some(key => !['sourceType', 'dotDamageTypes'].includes(key)) ||
        system?.ilarisModifiers?.length ||
        [system?.ilarisArmedCombat, system?.ilarisEnding, system?.ilarisPhysicalExertion].some(
            field => field && Object.keys(field).length > 0
        ) ||
        system?.ilarisCondition?.statusId ||
        system?.ilarisCondition?.sources?.length ||
        effect.statuses?.size ||
        effect.statuses?.length
    )
        return null;

    const changes = system?.changes ?? effect.changes ?? [];
    const first = changes[0];
    if (!first?.key || !(first.type || Number.isInteger(first.mode)) || changes.length > 5) return null;
    const signature = changeSignature(first);
    if (!changes.every(change => changeSignature(change) === signature)) return null;

    const marker = effect.flags?.[MODULE_ID]?.stackDefinition;
    const provenance = [effect.compendiumSource, effect._stats?.compendiumSource, effect.origin, effect.uuid].find(
        uuid => typeof uuid === 'string' && uuid.startsWith(LIBRARY_PREFIX)
    );
    const legacy = effect.flags?.nenneke?.stack === true && effect.name?.includes('Stack') && provenance;
    const key = typeof marker === 'string' && marker ? marker : legacy ? effect.name : null;
    return key ? { key, signature } : null;
}

export function prepareEffectCards(rows, documents, actor, editable) {
    const groups = new Map();
    for (const effect of documents) {
        const group = groups.get(effect.id) ?? [];
        group.push(effect);
        groups.set(effect.id, group);
    }

    return rows.flatMap(row => {
        const matches = groups.get(row._id);
        const effect = matches?.find(entry => entry.system === row.system) ?? matches?.[0];
        if (!effect) return [];
        const isAdvantage = isAdvantageEffect(effect);
        const actorOwned = effect.parent === actor;
        const canManage = Boolean(editable && actor.isOwner && matches.length === 1);
        const stackCount =
            actorOwned && getStackDefinition(effect) ? (effect.system?.changes ?? effect.changes).length : 0;
        return [
            {
                ...row,
                img: effect.img,
                description: effect.description,
                sourceLabel: isAdvantage ? 'Vorteil' : row.sourceLabel,
                isAdvantage,
                canEdit: canManage && !isAdvantage && effect.isOwner !== false,
                canDelete: canManage && actorOwned && !isAdvantage && effect.isOwner !== false,
                canEscape: canManage && actorOwned && effect.system?.ilarisEnding?.type === 'opposedEscape',
                stackCount,
                canStack: canManage && stackCount > 0,
                atStackLimit: stackCount >= 5,
            },
        ];
    });
}

export function findCompatibleStack(actor, definition) {
    return actor.effects.find(effect => {
        if (effect.parent !== actor) return false;
        const candidate = getStackDefinition(effect);
        return candidate?.key === definition.key && candidate.signature === definition.signature;
    });
}

export async function changeEffectStack(actor, effect, delta, editable) {
    if (
        !editable ||
        !actor.isOwner ||
        !effect ||
        effect.isOwner === false ||
        effect.parent !== actor ||
        !getStackDefinition(effect) ||
        ![1, -1].includes(delta)
    )
        return false;

    const changes = effect.system?.changes ?? effect.changes;
    const count = changes.length;
    if (delta === -1) {
        if (count === 1) await effect.delete();
        else await effect.update({ 'system.changes': changes.slice(0, -1) });
        return count - 1;
    }

    const duration = effect.system?.ilarisTiming?.originalValue || 3;
    const updates = {
        'system.ilarisTiming.durationType': 'ownerTurns',
        'system.ilarisTiming.remaining': duration,
        'system.ilarisTiming.originalValue': duration,
    };
    if (count < 5) {
        updates['system.changes'] = [...changes, { ...changes[0] }];
    }
    await effect.update(updates);
    return Math.min(count + 1, 5);
}

export function getEffectActionTarget(actor, id, editable, action) {
    if (!editable || !actor.isOwner) return null;
    const matches = actor.appliedEffects.filter(effect => effect.id === id);
    if (matches.length !== 1) return null;
    const [effect] = matches;
    if (action === 'escape') {
        return effect.parent === actor && effect.system?.ilarisEnding?.type === 'opposedEscape' ? effect : null;
    }
    if (isAdvantageEffect(effect) || effect.isOwner === false) return null;
    if (action === 'delete' && effect.parent !== actor) return null;
    return effect;
}
