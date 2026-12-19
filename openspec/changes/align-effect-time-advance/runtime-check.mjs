import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(new URL('../../../../../systems/Ilaris/package.json', import.meta.url));
const { chromium } = require('playwright');
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const base = 'http://127.0.0.1:30000';
const world = 'ilaris-e2e-world-v14363-r1';
const moduleId = 'ilaris-alternative-actor-sheet';

async function login(username) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    const page = await context.newPage();
    page.setDefaultTimeout(12000);
    const seen = new Set();
    page.on('pageerror', error => {
        if (seen.has(error.message)) return;
        seen.add(error.message);
        console.error(`${username} browser: ${error.stack}`);
    });
    page.on('console', message => {
        if (message.text().includes('Effektrunde') || message.text().includes('advancing effect time'))
            console.log(username, message.type(), message.text());
    });
    await page.goto(base);
    await page.locator('select[name="userid"]').selectOption({ label: username });
    await page.locator('button[type="submit"], button[data-action="join"]').first().click();
    await page.waitForFunction(() => globalThis.game?.ready, undefined, { timeout: 45000 });
    const state = await page.evaluate(
        id => ({
            world: game.world.id,
            foundry: game.version,
            system: game.system.version,
            module: game.modules.get(id)?.active,
            gm: game.user.isGM,
        }),
        moduleId
    );
    assert.equal(state.world, world, 'Must run only in the dedicated test world');
    console.log(username, state);
    return page;
}

