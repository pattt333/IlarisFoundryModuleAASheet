import test from 'node:test';
import assert from 'node:assert/strict';
import { setSelection, syncSelection } from '../price-list-selection.js';

test('selects and deselects all eligible rows and handles partial or empty selection', () => {
    const rows = [{ checked: false }, { checked: false }];
    const master = { checked: false, indeterminate: false, disabled: false };
    setSelection(rows, true);
    syncSelection(master, rows);
    assert.equal(master.checked, true);
    rows[0].checked = false;
    syncSelection(master, rows);
    assert.equal(master.indeterminate, true);
    setSelection(rows, false);
    syncSelection(master, rows);
    assert.equal(master.checked, false);
    assert.equal(master.indeterminate, false);
    syncSelection(master, []);
    assert.equal(master.disabled, true);
});

test('item selection never alters the independent weapon selection', () => {
    const items = [{ checked: false }];
    const weapons = [{ checked: false }];
    setSelection(items, true);
    assert.equal(items[0].checked, true);
    assert.equal(weapons[0].checked, false);
});
