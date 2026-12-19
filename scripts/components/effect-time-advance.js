const PHASES = ['turnStart', 'turnEnd'];
const EFFECT_SOURCES = ['ordinary', 'manual', 'maneuver', 'uebernatuerlich'];
const CONDITION_SOURCES = ['manual', 'preEffect', 'nachbrennen'];
const REMAINING = 'system.ilarisTiming.remaining';
const SOURCES = 'system.ilarisCondition.sources';

export function getSceneEffectActors(tokens) {
    const actors = new Map();
    for (const { actor } of tokens) {
        if (actor?.uuid) actors.set(actor.uuid, actor);
    }
    return [...actors.values()];
}

export function mayAdvanceEffectTime(actor, user) {
    return Boolean(
        actor?.documentName === 'Actor' &&
        actor.uuid &&
        !actor.inCompendium &&
        user?.active &&
        actor.testUserPermission(user, 'OWNER') &&
        actor.canUserModify(user, 'update')
    );
}

function isInStartedCombat(actor, combats) {
    for (const combat of combats) {
        if (!combat.started) continue;
        for (const combatant of combat.combatants) {
            if (combatant.actor?.uuid === actor.uuid) return true;
        }
    }
    return false;
}

function hasSpecialLifecycle(effect) {
    const flags = effect.flags?.ilaris ?? {};
    const system = effect.system ?? {};
    return Boolean(
        effect.parent?.type === 'vorteil' ||
        (flags.sourceType && !EFFECT_SOURCES.includes(flags.sourceType)) ||
        (system.ilarisSource && !EFFECT_SOURCES.includes(system.ilarisSource)) ||
        flags.summonedTokenId ||
        flags.summonedItemId ||
        flags.boundResource ||
        flags.concentration ||
        flags.passiveZone ||
        flags.zoneRegionId ||
        flags.zoneApplicationId ||
        [system.ilarisPhysicalExertion, system.ilarisEnding, system.ilarisArmedCombat].some(
            field => field && Object.keys(field).length
        )
    );
}

function effectKey(effect) {
    return effect.uuid || `${effect.parent?.uuid}:${effect.id}`;
}

function isOwnedEffect(actor, effect) {
    const parent = effect.parent;
    return (
        (parent === actor || (parent?.parent === actor && actor.items.get(parent.id) === parent)) &&
        parent.effects.get(effect.id) === effect
    );
}

function getEffects(actor) {
    return [
        ...new Map(
            [
                ...actor.appliedEffects,
                ...[...actor.items.values()].flatMap(item => [...item.effects.values()]),
                ...actor.effects.values(),
            ].map(effect => [effectKey(effect), effect])
        ).values(),
    ];
}

function positiveOwnerTurns(timing) {
    return timing?.durationType === 'ownerTurns' && Number.isFinite(timing.remaining) && timing.remaining > 0;
}

function planPhase(actor, phase, adapters, skipped) {
    const entries = [];
    const effects = getEffects(actor);
    const applied = new Set(actor.appliedEffects.map(effectKey));
    const restrictedApplications = new Set(
        effects
            .filter(hasSpecialLifecycle)
            .map(effect => effect.flags?.ilaris?.applicationId)
            .filter(Boolean)
    );

    for (const effect of effects) {
        const key = effectKey(effect);
        const reject = reason => skipped.set(key, `${effect.name}: ${reason}`);
        const timing = effect.system?.ilarisTiming;
        const condition = effect.system?.ilarisCondition;
        const sources = condition?.statusId ? adapters.getConditionSources(effect) : null;
        const isTimed = sources
            ? sources.some(source => positiveOwnerTurns(source?.timing))
            : positiveOwnerTurns(timing);
        if (!isTimed) {
            if (phase === 'turnEnd' && !sources) {
                if (effect.hasDotChanges && timing?.durationType === 'infinite') reject('unbegrenzter Schaden');
                else if (timing?.durationType === 'charges') reject('Ladungseffekt');
            }
            continue;
        }

        if (effect.disabled || effect.isSuppressed) reject('inaktiv');
        else if (hasSpecialLifecycle(effect)) reject('besonderer Ilaris-Ablauf');
        else if (!isOwnedEffect(actor, effect) || (sources && effect.parent !== actor))
            reject('kein passendes Effektdokument');
        else if (sources) {
            const ids = new Set(sources.map(source => source?.id));
            const unsupported = sources.some(
                source =>
                    !source?.id ||
                    !CONDITION_SOURCES.includes(source.type) ||
                    source.concentration ||
                    source.passiveZone ||
                    restrictedApplications.has(source.applicationId) ||
                    (source.type === 'nachbrennen' && condition.statusId !== 'Nachbrennen') ||
                    (source.timing?.durationType === 'ownerTurns' &&
                        (!positiveOwnerTurns(source.timing) || !PHASES.includes(source.timing.expiresOn)))
            );
            if (unsupported || ids.size !== sources.length) {
                reject('Zustandsquelle mit besonderem oder unbekanntem Ablauf');
                continue;
            }
            const current = sources.filter(
                source => positiveOwnerTurns(source.timing) && source.timing.expiresOn === phase
            );
            if (!current.length) continue;
            const changes = new Map(current.map(source => [source.id, source.timing.remaining - 1]));
            const next = sources.flatMap(source => {
                const remaining = changes.get(source.id);
                if (remaining === undefined) return [source];
                return remaining > 0 ? [{ ...source, timing: { ...source.timing, remaining } }] : [];
            });
            entries.push({
                effect,
                path: SOURCES,
                before: JSON.stringify(sources),
                next: next.length ? next : null,
                completions: current.filter(source => source.type === 'nachbrennen' && changes.get(source.id) <= 0),
            });
        } else if (!PHASES.includes(timing.expiresOn)) reject('unbekannte Zugphase');
        else if (effect.parent === actor && !applied.has(key)) reject('nicht angewendet');
        else if (timing.expiresOn === phase) {
            entries.push({
                effect,
                path: REMAINING,
                before: JSON.stringify(timing),
                next: timing.remaining > 1 ? timing.remaining - 1 : null,
                dotChanges: phase === 'turnEnd' && effect.hasDotChanges ? effect.dotChanges : [],
            });
        }
    }
    return entries;
}

