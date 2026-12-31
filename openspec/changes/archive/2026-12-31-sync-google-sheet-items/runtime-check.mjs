import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(new URL('../../../../../../systems/Ilaris/package.json', import.meta.url));
const { chromium } = require('playwright');
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
page.setDefaultTimeout(30000);
const moduleId = 'ilaris-alternative-actor-sheet';
const label = `IAAS Sheet Sync Test ${Date.now()}`;
let packId;
let oldModuleConfig;
let oldSheetId;

try {
    await page.goto('http://127.0.0.1:30000');
    await page.locator('select[name="userid"]').selectOption({ label: 'e2e-gm' });
    await page.locator('button[type="submit"],button[data-action="join"]').first().click();
    await page.waitForFunction(() => globalThis.game?.ready, null, { timeout: 60000 });
    assert.equal(await page.evaluate(() => game.world.id), 'ilaris-e2e-world-v14363-r1');
    oldModuleConfig = await page.evaluate(() => game.settings.get('core', 'moduleConfiguration'));
    if (!oldModuleConfig[moduleId]) {
        await page.evaluate(id => game.settings.set('core', 'moduleConfiguration', { ...game.settings.get('core', 'moduleConfiguration'), [id]: true }), moduleId);
        await page.reload();
        await page.waitForFunction(id => game.ready && game.modules.get(id)?.active, moduleId, { timeout: 60000 });
    }
    oldSheetId = await page.evaluate(id => game.settings.get(id, 'googleSheetId'), moduleId);
    packId = await page.evaluate(async ({ label, moduleId }) => {
        const pack = await foundry.documents.collections.CompendiumCollection.createCompendium({ name: `iaas-sheet-test-${foundry.utils.randomID(8).toLowerCase()}`, label, type: 'Item', package: 'world', system: game.system.id });
        await Item.implementation.create({ name: 'IAAS Fehlender Testgegenstand', type: 'gegenstand', flags: { [moduleId]: { sheetSync: { sheetId: '1lDk5iPP-m6NdXzzH44Cr8uKnxLj7fCCgIsOIMrCMqE0', tabId: '143035513', name: 'IAAS Fehlender Testgegenstand', source: [] } } } }, { pack: pack.collection });
        await Item.implementation.create({ name: 'IAAS Unmarkierter Testgegenstand', type: 'gegenstand' }, { pack: pack.collection });
        const { GoogleSheetSync } = await import(`/modules/${moduleId}/scripts/apps/google-sheet-sync.js`);
        await new GoogleSheetSync().render({ force: true });
        return pack.collection;
    }, { label, moduleId });
    const app = page.locator('#iaas-google-sheet-sync');
    await app.locator('[data-pack]').selectOption(packId);
    await page.route('https://docs.google.com/spreadsheets/**', route => route.abort());
    await app.locator('[data-action="preview"]').click();
    await page.getByText(/Sheet-Vorschau nicht möglich/).waitFor({ timeout: 30000 });
    assert.equal(await app.locator('[data-sync-row]').count(), 0);
    await page.unroute('https://docs.google.com/spreadsheets/**');
    await app.locator('[data-action="preview"]').click();
    await app.getByText('IAAS Fehlender Testgegenstand').waitFor({ timeout: 60000 });
    const deletion = app.locator('tr').filter({ hasText: 'IAAS Fehlender Testgegenstand' });
    assert.equal(await deletion.locator('[data-sync-row]').isChecked(), false);
    assert.equal(await app.locator('[data-sync-row]:checked').count(), 187);
    await app.locator('[data-sync-row]:checked').evaluateAll(elements => elements.forEach(input => input.click()));
    await app.locator('tr').filter({ hasText: 'Antidot' }).locator('[data-sync-row]').check();
    await deletion.locator('[data-sync-row]').check();
    await app.locator('[data-action="apply"]').click();
    await page.getByRole('button', { name: /ja|yes/i }).last().click();
    await app.getByText(/1 erstellt, 0 aktualisiert, 1 gelöscht/).waitFor({ timeout: 60000 });
    const state = await page.evaluate(async ({ packId, moduleId }) => {
        const docs = await game.packs.get(packId).getDocuments();
        return docs.map(doc => ({ name: doc.name, price: doc.system.preis, flag: doc.getFlag(moduleId, 'sheetSync') }));
    }, { packId, moduleId });
    assert.equal(state.find(doc => doc.name === 'Antidot')?.price, 6);
    assert.equal(state.find(doc => doc.name === 'Antidot')?.flag?.sheetId, '1lDk5iPP-m6NdXzzH44Cr8uKnxLj7fCCgIsOIMrCMqE0');
    assert.equal(state.some(doc => doc.name === 'IAAS Fehlender Testgegenstand'), false);
    assert.equal(state.some(doc => doc.name === 'IAAS Unmarkierter Testgegenstand'), true);
    await app.locator('[data-action="preview"]').click();
    await app.getByText('Antidot', { exact: true }).waitFor({ timeout: 60000 });
    assert.match(await app.locator('tr').filter({ hasText: 'Antidot' }).innerText(), /Unverändert/);
    await page.evaluate(async id => {
        const doc = (await game.packs.get(id).getDocuments()).find(item => item.name === 'Antidot');
        await doc.update({ 'system.preis': 3, 'system.quantity': 7 });
    }, packId);
    await app.locator('[data-action="preview"]').click();
    const antidot = app.locator('tr').filter({ hasText: 'Antidot' });
    await antidot.getByText('Geändert').waitFor({ timeout: 60000 });
    await app.locator('[data-sync-row]:checked').evaluateAll(elements => elements.forEach(input => input.click()));
    await antidot.locator('[data-sync-row]').check();
    await app.locator('[data-action="apply"]').click();
    await page.getByRole('button', { name: /ja|yes/i }).last().click();
    await app.getByText(/0 erstellt, 1 aktualisiert, 0 gelöscht/).waitFor({ timeout: 60000 });
    const changed = await page.evaluate(async id => {
        const doc = (await game.packs.get(id).getDocuments()).find(item => item.name === 'Antidot');
        return { price: doc.system.preis, quantity: doc.system.quantity };
    }, packId);
    assert.deepEqual(changed, { price: 6, quantity: 7 });
    const player = await browser.newPage();
    try {
        await player.goto('http://127.0.0.1:30000');
        await player.locator('select[name="userid"]').selectOption({ label: 'e2e-player' });
        await player.locator('button[type="submit"],button[data-action="join"]').first().click();
        await player.waitForFunction(() => globalThis.game?.ready, null, { timeout: 60000 });
        assert.equal(await player.evaluate(async id => {
            if (game.user.isGM) throw new Error('Spieler ist GM');
            const { GoogleSheetSync } = await import(`/modules/${id}/scripts/apps/google-sheet-sync.js`);
            await GoogleSheetSync.onPreview.call({});
            return game.user.isGM;
        }, moduleId), false);
    } finally { await player.close(); }
    console.log('PASS: echter Sheet-Abruf, Vorschau, Herkunft, selektives Erstellen/Löschen, Re-Sync, Aktualisierung und Spielerberechtigung');
} finally {
    try {
        if (packId || oldModuleConfig) await page.evaluate(async ({ packId, oldModuleConfig, oldSheetId, moduleId, label }) => {
            if (game.world.id !== 'ilaris-e2e-world-v14363-r1' || !game.user.isGM) throw new Error('Falsche Testwelt');
            const pack = packId ? game.packs.get(packId) : [...game.packs].find(p => p.title === label && p.metadata.packageType === 'world');
            if (pack?.title === label && pack.metadata.packageType === 'world') await pack.deleteCompendium();
            if (oldSheetId !== undefined) await game.settings.set(moduleId, 'googleSheetId', oldSheetId);
            if (oldModuleConfig) await game.settings.set('core', 'moduleConfiguration', oldModuleConfig);
        }, { packId, oldModuleConfig, oldSheetId, moduleId, label });
    } finally { await browser.close(); }
}
