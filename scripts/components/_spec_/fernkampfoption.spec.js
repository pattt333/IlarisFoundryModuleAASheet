import test from 'node:test';
import assert from 'node:assert/strict';
import { findRangedWeapon, shouldHandleWeapon, createRangedOption } from '../fernkampfoption.js';

const pack = entries => ({
    documentName: 'Item',
    visible: true,
    getIndex: async () => entries,
    getDocument: async id => ({ id, toObject: () => ({ name: id }) }),
});

test('searches configured packs in order, by exact name and type', async () => {
    const packs = new Map([
        [
            'world.weapons',
            pack([
                { _id: 'wrong', name: 'Faustrohr', type: 'nahkampfwaffe' },
                { _id: 'first', name: 'Faustrohr', type: 'fernkampfwaffe' },
            ]),
        ],
        ['Ilaris.waffen', pack([{ _id: 'second', name: 'Faustrohr', type: 'fernkampfwaffe' }])],
    ]);
    const result = await findRangedWeapon(
        'Faustrohr',
        JSON.stringify(['missing', 'world.weapons', 'Ilaris.waffen']),
        packs
    );
    assert.equal(result.document.id, 'first');
    assert.deepEqual(result.unavailable, ['missing']);
    assert.deepEqual(result.matches, ['world.weapons', 'Ilaris.waffen']);
    assert.equal((await findRangedWeapon('faustrohr', '["world.weapons"]', packs)).document, null);
    await assert.rejects(() => findRangedWeapon('x', 'bad', packs));
});

test('only creator handles eligible event, including GM; builder stays excluded', () => {
    const actor = { documentName: 'Actor', type: 'held', testUserPermission: () => true };
    const item = { type: 'nahkampfwaffe', parent: actor };
    assert.equal(shouldHandleWeapon(item, {}, 'gm', { id: 'gm', isGM: true }), true);
    assert.equal(shouldHandleWeapon(item, {}, 'player', { id: 'gm' }), false);
    assert.equal(shouldHandleWeapon(item, { weaponBuilderCreated: true }, 'gm', { id: 'gm' }), false);
});

function fixture() {
    const actor = { type: 'held', uuid: 'Actor.a', items: new Map(), testUserPermission: () => true };
    const flags = {};
    const melee = {
        id: 'm',
        parent: actor,
        type: 'nahkampfwaffe',
        system: { eigenschaften: [{ key: 'Fernkampfoption', parameters: ['Faustrohr'] }] },
        getFlag: (_scope, key) => flags[key],
        setFlag: async (_scope, key, value) => {
            flags[key] = value;
        },
        unsetFlag: async (_scope, key) => {
            delete flags[key];
        },
    };
    actor.items.set(melee.id, melee);
    actor.createEmbeddedDocuments = async () => {
        const rangedFlags = {};
        const ranged = {
            id: 'r',
            name: 'Faustrohr',
            type: 'fernkampfwaffe',
            getFlag: (_scope, key) => rangedFlags[key],
            setFlag: async (_scope, key, value) => {
                rangedFlags[key] = value;
            },
        };
        actor.items.set(ranged.id, ranged);
        return [ranged];
    };
    actor.deleteEmbeddedDocuments = async (_type, ids) => ids.forEach(id => actor.items.delete(id));
    return { actor, melee, flags };
}

test('links both items and rejects an overlapping operation', async () => {
    const { actor, melee, flags } = fixture();
    let release;
    const wait = new Promise(resolve => {
        release = resolve;
    });
    const search = async () => {
        await wait;
        return { document: { toObject: () => ({}) }, matches: [], unavailable: [] };
    };
    const one = createRangedOption(melee, actor, search);
    const two = await createRangedOption(melee, actor, search);
    assert.equal(two.status, 'pending');
    release();
    assert.equal((await one).status, 'created');
    assert.equal(flags.linkedRangedId, 'r');
    assert.equal(actor.items.get('r').getFlag('', 'linkedMeleeId'), 'm');
});

test('does not create after removal and cleans up a failed partial link', async () => {
    const { actor, melee } = fixture();
    const search = async () => {
        actor.items.delete('m');
        return { document: { toObject: () => ({}) } };
    };
    assert.equal((await createRangedOption(melee, actor, search)).status, 'stale');
    actor.items.set('m', melee);
    melee.setFlag = async () => {
        throw Error('failed');
    };
    await assert.rejects(() => createRangedOption(melee, actor, async () => ({ document: { toObject: () => ({}) } })));
    assert.equal(actor.items.has('r'), false);
});
