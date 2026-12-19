import assert from 'node:assert/strict';
import test from 'node:test';
import * as effects from '../effect-card-data.js';

const actor = { isOwner: true };
const data = {
    parent: actor,
    name: 'Blutung Stack',
    changes: [{ key: 'system.gesundheit.wunden', type: 'dot', value: '2' }],
    flags: { 'ilaris-alternative-actor-sheet': { stackDefinition: 'test' } },
};

test('drop matching skips same-name effects without the same definition and change', () => {
    const compatible = { ...data };
    const foreign = { ...data, flags: {} };
    const differentValue = { ...data, changes: [{ ...data.changes[0], value: '3' }] };
    actor.effects = [foreign, differentValue, compatible];
    assert.equal(effects.findCompatibleStack(actor, effects.getStackDefinition(data)), compatible);
});

test('direct edit and delete reject advantages and ambiguous document IDs', () => {
    const advantage = { id: 'a', parent: { type: 'vorteil', documentName: 'Item' } };
    const actorEffect = { id: 'b', parent: actor };
    actor.appliedEffects = [advantage, actorEffect];
    assert.equal(effects.getEffectActionTarget(actor, 'a', true, 'edit'), null);
    assert.equal(effects.getEffectActionTarget(actor, 'a', true, 'delete'), null);
    assert.equal(effects.getEffectActionTarget(actor, 'b', true, 'delete'), actorEffect);
    actor.appliedEffects.push({ ...advantage, id: 'b' });
    assert.equal(effects.getEffectActionTarget(actor, 'b', true, 'delete'), null);
});

test('stale or forbidden stack mutations leave the document untouched', async () => {
    for (const props of [{}, { system: { ilarisEnding: { type: 'opposedEscape' } } }]) {
        const mutations = [];
        const effect = {
            ...data,
            ...props,
            update: value => mutations.push(value),
            delete: () => mutations.push('delete'),
        };
        assert.equal(await effects.changeEffectStack(actor, effect, -1, false), false);
        if (props.system) assert.equal(await effects.changeEffectStack(actor, effect, 1, true), false);
        assert.deepEqual(mutations, []);
    }
});

test('compatible stacks refresh at the cap and delete at the last stack', async () => {
    const changes = Array.from({ length: 5 }, () => ({ ...data.changes[0] }));
    const writes = [];
    assert.equal(
        await effects.changeEffectStack(actor, { ...data, changes, update: value => writes.push(value) }, 1, true),
        5
    );
    assert.equal(writes[0]['system.ilarisTiming.remaining'], 3);
    assert.equal(writes[0]['system.changes'], undefined);
    assert.equal(await effects.changeEffectStack(actor, { ...data, delete: () => writes.push('delete') }, -1, true), 0);
    assert.equal(writes[1], 'delete');
});

test('writes classic changes through the V14 system.changes path', async () => {
    const writes = [];
    const effect = {
        ...data,
        changes: undefined,
        system: { changes: data.changes },
        update: value => writes.push(value),
    };
    assert.equal(await effects.changeEffectStack(actor, effect, 1, true), 2);
    assert.deepEqual(writes[0]['system.changes'], [data.changes[0], data.changes[0]]);
});
