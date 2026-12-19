import assert from 'node:assert/strict';
import test from 'node:test';
import * as effects from '../effect-card-data.js';

const actor = { isOwner: true };
const change = { key: 'system.gesundheit.wunden', value: '2', type: 'dot', phase: 'initial' };
const origin = 'Compendium.ilaris-alternative-actor-sheet.effect-library.Item.Gu0p2qIzCYKajtRH';
const legacy = { name: 'Blutung Stack', origin, flags: { nenneke: { stack: true } }, changes: [change] };

test('requires IAAS provenance and compatible classic changes', () => {
    assert.ok(effects.getStackDefinition(legacy));
    assert.equal(effects.getStackDefinition({ ...legacy, origin: 'Actor.other' }), null);
    for (const system of [
        { ilarisArmedCombat: { remainingCharges: 0 } },
        { ilarisCondition: { sources: [{ id: 'source' }] } },
        { ilarisModifiers: [{ target: 'probe' }] },
    ]) {
        assert.equal(effects.getStackDefinition({ ...legacy, system }), null);
    }
    assert.equal(effects.getStackDefinition({ ...legacy, changes: [change, { ...change, type: 'add' }] }), null);
});

test('keeps system labels and order and protects a transferred advantage without a flag', () => {
    const docs = [
        { ...legacy, id: 'stack', parent: actor },
        { id: 'advantage', parent: { type: 'vorteil', documentName: 'Item' } },
        { id: 'charge', parent: actor },
    ];
    const rows = [
        { _id: 'charge', isPermanent: false, armedChargesLabel: 'Ladungen: 0', effectDurationLabel: 'Dauer: 1' },
        { _id: 'stack' },
        { _id: 'advantage', isPermanent: true, sourceLabel: 'Unbekannt' },
    ];
    const cards = effects.prepareEffectCards(rows, docs, actor, true);
    assert.deepEqual(
        cards.map(card => card._id),
        ['charge', 'stack', 'advantage']
    );
    assert.equal(cards[0].armedChargesLabel, 'Ladungen: 0');
    assert.equal(cards[0].effectDurationLabel, 'Dauer: 1');
    assert.equal(cards[0].canStack, false);
    assert.equal(cards[1].stackCount, 1);
    assert.equal(cards[2].sourceLabel, 'Vorteil');
    assert.equal(cards[2].canEdit, false);
    assert.equal(cards[2].canDelete, false);
    assert.equal(rows[2].sourceLabel, 'Unbekannt');
});
