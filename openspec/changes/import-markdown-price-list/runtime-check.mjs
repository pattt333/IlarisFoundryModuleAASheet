import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const require = createRequire(new URL('../../../../../systems/Ilaris/package.json', import.meta.url));
const { chromium } = require('playwright');
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
page.setDefaultTimeout(20000);
let oldConfig;
let createdPack;
let createdActor;
let oldWeaponPacks;
const moduleId = 'ilaris-alternative-actor-sheet';
const testLabel = `IAAS Import Test ${Date.now()}`;
try {
    await page.goto('http://127.0.0.1:30000');
    await page.locator('select[name="userid"]').selectOption({ label: 'e2e-gm' });
    await page.locator('button[type="submit"],button[data-action="join"]').first().click();
    await page.waitForFunction(() => globalThis.game?.ready, null, { timeout: 60000 });
    assert.equal(await page.evaluate(() => game.world.id), 'ilaris-e2e-world-v14363-r1');
    oldConfig = await page.evaluate(() => game.settings.get('core', 'moduleConfiguration'));
    if (!oldConfig[moduleId]) {
        await page.evaluate(
            async id =>
                game.settings.set('core', 'moduleConfiguration', {
                    ...game.settings.get('core', 'moduleConfiguration'),
                    [id]: true,
                }),
            moduleId
        );
        await page.reload();
        await page.waitForFunction(id => game.ready && game.modules.get(id)?.active, moduleId, { timeout: 60000 });
    }
    await page.evaluate(
        async ({ moduleId }) => {
            const { PriceListImport } = await import(`/modules/${moduleId}/scripts/apps/price-list-import.js`);
            await new PriceListImport().render({ force: true });
        },
        { moduleId }
    );
    const app = page.locator('#iaas-price-list-import');
    await app.locator('[data-file]').setInputFiles({
        name: 'probe.md',
        mimeType: 'text/markdown',
        buffer: Buffer.from(
            '## Ausrüstung\n| Gegenstand | Preis |\n|---|---|\n| IAAS-Testseil | 0,5 S |\n## Werkzeuge\n| Gegenstand | Preis |\n|---|---|\n| IAAS-Testband | 30–75 S pro Band |'
        ),
    });
    await app.getByText('IAAS-Testseil').waitFor();
    await app.locator('[data-select-all-items]').check();
    await app.locator('[data-pack]').selectOption('__new__');
    assert.equal(await app.locator('[data-row]:checked').count(), 2);
    await app.locator('[data-new-pack]').fill(testLabel);
    assert.equal(await app.locator('[data-row]:checked').count(), 2);
    await app.locator('[data-row]').first().uncheck();
    assert.equal(await app.locator('[data-select-all-items]').evaluate(input => input.indeterminate), true);
    await app.locator('[data-select-all-items]').check();
    await app.locator('[data-action="import"]').click();
    await page
        .getByRole('button', { name: /ja|yes/i })
        .last()
        .click();
    await app.getByText(/2 erstellt/).waitFor({ timeout: 30000 });
    const state = await page.evaluate(async label => {
        const pack = [...game.packs].find(p => p.title === label && p.metadata.packageType === 'world');
        const docs = await pack.getDocuments();
        return {
            id: pack.collection,
            docs: docs.map(d => ({
                name: d.name,
                price: d.system.preis,
                flags: d.getFlag('ilaris-alternative-actor-sheet', 'crafting'),
            })),
        };
    }, testLabel);
    createdPack = state.id;
    assert.equal(state.docs.length, 2);
    assert.equal(state.docs.find(d => d.name === 'IAAS-Testseil').price, 0.5);
    assert.equal(state.docs.find(d => d.name === 'IAAS-Testband').flags.priceStatus, 'unspecified');
    await app.locator('[data-select-all-items]').check();
    await app.locator('[data-action="import"]').click();
    await page
        .getByRole('button', { name: /ja|yes/i })
        .last()
        .click();
    await app.getByText(/2 übersprungen/).waitFor();
    const itemUuid = await page.evaluate(
        async ({ createdPack, testLabel }) => {
            const pack = game.packs.get(createdPack);
            const item = (await pack.getDocuments()).find(entry => entry.name === 'IAAS-Testseil');
            await item.sheet.render({ force: true });
            const base = game.actors.find(actor => actor.type === 'held' && actor.system?.gesundheit).toObject();
            delete base._id;
            const actor = await Actor.create({
                ...base,
                name: testLabel,
                folder: null,
                items: [],
                effects: [],
                ownership: { default: CONST.DOCUMENT_OWNERSHIP_LEVELS.OBSERVER },
            });
            const [copy] = await actor.createEmbeddedDocuments('Item', [item.toObject()]);
            return {
                uuid: item.uuid,
                actorId: actor.id,
                copy: copy.getFlag('ilaris-alternative-actor-sheet', 'crafting'),
            };
        },
        { createdPack, testLabel }
    );
    createdActor = itemUuid.actorId;
    assert.equal(itemUuid.copy.category, 'Ausrüstung');
    const fieldset = page.locator('.iaas-crafting-metadata').last();
    await fieldset.locator('[data-crafting="material"]').fill('Metall');
    await fieldset.locator('[data-crafting="materialQuality"]').fill('1');
    await fieldset.locator('[data-crafting-save]').click();
    await page.waitForFunction(
        async uuid =>
            (await foundry.utils.fromUuid(uuid)).getFlag('ilaris-alternative-actor-sheet', 'crafting').material ===
            'Metall',
        itemUuid.uuid
    );
    const playerContext = await browser.newContext();
    const player = await playerContext.newPage();
    await player.goto('http://127.0.0.1:30000');
    await player.locator('select[name="userid"]').selectOption({ label: 'e2e-player' });
    await player.locator('button[type="submit"],button[data-action="join"]').first().click();
    await player.waitForFunction(() => globalThis.game?.ready, null, { timeout: 60000 });
    const forbidden = await player.evaluate(async () => {
        const { importRows } =
            await import('/modules/ilaris-alternative-actor-sheet/scripts/components/price-list-import.js');
        try {
            await importRows({ user: game.user, pack: null, rows: [] });
            return false;
        } catch (error) {
            return error.message.includes('Spielleitung');
        }
    });
    assert.equal(forbidden, true);
    await player.evaluate(async actorId => {
        const actor = game.actors.get(actorId);
        const item = actor.items.find(entry => entry.name === 'IAAS-Testseil');
        await item.sheet.render({ force: true });
    }, createdActor);
    const playerMetadata = player.locator('.iaas-crafting-metadata').last();
    await playerMetadata.waitFor();
    assert.equal(await playerMetadata.locator('[data-crafting-save]').count(), 0);
    assert.equal(await playerMetadata.locator('[data-crafting="material"]').isDisabled(), true);
    await playerContext.close();
    await page.evaluate(async uuid => (await foundry.utils.fromUuid(uuid)).sheet.close(), itemUuid.uuid);
    console.log('PASS Foundry: Reimport-Dubletten, Item-Bogen, Flags beim Kopieren und Spieler-Sperre');
    oldWeaponPacks = await page.evaluate(() => game.settings.get('Ilaris', 'waffenPacks'));
    await page.evaluate(async id => {
        await Item.create(
            {
                name: 'IAAS-Testwaffe',
                type: 'nahkampfwaffe',
                system: { preis: 2 },
                flags: { 'ilaris-alternative-actor-sheet': { crafting: { kValue: 9, category: 'Bewahren' } } },
            },
            { pack: id }
        );
        await game.settings.set('Ilaris', 'waffenPacks', JSON.stringify([id]));
    }, createdPack);
    await app.locator('[data-file]').setInputFiles({
        name: 'waffen.md',
        mimeType: 'text/markdown',
        buffer: Buffer.from(
            '## Nahkampfwaffen\n| Waffe | Preis | K |\n|---|---|---|\n| IAAS-Testwaffe | 7 S | 10,5 |\n## Rüstungen\n| Rüstung | Preis |\n|---|---|\n| IAAS-Testrüstung | 4 S |'
        ),
    });
    await app.getByText(/Nahkampfwaffen \(Tabelle/).waitFor();
    assert.equal(await app.locator('[data-row]').count(), 0);
    await app.locator('[data-action="planWeapons"]').evaluate(element => element.click());
    await app.getByText('IAAS-Testwaffe').waitFor();
    await app.locator('[data-select-all-weapons]').evaluate(element => element.click());
    assert.equal(await app.locator('[data-weapon-row]:checked').count(), 1);
    await app.locator('[data-action="updateWeapons"]').evaluate(element => element.click());
    await page
        .getByRole('button', { name: /ja|yes/i })
        .last()
        .click();
    await app.getByText(/Waffenabgleich: 1 aktualisiert/).waitFor();
    const changed = await page.evaluate(async id => {
        const doc = (await game.packs.get(id).getDocuments()).find(item => item.name === 'IAAS-Testwaffe');
        return { price: doc.system.preis, flags: doc.getFlag('ilaris-alternative-actor-sheet', 'crafting') };
    }, createdPack);
    assert.equal(changed.price, 7);
    assert.equal(changed.flags.kValue, 10.5);
    assert.equal(changed.flags.category, 'Bewahren');
    console.log('PASS Foundry: Waffe Preis und K, Rüstung ausgeschlossen, andere Flags erhalten');
    console.log('PASS Foundry: Datei, Vorschau, neues Weltkompendium, fester Preis und Preisspanne', state.id);
} finally {
    try {
        if (oldConfig)
            await page.evaluate(
                async ({ moduleId, oldConfig, createdPack, createdActor, testLabel, oldWeaponPacks }) => {
                    if (game.world.id !== 'ilaris-e2e-world-v14363-r1' || !game.user.isGM) throw Error('Wrong world');
                    if (oldWeaponPacks !== undefined) await game.settings.set('Ilaris', 'waffenPacks', oldWeaponPacks);
                    const actor = game.actors.get(createdActor);
                    if (actor?.name === testLabel) await actor.delete();
                    const pack = createdPack
                        ? game.packs.get(createdPack)
                        : [...game.packs].find(p => p.title === testLabel && p.metadata.packageType === 'world');
                    if (pack?.title === testLabel && pack.metadata.packageType === 'world')
                        await pack.deleteCompendium();
                    await game.settings.set('core', 'moduleConfiguration', oldConfig);
                },
                { moduleId, oldConfig, createdPack, createdActor, testLabel, oldWeaponPacks }
            );
    } finally {
        await browser.close();
    }
}
