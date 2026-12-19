import test from 'node:test';
import assert from 'node:assert/strict';
import { importRows } from '../price-list-import.js';

test('requires GM and a writable world Item pack', async () => {
    const pack = { documentName: 'Item', metadata: { packageType: 'world' }, locked: false };
    await assert.rejects(() => importRows({ user: { isGM: false }, pack, rows: [] }), /Spielleitung/);
    await assert.rejects(
        () => importRows({ user: { isGM: true }, pack: { ...pack, locked: true }, rows: [] }),
        /Kompendium/
    );
});

test('skips duplicates by default, creates only selected, reports failures and never retries', async () => {
    const pack = {
        documentName: 'Item',
        metadata: { packageType: 'world' },
        locked: false,
        getIndex: async () => [{ name: 'Fackel', type: 'gegenstand' }],
    };
    const created = [];
    const rows = [
        { selected: true, name: 'Fackel', type: 'gegenstand', system: {}, flags: {} },
        { selected: true, name: 'Seil', type: 'gegenstand', system: {}, flags: {} },
        { selected: true, name: 'Fehler', type: 'gegenstand', system: {}, flags: {} },
        { selected: false, name: 'Ungewählt', type: 'gegenstand', system: {}, flags: {} },
    ];
    const result = await importRows({
        user: { isGM: true },
        pack,
        rows,
        create: async data => {
            created.push(data.name);
            if (data.name === 'Fehler') throw Error('Fehler');
            return { id: 'item', name: data.name };
        },
    });
    assert.deepEqual(created, ['Seil', 'Fehler']);
    assert.equal(result.created.length, 1);
    assert.equal(result.skipped.length, 1);
    assert.equal(result.failed.length, 1);
});

test('does not silently create incomplete weapons as functional Ilaris weapons', async () => {
    const pack = {
        documentName: 'Item',
        metadata: { packageType: 'world' },
        locked: false,
        getIndex: async () => [],
    };
    const result = await importRows({
        user: { isGM: true },
        pack,
        rows: [{ selected: true, name: 'Waffe', type: 'nahkampfwaffe' }],
        create: async () => {
            throw Error('Must not create');
        },
    });
    assert.equal(result.failed.length, 1);
    assert.equal(result.created.length, 0);
});
