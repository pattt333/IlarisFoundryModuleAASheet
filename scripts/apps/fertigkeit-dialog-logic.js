export const DEFAULT_DIFFICULTY = 16;
export const CONTEXT_LABELS = {
    none: 'nichts',
    gatherMaterials: 'Material sammeln',
    craftItem: 'Gegenstand herstellen',
    buyItem: 'Gegenstand einkaufen',
};

export const SKILL_ACTION_KEYS = Object.keys(CONTEXT_LABELS).filter(key => key !== 'none');

export function resolveSkillAction(mapping, availableSituations, selectedIds) {
    const availableIds = new Set(availableSituations.map(situation => situation.id));
    const selected = new Set(selectedIds);
    const actions = SKILL_ACTION_KEYS.filter(key => availableIds.has(mapping[key]) && selected.has(mapping[key]));
    return { key: actions.length === 1 ? actions[0] : 'none', conflict: actions.length > 1 };
}

export function getSelectedSituationIds(element) {
    return Array.from(element.querySelectorAll('[data-skill-situation]:checked'))
        .filter(field => !field.closest('[data-skill-situation-row]')?.hidden)
        .map(field => field.value);
}

export function getDifficulty(context, input) {
    if (!Object.hasOwn(CONTEXT_LABELS, context) || context === 'none') {
        return { active: false, fixed: false, effectiveValue: null };
    }

    const fixed = context === 'gatherMaterials';
    const value = Number.parseInt(input, 10);
    return {
        active: true,
        fixed,
        effectiveValue: fixed || !Number.isFinite(value) ? DEFAULT_DIFFICULTY : value,
    };
}

export function claimPostedRoll(payload, processedIds) {
    const id = payload.chatMessage?.id;
    if (!id || processedIds.has(id)) return false;
    processedIds.add(id);
    return true;
}

export function shouldGatherMaterial(context, result) {
    return context === 'gatherMaterials' && result?.success === true && !result.fumble;
}
