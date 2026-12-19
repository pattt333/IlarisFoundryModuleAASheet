import test from 'node:test';
import assert from 'node:assert/strict';
import { planWeaponUpdates, applyWeaponUpdates } from '../weapon-price-sync.js';

function pack(id, docs, locked = false) {
    return {
        collection: id,
        title: id,
        documentName: 'Item',
        visible: true,
        locked,
        metadata: { packageType: 'world' },
        getIndex: async () => docs.map(d => ({ _id: d.id, name: d.name, type: d.type })),
        getDocument: async id => docs.find(d => d.id === id),
    };
}
function weapon(id, name, price = 3, k = 10) {
    return {
        id,
        name,
        type: 'nahkampfwaffe',
        system: { preis: price },
        getFlag: () => ({ kValue: k }),
        update: async function (values) {
            this.updated = values;
            return this;
        },
    };
}
test('previews and updates only price and K while preserving missing values', async () => {
    const doc = weapon('a', 'Schwert');
    const packs = new Map([['world.waffen', pack('world.waffen', [doc])]]);
    const rows = [{ id: 'r', name: 'Schwert', weaponType: 'nahkampfwaffe', price: 5, kValue: null }];
    const plan = await planWeaponUpdates(rows, '["world.waffen"]', packs);
    assert.equal(plan.rows[0].status, 'ready');
    assert.equal(plan.rows[0].oldPrice, 3);
    assert.equal(plan.rows[0].oldK, 10);
    const result = await applyWeaponUpdates(plan.rows, { isGM: true }, packs, '["world.waffen"]');
    assert.equal(result.updated.length, 1);
    assert.deepEqual(doc.updated, { 'system.preis': 5 });
});
test('blocks ambiguous, unavailable, stale, locked and non-GM writes', async () => {
    const a = weapon('a', 'Schwert'),
        b = weapon('b', 'Schwert');
    const packs = new Map([
        ['world.a', pack('world.a', [a])],
        ['world.b', pack('world.b', [b])],
    ]);
    const rows = [{ id: 'r', name: 'Schwert', weaponType: 'nahkampfwaffe', price: 5, kValue: 12 }];
    assert.equal((await planWeaponUpdates(rows, '["world.a","world.b"]', packs)).rows[0].status, 'ambiguous');
    assert.equal((await planWeaponUpdates(rows, '["world.a","missing"]', packs)).rows[0].status, 'unavailable');
    const plan = await planWeaponUpdates(rows, '["world.a"]', packs);
    a.system.preis = 9;
    assert.equal((await applyWeaponUpdates(plan.rows, { isGM: true }, packs, '["world.a"]')).failed.length, 1);
    await assert.rejects(() => applyWeaponUpdates(plan.rows, { isGM: false }, packs, '["world.a"]'));
    packs.get('world.a').locked = true;
    assert.equal((await planWeaponUpdates(rows, '["world.a"]', packs)).rows[0].status, 'locked');
});
