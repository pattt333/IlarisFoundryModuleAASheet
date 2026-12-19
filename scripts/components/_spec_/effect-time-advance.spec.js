import assert from 'node:assert/strict';
import test from 'node:test';
import { createEffectTimeAdvance, getSceneEffectActors } from '../effect-time-advance.js';

const gm = { id: 'gm', active: true, isGM: true };
const owner = { id: 'owner', active: true };
const stranger = { id: 'stranger', active: true };
const timing = (remaining, expiresOn = 'turnEnd', durationType = 'ownerTurns') => ({
    durationType,
    remaining,
    expiresOn,
});

function fixture() {
    const calls = [];
    const combats = [];
    const actor = {
        uuid: 'Actor.fixture',
        name: 'Test',
        documentName: 'Actor',
        effects: new Map(),
        items: new Map(),
        testUserPermission: user => [gm.id, owner.id].includes(user.id),
    };
    const attach = parent =>
        Object.assign(parent, {
            canUserModify: () => true,
            async updateEmbeddedDocuments(_type, updates) {
                return updates.map(({ _id, ...changes }) => {
                    calls.push(`update:${_id}`);
                    const effect = this.effects.get(_id);
                    if ('system.ilarisCondition.sources' in changes) {
                        effect.system.ilarisCondition.sources = changes['system.ilarisCondition.sources'];
                    } else {
                        effect.system.ilarisTiming.remaining = changes['system.ilarisTiming.remaining'];
                    }
                    return effect;
                });
            },
            async deleteEmbeddedDocuments(_type, ids) {
                return ids.map(id => {
                    calls.push(`delete:${id}`);
                    const effect = this.effects.get(id);
                    this.effects.delete(id);
                    return effect;
                });
            },
        });
    attach(actor);
    const item = attach({ id: 'item', parent: actor, uuid: 'Actor.fixture.Item.item', effects: new Map() });
    actor.items.set(item.id, item);
    Object.defineProperty(actor, 'appliedEffects', {
        get: () => [...actor.effects.values(), ...item.effects.values()],
    });
    const add = (id, effectTiming, options = {}, parent = actor) => {
        const effect = {
            id,
            uuid: `${parent.uuid}.ActiveEffect.${id}`,
            name: id,
            parent,
            canUserModify: () => true,
            ...options,
            system: { ilarisTiming: effectTiming, ...options.system },
        };
        parent.effects.set(id, effect);
        return effect;
    };
    const adapters = {
        canWrite: () => true,
        getCombats: () => combats,
        getConditionSources: effect => effect.system.ilarisCondition.sources,
        applyDotDamage: async (_actor, _change, effect) => calls.push(`dot:${effect.id}`),
        applyConditionSourceCompletion: async () => calls.push('wound'),
        announceConditionSourceCompletion: async () => calls.push('announce'),
    };
    return { calls, combats, actor, item, add, adapters, run: createEffectTimeAdvance(adapters) };
}

test('advances phases in order and includes the final end-phase DOT; deduplicates Item effects', async () => {
    const { actor, item, add, calls, run } = fixture();
    add('end', timing(1), { hasDotChanges: true, dotChanges: [{}] }, item);
    add('start', timing(2, 'turnStart'), {
        hasDotChanges: true,
        dotChanges: [{}],
        duration: { value: Infinity, units: 'seconds' },
    });
    const result = await run(actor, owner, gm);
    assert.deepEqual(calls, ['update:start', 'dot:end', 'delete:end']);
    assert.equal(result.effectsChanged, 2);
});

test('expires only the timed condition source and runs Nachbrennen once in its saved phase', async () => {
    const { actor, add, calls, run } = fixture();
    const manual = { id: 'manual', type: 'manual' };
    const condition = add('condition', timing(0, 'turnEnd', 'infinite'), {
        system: {
            ilarisCondition: {
                statusId: 'Nachbrennen',
                sources: [manual, { id: 'timed', type: 'nachbrennen', timing: timing(1, 'turnStart') }],
            },
        },
    });
    add('end', timing(2));
    const result = await run(actor, gm, gm);
    assert.deepEqual(condition.system.ilarisCondition.sources, [manual]);
    assert.deepEqual(calls, ['update:condition', 'wound', 'announce', 'update:end']);
    assert.equal(result.effectsChanged, 2);
});

test('ignores Foundry durations when deciding which Ilaris effects to advance', async () => {
    const { actor, add, calls, run } = fixture();
    const duration = { value: 12, units: 'seconds' };
    const timed = add('ilaris', timing(2), { duration });
    add('foundry-only', undefined, { duration });
    const result = await run(actor, gm, gm);
    assert.deepEqual(calls, ['update:ilaris']);
    assert.equal(timed.system.ilarisTiming.remaining, 1);
    assert.deepEqual(timed.duration, { value: 12, units: 'seconds' });
    assert.equal(result.effectsChanged, 1);
    assert.deepEqual(result.skipped, []);
});

