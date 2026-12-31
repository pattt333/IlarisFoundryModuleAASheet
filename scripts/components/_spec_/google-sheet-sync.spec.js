import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCsv, parseSheets, buildPlan, applyPlan, fetchSheets } from '../google-sheet-sync.js';

const sheetId = 'sheet123';
const tabId = '143035513';
const headers = 'Name,Beschreibung,Kosten,Gewicht,Werkstatt,Material,Regeltext,Hohe Qualität,Probenschwierigkeit';
const source = `${headers}\nTrank,"Heilt, gut",6,"0,1 Stein",2,Heilung,"<script>test</script>",Mehr,16`;
const other = `${headers}\nSeil,Beschreibung,3,"0,5",1,Stoff,Regel,,16`;
const rows = () =>
    parseSheets(sheetId, [
        { id: tabId, text: source },
        { id: '1452306482', text: other },
    ]);

test('CSV quoted values, line breaks and decimals are parsed and text is escaped', () => {
    assert.deepEqual(parseCsv('a,b\n"ein\nzwei","a""b"'), [
        ['a', 'b'],
        ['ein\nzwei', 'a"b'],
    ]);
    const [item] = rows();
    assert.equal(item.system.preis, 6);
    assert.equal(item.system.gewicht, 0.1);
    assert.ok(item.system.text.includes('&lt;script&gt;'));
    assert.equal(item.flags['ilaris-alternative-actor-sheet'].sheetSync.sheetId, sheetId);
});

test('invalid sheets and duplicate names fail closed', () => {
    assert.throws(() => parseSheets(sheetId, [{ id: tabId, text: 'Name,Kosten\nX,1' }]));
    assert.throws(() => parseSheets(sheetId, [{ id: tabId, text: `${source}\nTrank,A,1,1,1,A,A,A,1` }]));
    assert.throws(() => parseCsv('a,b\n"broken'));
});

test('one failed sheet or a login page aborts the complete source fetch', async () => {
    let count = 0;
    const fetcher = async () => {
        count++;
        return {
            ok: count === 1,
            headers: { get: () => 'text/csv' },
            text: async () => source,
        };
    };
    await assert.rejects(fetchSheets('abcdefghij123', fetcher));
    await assert.rejects(
        fetchSheets('abcdefghij123', async () => ({
            ok: true,
            headers: { get: () => 'text/html' },
            text: async () => '<html>Login</html>',
        }))
    );
});

test('only marked items are eligible for updates and deletions', () => {
    const [item] = rows();
    const unmarked = { id: 'external', name: 'Trank', type: 'gegenstand', system: {}, flags: {} };
    const removed = {
        ...item,
        id: 'old',
        name: 'Alt',
        flags: { 'ilaris-alternative-actor-sheet': { sheetSync: { sheetId, tabId, name: 'Alt' } } },
    };
    const plan = buildPlan(sheetId, rows(), [unmarked, removed]);
    assert.equal(plan.rows.find(row => row.name === 'Trank').status, 'conflict');
    assert.equal(plan.rows.find(row => row.name === 'Alt').status, 'delete');
    assert.equal(plan.rows.find(row => row.name === 'Seil').status, 'create');
});

test('requires GM and matching source snapshot before any changes', async () => {
    const plan = { rows: [], snapshot: 'original' };
    const pack = { documentName: 'Item', metadata: { packageType: 'world' }, locked: false };
    await assert.rejects(
        applyPlan({
            user: { isGM: false },
            pack,
            plan,
            selected: [],
            fetchCurrent: async () => ({ snapshot: 'original' }),
        })
    );
    await assert.rejects(
        applyPlan({
            user: { isGM: true },
            pack,
            plan,
            selected: [],
            fetchCurrent: async () => ({ snapshot: 'changed' }),
        })
    );
});

test('deleted items must be explicitly selected and still match their preview', async () => {
    const [item] = rows();
    const document = {
        ...item,
        id: 'id1',
        toObject() {
            return { ...item, _id: this.id };
        },
        canUserModify() {
            return true;
        },
        async delete() {
            this.deleted = true;
        },
    };
    const pack = {
        documentName: 'Item',
        metadata: { packageType: 'world' },
        locked: false,
        async getDocuments() {
            return [document];
        },
        async getDocument() {
            return document;
        },
    };
    const plan = { ...buildPlan(sheetId, rows().slice(1), [document.toObject()]), snapshot: 'ok' };
    await applyPlan({ user: { isGM: true }, pack, plan, selected: [], fetchCurrent: async () => ({ snapshot: 'ok' }) });
    assert.equal(document.deleted, undefined);
    await applyPlan({
        user: { isGM: true },
        pack,
        plan,
        selected: [plan.rows.find(row => row.status === 'delete').id],
        fetchCurrent: async () => ({ snapshot: 'ok' }),
    });
    assert.equal(document.deleted, true);
});

test('changed documents invalidate preview before deletion', async () => {
    const [item] = rows();
    let version = 1;
    const document = {
        ...item,
        id: 'id1',
        toObject() {
            return { ...item, _id: this.id, version };
        },
        canUserModify() {
            return true;
        },
        async delete() {
            throw new Error('must not delete');
        },
    };
    const pack = {
        documentName: 'Item',
        metadata: { packageType: 'world' },
        locked: false,
        async getDocuments() {
            return [document];
        },
    };
    const plan = { ...buildPlan(sheetId, rows().slice(1), [document]), snapshot: 'ok' };
    version++;
    await assert.rejects(
        applyPlan({
            user: { isGM: true },
            pack,
            plan,
            selected: [plan.rows.find(row => row.status === 'delete').id],
            fetchCurrent: async () => ({ snapshot: 'ok' }),
        })
    );
});

test('update only sends managed fields and preserves quantity and other flags', async () => {
    const [item] = rows();
    const previous = { ...item, system: { ...item.system, preis: 2, quantity: 7 }, _id: 'id1' };
    let changes;
    const document = {
        id: 'id1',
        ...previous,
        toObject() {
            return previous;
        },
        canUserModify() {
            return true;
        },
        async update(value) {
            changes = value;
        },
    };
    const pack = {
        documentName: 'Item',
        metadata: { packageType: 'world' },
        locked: false,
        async getDocuments() {
            return [document];
        },
        async getDocument() {
            return document;
        },
    };
    const plan = { ...buildPlan(sheetId, rows(), [document]), snapshot: 'ok' };
    const result = await applyPlan({
        user: { isGM: true },
        pack,
        plan,
        selected: [plan.rows.find(row => row.status === 'update').id],
        fetchCurrent: async () => ({ snapshot: 'ok' }),
    });
    assert.deepEqual(result.updated, ['Trank']);
    assert.equal(changes['system.preis'], 6);
    assert.equal(changes['system.quantity'], undefined);
    assert.equal(changes.flags, undefined);
});
