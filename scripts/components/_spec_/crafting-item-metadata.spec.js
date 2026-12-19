import test from 'node:test';
import assert from 'node:assert/strict';
import {
    normalizeCraftingMetadata,
    canEditCraftingMetadata,
    craftingMetadataForItem,
} from '../crafting-item-metadata.js';

test('preserves zero and blank values, price metadata and does not mutate input', () => {
    const source = {
        category: 'Materialien',
        material: 'Metall',
        materialQuality: '0',
        itemQuality: '',
        priceStatus: 'unspecified',
        originalPrice: '30–75 S pro Band',
    };
    const result = normalizeCraftingMetadata(source, 'gegenstand');
    assert.equal(result.materialQuality, 0);
    assert.equal(result.itemQuality, null);
    assert.equal(result.originalPrice, source.originalPrice);
    assert.equal(result.priceStatus, 'unspecified');
    assert.equal(source.materialQuality, '0');
});

test('rejects invalid quality and K values, K only for weapons', () => {
    for (const quality of ['-1', '6', '1.5', 'x']) {
        assert.throws(() => normalizeCraftingMetadata({ materialQuality: quality }, 'gegenstand'));
    }
    assert.throws(() => normalizeCraftingMetadata({ kValue: 'Infinity' }, 'nahkampfwaffe'));
    assert.throws(() => normalizeCraftingMetadata({ kValue: '2' }, 'gegenstand'));
    assert.equal(normalizeCraftingMetadata({ kValue: '10,5' }, 'fernkampfwaffe').kValue, 10.5);
});

test('checks current user permissions and reads existing flags without modifying item', () => {
    const item = {
        type: 'gegenstand',
        getFlag: () => ({ category: 'Werkzeug', itemQuality: 0 }),
        canUserModify: user => user?.id === 'owner',
    };
    assert.equal(canEditCraftingMetadata(item, { id: 'other' }), false);
    assert.equal(canEditCraftingMetadata(item, { id: 'owner' }), true);
    assert.equal(craftingMetadataForItem(item).itemQuality, 0);
});
