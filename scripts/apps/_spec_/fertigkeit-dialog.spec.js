/**
 * Run directly with: node --test scripts/apps/_spec_/fertigkeit-dialog.spec.js
 * The project has no npm test script, so this uses the Node.js built-in runner.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import * as skillContext from '../fertigkeit-dialog-logic.js';

test('resolves directly selected actions by stable ID and ignores deleted situations', () => {
    const mapping = { gatherMaterials: 'abc', craftItem: 'def', buyItem: 'deleted' };
    const available = [
        { id: 'abc', label: 'Umbenannt' },
        { id: 'def', label: 'Handwerk' },
    ];
    assert.deepEqual(skillContext.resolveSkillAction(mapping, available, ['abc']), {
        key: 'gatherMaterials',
        conflict: false,
    });
    assert.deepEqual(skillContext.resolveSkillAction(mapping, available, ['deleted', 'unrelated']), {
        key: 'none',
        conflict: false,
    });
    assert.deepEqual(skillContext.resolveSkillAction(mapping, available, ['abc', 'def']), {
        key: 'none',
        conflict: true,
    });
    assert.equal(skillContext.resolveSkillAction({ ...mapping, craftItem: 'abc' }, available, ['abc']).conflict, true);
});

test('reads directly checked and visible native controls only', () => {
    const field = (value, hidden) => ({ value, closest: () => ({ hidden }) });
    const element = { querySelectorAll: () => [field('abc', false), field('hidden', true)] };
    assert.deepEqual(skillContext.getSelectedSituationIds(element), ['abc']);
});

test('resolves fixed, editable and absent difficulty', () => {
    assert.equal(skillContext.getDifficulty('none', 22).effectiveValue, null);
    assert.equal(skillContext.getDifficulty('toString', 22).effectiveValue, null);
    assert.equal(skillContext.getDifficulty('gatherMaterials', 22).effectiveValue, 16);
    assert.equal(skillContext.getDifficulty('craftItem', '').effectiveValue, 16);
    assert.equal(skillContext.getDifficulty('buyItem', '24').effectiveValue, 24);
});

test('only processes a posted roll once and awards material only on success without a fumble', () => {
    const seen = new Set();
    assert.equal(skillContext.claimPostedRoll({}, seen), false);
    assert.equal(skillContext.claimPostedRoll({ chatMessage: { id: 'm1' } }, seen), true);
    assert.equal(skillContext.claimPostedRoll({ chatMessage: { id: 'm1' } }, seen), false);
    assert.equal(skillContext.shouldGatherMaterial('gatherMaterials', { success: true }), true);
    assert.equal(skillContext.shouldGatherMaterial('gatherMaterials', { success: false }), false);
    assert.equal(skillContext.shouldGatherMaterial('gatherMaterials', { success: true, fumble: true }), false);
    assert.equal(skillContext.shouldGatherMaterial('buyItem', { success: true }), false);
});