let gm;
let previous;
let originalScene;
let originalTime;
let originalChats;
const prefix = `IAAS Time Advance E2E ${Date.now()}`;
try {
    gm = await login('e2e-gm');
    previous = await gm.evaluate(() => game.settings.get('core', 'moduleConfiguration'));
    if (!previous[moduleId]) {
        await gm.evaluate(async id => {
            await game.settings.set('core', 'moduleConfiguration', {
                ...game.settings.get('core', 'moduleConfiguration'),
                [id]: true,
            });
        }, moduleId);
        await gm.reload();
        await gm.waitForFunction(id => game.ready && game.modules.get(id)?.active, moduleId);
    }
    const player = await login('e2e-player');
    for (const page of [gm, player]) {
        await page.evaluate(() => {
            globalThis.iaasTestFeedback = [];
            for (const level of ['info', 'warn', 'error']) {
                const method = ui.notifications[level].bind(ui.notifications);
                ui.notifications[level] = (...args) => {
                    globalThis.iaasTestFeedback.push(String(args[0]));
                    return method(...args);
                };
            }
        });
    }
    originalScene = await gm.evaluate(() => game.scenes.active?.id);
    ({ time: originalTime, chats: originalChats } = await gm.evaluate(() => ({
        time: game.time.worldTime,
        chats: game.messages.map(message => message.id),
    })));
    const ids = await gm.evaluate(async prefix => {
        if (game.actors.some(actor => actor.name.startsWith(prefix))) throw new Error('Already has fixtures');
        const owner = game.users.find(user => user.name === 'e2e-player').id;
        const ownerRight = CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER;
        const observer = CONST.DOCUMENT_OWNERSHIP_LEVELS.OBSERVER;
        const created = await Actor.createDocuments(
            [
                ['hero', 'held'],
                ['creature', 'kreatur'],
                ['shared', 'held'],
                ['synthetic', 'held'],
                ['combat', 'held'],
            ].map(([name, type]) => {
                const source = game.actors.find(actor => actor.type === type && actor.system?.gesundheit).toObject();
                delete source._id;
                return {
                    ...source,
                    name: `${prefix} ${name}`,
                    folder: null,
                    items: [],
                    effects: [],
                    ownership: { default: observer, [owner]: name === 'hero' ? ownerRight : observer },
                };
            })
        );
        const [hero, creature, shared, synthetic, combatActor] = [
            'hero',
            'creature',
            'shared',
            'synthetic',
            'combat',
        ].map(name => created.find(actor => actor.name === `${prefix} ${name}`));
        await hero.update({ ownership: { default: observer, [owner]: ownerRight } }, { recursive: false });
        const scene = await Scene.create({ name: prefix, width: 1200, height: 900, padding: 0 });
        const timed = (name, remaining, expiresOn = 'turnEnd', extra = {}) => ({
            name,
            type: 'base',
            ...extra,
            system: { ilarisTiming: { durationType: 'ownerTurns', remaining, originalValue: remaining, expiresOn } },
        });
        const heroEffects = await hero.createEmbeddedDocuments('ActiveEffect', [
            timed('Start', 2, 'turnStart', { duration: { value: 120, units: 'seconds' } }),
            timed('End', 2),
            timed('Sphere', 3, 'turnEnd', { flags: { ilaris: { sourceType: 'spellSphereMarker' } } }),
        ]);
        const [hStart, hEnd, special] = ['Start', 'End', 'Sphere'].map(name =>
            heroEffects.find(effect => effect.name === name)
        );
        const [creatureEffect] = await creature.createEmbeddedDocuments('ActiveEffect', [timed('Creature', 2)]);
        const [sharedEffect] = await shared.createEmbeddedDocuments('ActiveEffect', [timed('Shared', 3)]);
        const [syntheticEffect] = await synthetic.createEmbeddedDocuments('ActiveEffect', [timed('Synthetic', 3)]);
        const [combatEffect] = await combatActor.createEmbeddedDocuments('ActiveEffect', [
            timed('Combat Start', 4, 'turnStart'),
        ]);
        const { addConditionSource } = await import('/systems/Ilaris/scripts/effects/status-conditions.js');
        await addConditionSource(hero, 'Nachbrennen', { id: 'keep', type: 'manual' });
        const burning = await addConditionSource(hero, 'Nachbrennen', {
            id: 'expire',
            type: 'nachbrennen',
            timing: { durationType: 'ownerTurns', remaining: 1, expiresOn: 'turnStart' },
        });
        const tokens = (
            await scene.createEmbeddedDocuments(
                'Token',
                [
                    [shared, true],
                    [shared, true],
                    [synthetic, false],
                    [synthetic, false],
                    [combatActor, true],
                ].map(([actor, actorLink], index) => ({
                    name: actor.name,
                    actorId: actor.id,
                    actorLink,
                    x: index * 100,
                    y: 200,
                }))
            )
        ).sort((a, b) => a.x - b.x);
        await scene.activate();
        await scene.view();
        const combat = await Combat.create({ scene: scene.id, active: true });
        await combat.createEmbeddedDocuments('Combatant', [
            { tokenId: tokens[4].id, sceneId: scene.id, initiative: 20 },
        ]);
        await combat.startCombat();
        return {
            hero: hero.id,
            creature: creature.id,
            shared: shared.id,
            synthetic: synthetic.id,
            combatActor: combatActor.id,
            scene: scene.id,
            combat: combat.id,
            syntheticTokens: tokens.slice(2, 4).map(token => token.id),
            hStart: hStart.id,
            hEnd: hEnd.id,
            special: special.id,
            creatureEffect: creatureEffect.id,
            sharedEffect: sharedEffect.id,
            syntheticEffect: syntheticEffect.id,
            combatEffect: combatEffect.id,
            burning: burning.id,
            wounds: hero.system.gesundheit.wunden,
        };
    }, prefix);
    await player.evaluate(async id => {
        if (game.scenes.viewed?.id !== id) await game.scenes.get(id).view();
    }, ids.scene);
    for (const page of [gm, player]) {
        await page.waitForFunction(id => canvas.ready && canvas.scene?.id === id, ids.scene);
    }
    console.log(
        'Player ownership:',
        await player.evaluate(id => {
            const actor = game.actors.get(id);
            return { name: actor?.name, expected: actor?.ownership?.[game.user.id], isOwner: actor?.isOwner };
        }, ids.hero)
    );

    async function openSheet(page, actorId, creature = false) {
        const tab = creature ? 'kampf' : 'effects';
        const info = await page.evaluate(
            async ({ actorId, creature, tab, moduleId }) => {
                const file = creature ? 'alternative-creature-sheet' : 'alternative-actor-sheet';
                const classes = await import(`/modules/${moduleId}/scripts/sheets/${file}.js`);
                const Sheet = creature ? classes.IlarisAlternativeCreatureSheet : classes.IlarisAlternativeActorSheet;
                const sheet = new Sheet({ document: game.actors.get(actorId) });
                sheet.tabGroups.primary = tab;
                await sheet.render({ force: true, parts: [tab] });
                return {
                    owner: sheet.actor.isOwner,
                    editable: sheet.isEditable,
                    rendered: sheet.rendered,
                    buttons: sheet.element.querySelectorAll('[data-action="effectAdvanceTime"]').length,
                };
            },
            { actorId, creature, tab, moduleId }
        );
        console.log('Sheet:', tab, info);
        return page.locator(`[data-tab="${tab}"] [data-action="effectAdvanceTime"]`);
    }
    const before = await gm.evaluate(
        ({ combat }) => ({
            time: game.time.worldTime,
            round: game.combats.get(combat).round,
            turn: game.combats.get(combat).turn,
        }),
        ids
    );
    await player.waitForFunction(id => game.actors.get(id)?.isOwner, ids.hero);
    const playerButton = await openSheet(player, ids.hero);
    assert.match(await playerButton.getAttribute('title'), /außerhalb des Kampfes/);
    await playerButton.click();
    await player
        .waitForFunction(
            () =>
                iaasTestFeedback.some(message =>
                    /Effektrunde|Effekte fortgeschaltet|Änderungen bestätigt|Vorrücken/.test(message)
                ),
            undefined,
            { timeout: 35000 }
        )
        .catch(async error => {
            console.log('Timed out; captured:', await player.evaluate(() => iaasTestFeedback));
            throw error;
        });
    const heroFeedback = await player.evaluate(() => iaasTestFeedback.join(' / '));
    console.log('Hero notification:', heroFeedback);
    const hero = await gm.evaluate(ids => {
        const actor = game.actors.get(ids.hero);
        return {
            start: actor.effects.get(ids.hStart).system.ilarisTiming.remaining,
            foundryDuration: actor.effects.get(ids.hStart).duration.value,
            end: actor.effects.get(ids.hEnd).system.ilarisTiming.remaining,
            sphere: actor.effects.get(ids.special).system.ilarisTiming.remaining,
            sources: actor.effects.get(ids.burning).system.ilarisCondition.sources.map(source => source.id),
            wounds: actor.system.gesundheit.wunden,
        };
    }, ids);
    assert.deepEqual(hero, {
        start: 1,
        foundryDuration: 120,
        end: 1,
        sphere: 3,
        sources: ['keep'],
        wounds: ids.wounds + 1,
    });
    assert.match(heroFeedback, /Effektrunde: 3 Effekte geändert/);
    const readonlyButton = await openSheet(player, ids.creature, true);
    assert.equal(await readonlyButton.count(), 0);
    assert.equal(await player.locator('button[data-tool="advance-time-all"]').count(), 0);
    console.log('PASS player sheet, authenticated request, Nachbrennen/manual source, sphere exclusion, permissions');

    const creatureButton = await openSheet(gm, ids.creature, true);
    await creatureButton.click();
    await gm.getByText(/Effektrunde: 1 Effekte geändert/).waitFor();
    assert.equal(
        await gm.evaluate(
            ids => game.actors.get(ids.creature).effects.get(ids.creatureEffect).system.ilarisTiming.remaining,
            ids
        ),
        1
    );
    await gm.locator('button[data-tool="advance-time-all"]').click();
    await gm.getByText(/Actor nimmt an einem laufenden Kampf teil/).waitFor();
    const sceneRun = await gm.evaluate(ids => {
        const remaining = (actor, id) => actor.effects.get(id)?.system.ilarisTiming.remaining;
        const combat = game.combats.get(ids.combat);
        const scene = game.scenes.get(ids.scene);
        return {
            shared: remaining(game.actors.get(ids.shared), ids.sharedEffect),
            base: remaining(game.actors.get(ids.synthetic), ids.syntheticEffect),
            synthetic: ids.syntheticTokens.map(id => remaining(scene.tokens.get(id).actor, ids.syntheticEffect)),
            blocked: remaining(game.actors.get(ids.combatActor), ids.combatEffect),
            time: game.time.worldTime,
            round: combat.round,
            turn: combat.turn,
        };
    }, ids);
    console.log('Scene result:', sceneRun);
    assert.deepEqual(sceneRun, { shared: 2, base: 3, synthetic: [2, 2], blocked: 3, ...before });
    const native = await gm.evaluate(async ids => {
        const actor = game.actors.get(ids.combatActor);
        const wounds = actor.system.gesundheit.wunden;
        const applicationId = foundry.utils.randomID();
        const source = game.items.find(item => item.type === 'gegenstand');
        const [item] = await actor.createEmbeddedDocuments('Item', [
            {
                name: 'Isolated summon reference',
                type: source?.type ?? 'gegenstand',
                flags: {
                    ilaris: { summon: true, applicationId, sourceItemUuid: 'Item.fixture', spellUuid: 'Item.spell' },
                },
            },
        ]);
        const [marker] = await actor.createEmbeddedDocuments('ActiveEffect', [
            {
                name: 'Native summon reference',
                type: 'base',
                system: {
                    ilarisTiming: {
                        durationType: 'ownerTurns',
                        remaining: 1,
                        originalValue: 1,
                        expiresOn: 'turnStart',
                    },
                },
                flags: {
                    ilaris: {
                        sourceType: 'summonItemMarker',
                        applicationId,
                        sourceItemUuid: 'Item.fixture',
                        spellUuid: 'Item.spell',
                        summonedItemId: item.id,
                    },
                },
            },
        ]);
        const { addConditionSource } = await import('/systems/Ilaris/scripts/effects/status-conditions.js');
        await addConditionSource(actor, 'Nachbrennen', { id: 'keep-native', type: 'manual' });
        const condition = await addConditionSource(actor, 'Nachbrennen', {
            id: 'expire-native',
            type: 'nachbrennen',
            timing: { durationType: 'ownerTurns', remaining: 1, expiresOn: 'turnStart' },
        });
        await game.combats.get(ids.combat).nextRound();
        return { wounds, marker: marker.id, item: item.id, condition: condition.id };
    }, ids);
    await gm.waitForFunction(
        ({ ids, native }) => {
            const actor = game.actors.get(ids.combatActor);
            return (
                actor.effects.get(ids.combatEffect).system.ilarisTiming.remaining === 2 &&
                !actor.effects.has(native.marker) &&
                !actor.items.has(native.item) &&
                actor.effects
                    .get(native.condition)
                    .system.ilarisCondition.sources.map(source => source.id)
                    .join() === 'keep-native' &&
                actor.system.gesundheit.wunden === native.wounds + 1
            );
        },
        { ids, native }
    );
    console.log(
        'PASS creature, scene dedup, synthetic effects, no world/combat time change, native turn, summon and Nachbrennen'
    );
} finally {
    try {
        if (gm && previous)
            await gm.evaluate(
                async ({ prefix, originalScene, originalTime, originalChats, previous, world }) => {
                    if (game.world.id !== world || !game.user.isGM) throw new Error('Incorrect cleanup world');
                    const scenes = game.scenes.filter(scene => scene.name === prefix);
                    for (const scene of scenes) {
                        for (const combat of game.combats.filter(combat => combat.scene?.id === scene.id))
                            await combat.delete();
                    }
                    if (originalScene && scenes.length) await game.scenes.get(originalScene)?.activate();
                    for (const scene of scenes) await scene.delete();
                    for (const actor of game.actors.filter(actor => actor.name.startsWith(`${prefix} `))) {
                        for (const message of game.messages.filter(
                            message => message.speaker?.actor === actor.id && !originalChats?.includes(message.id)
                        ))
                            await message.delete();
                        await actor.delete();
                    }
                    if (scenes.length && Number.isFinite(originalTime) && game.time.worldTime !== originalTime)
                        await game.time.advance(originalTime - game.time.worldTime);
                    await game.settings.set('core', 'moduleConfiguration', previous);
                },
                { prefix, originalScene, originalTime, originalChats, previous, world }
            );
    } finally {
        await browser.close();
    }
}