test('leaves disabled, suppressed, indefinite, charge, and special effects untouched', async () => {
    const { actor, add, calls, run } = fixture();
    add('disabled', timing(1), { disabled: true });
    add('suppressed', timing(1), { isSuppressed: true });
    add('infinite', timing(0, 'turnEnd', 'infinite'), { hasDotChanges: true, dotChanges: [{}] });
    add('charge', timing(5, 'turnEnd', 'charges'));
    add('sphere', timing(1), { flags: { ilaris: { sourceType: 'spellSphereMarker' } } });
    add('concentration', timing(1), { flags: { ilaris: { concentration: {} } } });
    add('exertion', timing(1), { system: { ilarisPhysicalExertion: { interval: 1 } } });
    add('unknown source', undefined, {
        system: {
            ilarisCondition: {
                statusId: 'X',
                sources: [
                    { id: 'a', type: 'preEffect', timing: timing(1) },
                    { id: 'b', type: 'unknown' },
                ],
            },
        },
    });
    const result = await run(actor, gm, gm);
    assert.deepEqual(calls, []);
    assert.equal(result.skipped.length, 8);
});

test('deduplicates linked actors without losing synthetic actors', () => {
    const actor = { uuid: 'Actor.a' };
    const a = { id: 'a', uuid: 'Scene.s.Token.a.Actor.a' };
    const b = { id: 'a', uuid: 'Scene.s.Token.b.Actor.a' };
    assert.deepEqual(getSceneEffectActors([{ actor }, {}, { actor }, { actor: a }, { actor: b }]), [actor, a, b]);
});

test('rejects unauthorized users and started combat participants', async () => {
    const { actor, add, calls, combats, run } = fixture();
    add('end', timing(1));
    assert.match((await run(actor, stranger, gm)).blocked, /Berechtigung/);
    combats.push({ started: true, combatants: [{ actor }] });
    assert.match((await run(actor, owner, gm)).blocked, /Kampf/);
    assert.deepEqual(calls, []);
});

test('a condition with a source tied to a special effect is left entirely alone', async () => {
    const { actor, add, calls, run } = fixture();
    add('special', timing(5), {
        flags: { ilaris: { applicationId: 'linked', concentration: { casterUuid: 'Actor.caster' } } },
    });
    add('condition', undefined, {
        system: {
            ilarisCondition: {
                statusId: 'Nachbrennen',
                sources: [
                    { id: 'plain', type: 'nachbrennen', timing: timing(1, 'turnStart') },
                    { id: 'linked', type: 'preEffect', applicationId: 'linked', timing: timing(2) },
                ],
            },
        },
    });
    const result = await run(actor, owner, gm);
    assert.deepEqual(calls, []);
    assert.equal(result.skipped.length, 2);
});

test('checks combat again before writing and keeps the first phase if combat starts mid-round', async () => {
    const { actor, add, calls, combats, adapters } = fixture();
    add('start', timing(1, 'turnStart'));
    add('end', timing(1), { hasDotChanges: true, dotChanges: [{}] });
    const remove = actor.deleteEmbeddedDocuments;
    actor.deleteEmbeddedDocuments = async function (...args) {
        const written = await remove.apply(this, args);
        combats.push({ started: true, combatants: [{ actor }] });
        return written;
    };
    const result = await createEffectTimeAdvance(adapters)(actor, owner, gm);
    assert.deepEqual(calls, ['delete:start']);
    assert.equal(result.effectsChanged, 1);
    assert.match(result.error, /Kampf/);
});

test('rejects an overlapping request and reports partial failure after DOT without retry', async () => {
    const { actor, add, calls, adapters } = fixture();
    add('end', timing(1), { hasDotChanges: true, dotChanges: [{}] });
    let release;
    const wait = new Promise(resolve => {
        release = resolve;
    });
    const applyDot = adapters.applyDotDamage;
    adapters.applyDotDamage = async (...args) => {
        await applyDot(...args);
        await wait;
    };
    actor.deleteEmbeddedDocuments = async () => [];
    const run = createEffectTimeAdvance(adapters);
    const pending = run(actor, owner, gm);
    assert.match((await run(actor, gm, gm)).blocked, /bereits/);
    release();
    const result = await pending;
    assert.match(result.error, /end/);
    assert.equal(result.consequences, 1);
    assert.equal(result.effectsChanged, 0);
    assert.deepEqual(calls, ['dot:end']);
});