function groupByParent(entries) {
    const groups = new Map();
    for (const entry of entries) {
        const parent = entry.effect.parent;
        if (!groups.has(parent)) groups.set(parent, []);
        groups.get(parent).push(entry);
    }
    return groups;
}

export function emptyEffectTimeResult(actor, blocked) {
    return { actorName: actor?.name, effectsChanged: 0, consequences: 0, skipped: [], blocked };
}

export function createEffectTimeAdvance(adapters) {
    const running = new Set();
    return async function advance(actor, requester, writer) {
        const result = emptyEffectTimeResult(actor);
        const blocked = () => {
            if (!mayAdvanceEffectTime(actor, requester) || !mayAdvanceEffectTime(actor, writer)) {
                return 'Keine Berechtigung, die Effektrunde für diesen Actor vorzurücken.';
            }
            if (!adapters.canWrite(actor, writer)) return 'Der zuständige Schreibclient ist nicht mehr verfügbar.';
            if (isInStartedCombat(actor, adapters.getCombats())) return 'Actor nimmt an einem laufenden Kampf teil.';
        };
        result.blocked = blocked() ?? (running.has(actor?.uuid) ? 'Ein Vorrücken läuft bereits.' : undefined);
        if (result.blocked) return result;

        const guard = () => {
            const reason = blocked();
            if (reason) throw new Error(reason);
        };
        const checkEntry = entry => {
            const { effect } = entry;
            const action = entry.next === null ? 'delete' : 'update';
            const actual = entry.path === SOURCES ? adapters.getConditionSources(effect) : effect.system?.ilarisTiming;
            if (
                !isOwnedEffect(actor, effect) ||
                !effect.parent.canUserModify(writer, 'update') ||
                !effect.canUserModify(writer, action) ||
                !effect.parent.canUserModify(requester, 'update') ||
                !effect.canUserModify(requester, action) ||
                effect.disabled ||
                effect.isSuppressed ||
                hasSpecialLifecycle(effect) ||
                JSON.stringify(actual) !== entry.before
            ) {
                throw new Error(`Effekt „${effect.name}“ wurde verändert oder ist nicht bearbeitbar.`);
            }
        };

        running.add(actor.uuid);
        const skipped = new Map();
        const changed = new Set();
        try {
            for (const phase of PHASES) {
                guard();
                const entries = planPhase(actor, phase, adapters, skipped);
                for (const entry of entries) {
                    for (const change of entry.dotChanges ?? []) {
                        guard();
                        checkEntry(entry);
                        try {
                            await adapters.applyDotDamage(actor, change, entry.effect);
                        } catch (error) {
                            // Ilaris can save damage before reporting it in chat.
                            throw new Error(`Schadensfolge „${entry.effect.name}“ nicht bestätigt: ${error.message}`);
                        }
                        result.consequences += 1;
                    }
                }
                for (const deleting of [false, true]) {
                    for (const [parent, batch] of groupByParent(
                        entries.filter(entry => (entry.next === null) === deleting)
                    )) {
                        guard();
                        batch.forEach(checkEntry);
                        const written = deleting
                            ? await parent.deleteEmbeddedDocuments(
                                  'ActiveEffect',
                                  batch.map(entry => entry.effect.id)
                              )
                            : await parent.updateEmbeddedDocuments(
                                  'ActiveEffect',
                                  batch.map(entry => ({ _id: entry.effect.id, [entry.path]: entry.next }))
                              );
                        const ids = new Set((written ?? []).map(effect => effect.id));
                        for (const entry of batch) {
                            if (ids.has(entry.effect.id)) changed.add(effectKey(entry.effect));
                        }
                        for (const entry of batch.filter(entry => ids.has(entry.effect.id))) {
                            for (const source of entry.completions ?? []) {
                                guard();
                                await adapters.applyConditionSourceCompletion(actor, source);
                                result.consequences += 1;
                                await adapters.announceConditionSourceCompletion(actor, source);
                            }
                        }
                        const missing = batch.filter(entry => !ids.has(entry.effect.id));
                        if (missing.length) {
                            throw new Error(
                                `Nicht gespeichert: ${missing.map(entry => entry.effect.name).join(', ')}.`
                            );
                        }
                    }
                }
            }
        } catch (error) {
            result.error = `${error.message || String(error)} Bitte Zustand vor erneutem Vorrücken prüfen.`;
        } finally {
            result.effectsChanged = changed.size;
            result.skipped = [...skipped.values()];
            running.delete(actor.uuid);
        }
        return result;
    };
}
