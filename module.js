/**
 * Ilaris Alternative Actor Sheet Module
 *
 * This module provides an alternative actor sheet for the Ilaris Foundry VTT system.
 * Following the proven patterns of successful character sheet modules like 13th Age
 * and others, this extends the base ActorSheet directly without complex imports.
 */

import { IlarisAlternativeActorSheet } from './scripts/sheets/alternative-actor-sheet.js';
import { IlarisAlternativeCreatureSheet } from './scripts/sheets/alternative-creature-sheet.js';
import { InitiativeDialog } from './scripts/apps/initiative-dialog.js';
import { registerFertigkeitContextHooks } from './scripts/apps/fertigkeit-dialog.js';
import { registerSkillActionSettings } from './scripts/apps/skill-action-settings.js';
import { MassInitiativeDialog } from './scripts/apps/mass-initiative-dialog.js';
import { NegativeInitiativeDialog } from './scripts/apps/negative-initiative-dialog.js';
import { CombatDockApp } from './scripts/apps/combat-dock.js';
import { IlarisAlternativeAiCreatureDialog } from './scripts/apps/ai-creature-dialog.js';
import { VorteileCacheRefresh } from './scripts/apps/vorteile-cache-refresh.js';
import { registerHandlebarsHelpers } from './scripts/handlebars-helpers.js';
import { shouldHandleWeapon } from './scripts/components/fernkampfoption.js';
import { PriceListImport } from './scripts/apps/price-list-import.js';
import { GoogleSheetSync } from './scripts/apps/google-sheet-sync.js';
import { registerCraftingItemMetadata } from './scripts/components/crafting-item-metadata.js';
import {
    addFernkampfoption,
    applyItemToTarget,
    createItemApplicationPayload,
    deleteLinkedWeapon,
    increaseEffectStack,
    addEffectWithStacking,
    consumeInventoryItem,
    consumeAmmunition,
    showNoAmmunitionWarning,
    handleFumble,
    advanceEffectTimeForAllActors,
    notifyEffectTimeAdvance,
    registerEffectTimeAdvanceQuery,
    isThrowableWeapon,
    createThrowableWeaponPile,
    AMMUNITION_TYPES,
    refreshVorteileCache,
    buildCreaturePrompt,
    callDeepSeekApi,
    parseAiCreatureResponse,
    validateAndClampCreature,
} from './scripts/utilities.js';

const MODULE_ID = 'ilaris-alternative-actor-sheet';
const ITEM_APPLICATION_HOOK = 'ilarisAlternativeActorSheet.itemApply';
const ITEM_APPLICATION_SOCKET_TYPE = 'item-apply';

let itemApplicationSocketRegistered = false;
let itemApplicationHookRegistered = false;

function isItemApplicationPacket(packet) {
    return packet?.type === ITEM_APPLICATION_SOCKET_TYPE && Array.isArray(packet.targets);
}

function getResponsibleOwner(actor) {
    if (!actor) {
        return null;
    }

    const owners = game.users.filter(user => user.active && actor.testUserPermission(user, 'OWNER'));
    if (owners.length === 0) {
        return null;
    }

    return owners.find(user => !user.isGM) || owners[0];
}

function resolveTargetActor(target) {
    const tokenActor = target?.tokenId ? globalThis.canvas?.tokens?.get(target.tokenId)?.actor : null;
    if (tokenActor) {
        return tokenActor;
    }

    return target?.actorId ? game.actors?.get(target.actorId) || null : null;
}

async function handleItemApplicationPacket(packet) {
    if (!isItemApplicationPacket(packet)) {
        return;
    }

    const sourceActor = packet.sourceActorId ? game.actors?.get(packet.sourceActorId) || null : null;

    for (const target of packet.targets) {
        const targetActor = resolveTargetActor(target);
        if (!targetActor) {
            console.warn('Ilaris Alternative Actor Sheet | Zielactor konnte nicht aufgeloest werden', target);
            continue;
        }

        const responsibleOwner = getResponsibleOwner(targetActor);
        if (!responsibleOwner || responsibleOwner.id !== game.user.id) {
            continue;
        }

        await applyItemToTarget(sourceActor, targetActor, packet, target);
    }
}

function registerItemApplicationHandlers() {
    if (!itemApplicationHookRegistered) {
        Hooks.on(ITEM_APPLICATION_HOOK, packet => {
            handleItemApplicationPacket(packet).catch(error => {
                console.error(
                    'Ilaris Alternative Actor Sheet | Fehler beim Verarbeiten der Gegenstandsanwendung',
                    error
                );
            });
        });
        itemApplicationHookRegistered = true;
    }

    if (!itemApplicationSocketRegistered) {
        game.socket.on(`module.${MODULE_ID}`, packet => {
            if (!isItemApplicationPacket(packet) || packet.userId === game.user.id) {
                return;
            }

            Hooks.callAll(ITEM_APPLICATION_HOOK, packet);
        });
        itemApplicationSocketRegistered = true;
    }
}

async function broadcastItemApplication(payload) {
    const packet = {
        ...payload,
        type: ITEM_APPLICATION_SOCKET_TYPE,
        userId: game.user.id,
        timestamp: Date.now(),
    };

    Hooks.callAll(ITEM_APPLICATION_HOOK, packet);
    game.socket.emit(`module.${MODULE_ID}`, packet);
    return packet;
}

/**
 * Hook: Automatically add Fernkampfwaffe when Nahkampfwaffe with Fernkampfoption is added
 */
Hooks.on('createItem', (item, options, userId) => {
    if (!shouldHandleWeapon(item, options, userId, game.user)) return;
    addFernkampfoption(item, item.parent);
});

/**
 * Hook: Automatically delete linked weapon when one is deleted
 */
Hooks.on('deleteItem', (item, options, userId) => {
    // Skip if this deletion was triggered by linked weapon deletion (prevent infinite loop)
    if (options.linkedWeaponDeletion) {
        return;
    }

    // Only process items deleted from actors
    if (!item.parent || item.parent.documentName !== 'Actor') {
        return;
    }

    // Only process nahkampfwaffe or fernkampfwaffe
    if (item.type !== 'nahkampfwaffe' && item.type !== 'fernkampfwaffe') {
        return;
    }

    // Only process if user is owner of the actor
    const user = game.users.get(userId);
    if (!user || userId !== game.user.id || !item.parent.testUserPermission(user, 'OWNER')) {
        return;
    }

    // Fire and forget - don't await
    deleteLinkedWeapon(item, item.parent);
});

// Module initialization hook
Hooks.once('init', async function () {
    registerSkillActionSettings();
    registerEffectTimeAdvanceQuery();
    registerCraftingItemMetadata();
    game.settings.registerMenu(MODULE_ID, 'priceListImport', {
        name: 'Markdown-Preisliste importieren',
        label: 'Preisliste importieren',
        hint: 'Erstellt Gegenstände aus einer Markdown-Tabelle in einem Weltkompendium.',
        icon: 'fas fa-file-import',
        type: PriceListImport,
        restricted: true,
    });
    game.settings.register(MODULE_ID, 'googleSheetId', {
        name: 'Google-Sheet-ID für Gegenstände',
        hint: 'Die Tabelle für den Gegenstandsabgleich. Der Zugriff erfolgt lesend.',
        scope: 'world',
        config: false,
        type: String,
        default: '1lDk5iPP-m6NdXzzH44Cr8uKnxLj7fCCgIsOIMrCMqE0',
    });
    game.settings.registerMenu(MODULE_ID, 'googleSheetSync', {
        name: 'Google-Sheet-Gegenstände synchronisieren',
        label: 'Sheet-Abgleich öffnen',
        hint: 'Prüft Änderungen aus Google Sheets vor der Übernahme in ein Weltkompendium.',
        icon: 'fas fa-arrows-rotate',
        type: GoogleSheetSync,
        restricted: true,
    });
    console.log('Ilaris Alternative Actor Sheet | Initializing module');

    // Register module settings
    game.settings.register('ilaris-alternative-actor-sheet', 'ammunitionTracking', {
        name: 'Munitionsverwaltung aktivieren',
        hint: 'Aktiviert die automatische Munitionsverwaltung für Fernkampfwaffen mit den Eigenschaften Kugel, Pfeil oder Bolzen.',
        scope: 'world',
        config: true,
        type: Boolean,
        default: true,
    });

    game.settings.register('ilaris-alternative-actor-sheet', 'deepseekApiKey', {
        name: 'DeepSeek API Key',
        hint: 'API-Schlüssel für die KI-Kreaturen-Generierung. Wird für Anfragen an die DeepSeek API verwendet.',
        scope: 'world',
        config: true,
        type: String,
        default: '',
    });

    game.settings.register('ilaris-alternative-actor-sheet', 'vorteileCache', {
        name: 'Vorteile-Cache',
        hint: 'Gecachte Liste der kreaturrelevanten Vorteile für den KI-Prompt.',
        scope: 'world',
        config: false,
        type: String,
        default: '',
    });

    game.settings.registerMenu('ilaris-alternative-actor-sheet', 'vorteileCacheRefresh', {
        name: 'Vorteile-Cache aktualisieren',
        label: 'Vorteile-Cache aktualisieren',
        hint: 'Liste der kreaturrelevanten Vorteile aus dem Ilaris-Kompendium neu laden.',
        icon: 'fas fa-sync',
        type: VorteileCacheRefresh,
        restricted: true,
    });

    game.settings.register('ilaris-alternative-actor-sheet', 'massInitiativeFilterDefault', {
        name: 'NPC-Initiative: Filter standardmäßig aktiv',
        hint: 'Wenn aktiviert, zeigt der Massen-Initiative-Dialog standardmäßig nur unbearbeitete NPCs.',
        scope: 'world',
        config: true,
        type: Boolean,
        default: false,
        requiresReload: false,
    });

    game.settings.register('ilaris-alternative-actor-sheet', 'combatDockPosition', {
        name: 'Kampf-Dock: Position',
        hint: 'Wo das Kampf-Dock angezeigt wird. Jeder Nutzer kann seine eigene Einstellung wählen.',
        scope: 'client',
        config: true,
        type: String,
        choices: {
            'bottom': 'Unten',
            'top': 'Oben',
            'none': 'Ausgeblendet',
        },
        default: 'bottom',
        requiresReload: false,
    });

    game.settings.register('ilaris-alternative-actor-sheet', 'combatDockSize', {
        name: 'Kampf-Dock: Größe',
        hint: 'Kartengröße im Kampf-Dock. Klein spart Bildschirmplatz.',
        scope: 'client',
        config: true,
        type: String,
        choices: {
            'normal': 'Normal',
            'small': 'Klein',
        },
        default: 'normal',
        requiresReload: false,
    });

    // Register Handlebars helpers
    registerHandlebarsHelpers();

    // Preload Handlebars templates
    await foundry.applications.handlebars.loadTemplates([
        // Character sheet
        'modules/ilaris-alternative-actor-sheet/templates/sheets/character/alternative-actor-header.hbs',
        'modules/ilaris-alternative-actor-sheet/templates/sheets/character/alternative-actor-sidebar.hbs',
        // Character tabs
        'modules/ilaris-alternative-actor-sheet/templates/sheets/character/tabs/main-tab.hbs',
        'modules/ilaris-alternative-actor-sheet/templates/sheets/character/tabs/skills-tab.hbs',
        'modules/ilaris-alternative-actor-sheet/templates/sheets/character/tabs/kampf-tab.hbs',
        'modules/ilaris-alternative-actor-sheet/templates/sheets/character/tabs/items-tab.hbs',
        'modules/ilaris-alternative-actor-sheet/templates/sheets/character/tabs/spells-tab.hbs',
        'modules/ilaris-alternative-actor-sheet/templates/sheets/character/tabs/effects-tab.hbs',
        'modules/ilaris-alternative-actor-sheet/templates/sheets/character/tabs/biography-tab.hbs',
        // NPC/Creature sheet
        'modules/ilaris-alternative-actor-sheet/templates/sheets/npc/alternative-creature-sheet.hbs',
        // NPC/Creature tabs
        'modules/ilaris-alternative-actor-sheet/templates/sheets/npc/tabs/creature-kampf-tab.hbs',
        'modules/ilaris-alternative-actor-sheet/templates/sheets/npc/tabs/creature-allgemein-tab.hbs',
        // Components
        'modules/ilaris-alternative-actor-sheet/templates/components/energy-resources.hbs',
        'modules/ilaris-alternative-actor-sheet/templates/components/health-resources.hbs',
        'modules/ilaris-alternative-actor-sheet/templates/components/item-accordion.hbs',
        'modules/ilaris-alternative-actor-sheet/templates/components/favorites-component.hbs',
        'modules/ilaris-alternative-actor-sheet/templates/components/carrying.hbs',
        'modules/ilaris-alternative-actor-sheet/templates/components/supporting.hbs',
        'modules/ilaris-alternative-actor-sheet/templates/components/handcart.hbs',
        'modules/ilaris-alternative-actor-sheet/templates/components/effect-card.hbs',
        // Apps
        'modules/ilaris-alternative-actor-sheet/templates/apps/initiative-dialog.hbs',
        'modules/ilaris-alternative-actor-sheet/templates/apps/fertigkeit-dialog.hbs',
        'modules/ilaris-alternative-actor-sheet/templates/apps/item-apply-dialog.hbs',
        'modules/ilaris-alternative-actor-sheet/templates/apps/mass-initiative-dialog.hbs',
        'modules/ilaris-alternative-actor-sheet/templates/apps/ai-creature-dialog.hbs',
        // Combat Dock
        'modules/ilaris-alternative-actor-sheet/templates/apps/combat-dock.hbs',
        'modules/ilaris-alternative-actor-sheet/templates/components/combat-dock-card.hbs',
    ]);

    // Load component CSS files
    const accordionLink = document.createElement('link');
    accordionLink.rel = 'stylesheet';
    accordionLink.href = 'modules/ilaris-alternative-actor-sheet/styles/item-accordion.css';
    document.head.appendChild(accordionLink);

    const favoritesLink = document.createElement('link');
    favoritesLink.rel = 'stylesheet';
    favoritesLink.href = 'modules/ilaris-alternative-actor-sheet/styles/favorites-component.css';
    document.head.appendChild(favoritesLink);

    // Load creature sheet CSS
    const creatureLink = document.createElement('link');
    creatureLink.rel = 'stylesheet';
    creatureLink.href = 'modules/ilaris-alternative-actor-sheet/styles/creature-sheet.css';
    document.head.appendChild(creatureLink);

    // Register the alternative actor sheet for "held" type only
    foundry.documents.collections.Actors.registerSheet('Ilaris', IlarisAlternativeActorSheet, {
        types: ['held'],
        makeDefault: false,
        label: 'Alternative Actor Sheet',
    });

    // Register the alternative creature sheet for "kreatur" type only
    foundry.documents.collections.Actors.registerSheet('Ilaris', IlarisAlternativeCreatureSheet, {
        types: ['kreatur'],
        makeDefault: false,
        label: 'Alternative Creature Sheet',
    });

    console.log('Ilaris Alternative Actor Sheet | Module initialized successfully');
});

Hooks.once('ready', () => {
    registerItemApplicationHandlers();
    registerFertigkeitContextHooks();
});

/**
 * Initiative Dialog Manager
 * Handles opening initiative dialogs for combatants
 */
const InitiativeDialogManager = {
    /**
     * Open the appropriate initiative dialog
     * @param {Combat} combat - The combat instance
     * @param {Combatant|Combatant[]} combatants - The combatant(s) to process
     */
    async openDialog(combat, combatants) {
        const combatantArray = Array.isArray(combatants) ? combatants : [combatants];

        console.log('Ilaris Alternative Actor Sheet | Opening initiative dialogs for combatants:', combatantArray);

        // Separate PCs and NPCs
        const pcs = combatantArray.filter(c => c.actor?.hasPlayerOwner);
        const npcs = combatantArray.filter(c => !c.actor?.hasPlayerOwner);

        // Open PC dialogs (one per PC, for the owner — including GM)
        for (const pc of pcs) {
            if (pc.actor?.isOwner) {
                const dialog = new InitiativeDialog(pc);
                dialog.render(true);
            }
        }

        // Open NPC mass dialog for GM
        if (npcs.length > 0 && game.user.isGM) {
            const dialog = new MassInitiativeDialog(combat, npcs);
            dialog.render(true);
        }
    },

    /**
     * Check if a combatant needs initiative dialog
     * @param {Combatant} combatant
     * @returns {boolean}
     */
    needsDialog(combatant) {
        return combatant.initiative === null;
    },
};

/**
 * Combat Dock Manager
 * Singleton managing the CombatDockApp lifecycle.
 */
const CombatDockManager = {
    _instance: null,

    /**
     * Get or create the dock instance.
     * @returns {CombatDockApp|null}
     */
    _getInstance() {
        const position = game.settings.get('ilaris-alternative-actor-sheet', 'combatDockPosition');
        if (position === 'none') return null;

        if (!this._instance) {
            this._instance = new CombatDockApp();
        }
        return this._instance;
    },

    /**
     * Render the dock if combat is active and position is not "none".
     */
    async render() {
        if (!game.combat) return;

        const dock = this._getInstance();
        if (!dock) return;

        if (dock.rendered) {
            dock.render(false);
        } else {
            dock.render(true);
        }
    },

    /**
     * Close the dock and clear the instance.
     */
    async close() {
        if (this._instance) {
            await this._instance.close();
            this._instance = null;
        }
    },

    /**
     * Re-render the dock in-place.
     */
    async refresh() {
        const dock = this._getInstance();
        if (!dock) return;
        return dock.render(false);
    },

    /**
     * Scroll to current combatant.
     */
    scrollToCurrent() {
        if (this._instance) {
            this._instance._snapWindowToCurrent();
        }
    },
};

// Hook: Combat updates - Handle round changes and negative initiative checks
// Note: Using updateCombat instead of combatRound because:
// - combatRound only fires on the client that triggered the action
// - updateCombat fires on ALL connected clients (needed for dialog display)
Hooks.on('updateCombat', async (combat, updateData, options, userId) => {
    // Early exit if neither turn nor round changed
    if (!('turn' in updateData) && !('round' in updateData)) return;

    // Handle new round start
    if ('round' in updateData) {
        console.log(
            `Ilaris Alternative Actor Sheet | Combat update hook triggered on ${game.user.name} (isGM: ${game.user.isGM}) - Round: ${combat.round}`
        );

        // Only GM should update combatants to avoid permission errors
        if (game.user.isGM) {
            // Reset initiative to null for all combatants.
            // Locked combatants will reopen in LOCKED state via their persisted dialogState.
            const updates = [];
            for (const combatant of combat.combatants) {
                updates.push({
                    _id: combatant.id,
                    initiative: null,
                });
            }

            // Apply initiative resets
            if (updates.length > 0) {
                console.log(
                    'Ilaris Alternative Actor Sheet | Applying initiative resets for',
                    updates.length,
                    'combatants'
                );
                await combat.updateEmbeddedDocuments('Combatant', updates);
                console.log('Ilaris Alternative Actor Sheet | Initiative resets completed');
            }
        } else {
            console.log('Ilaris Alternative Actor Sheet | Non-GM client, skipping initiative reset');
        }

        // Auto-open dialogs on round change:
        // GM: only NPC mass dialog. Players: only their owned PC dialog.
        if (game.user.isGM) {
            const npcs = combat.combatants.contents.filter(c => !c.actor?.hasPlayerOwner);
            if (npcs.length > 0) {
                InitiativeDialogManager.openDialog(combat, npcs);
            }
        } else {
            for (const c of combat.combatants.contents) {
                if (c.actor?.hasPlayerOwner && c.actor?.isOwner) {
                    new InitiativeDialog(c).render(true);
                }
            }
        }
    }

    // Refresh combat dock on any turn or round change
    await CombatDockManager.refresh();
    if ('turn' in updateData) {
        CombatDockManager.scrollToCurrent();
    }
});

// Hook: Combat Start - Open dialogs for initial round
Hooks.on('combatStart', (combat, updateData) => {
    console.log('Ilaris Alternative Actor Sheet | Combat start hook triggered');

    // Same auto-open pattern as round change
    if (game.user.isGM) {
        const npcs = combat.combatants.contents.filter(c => !c.actor?.hasPlayerOwner);
        if (npcs.length > 0) {
            new MassInitiativeDialog(combat, npcs).render(true);
        }
    } else {
        for (const c of combat.combatants.contents) {
            if (c.actor?.hasPlayerOwner && c.actor?.isOwner) {
                new InitiativeDialog(c).render(true);
            }
        }
    }

    // Show combat dock
    CombatDockManager.render();
});

// Hook: Intercept initiative roll buttons via capture-phase event delegation.
// Using capture phase ensures our handler runs before Foundry's bubble-phase handlers.
Hooks.on('renderCombatTracker', (app, htmlDOM) => {
    // htmlDOM may be a jQuery object in some Foundry versions — get raw DOM element
    const rootEl = htmlDOM instanceof $ ? htmlDOM[0] : htmlDOM;
    if (!rootEl) return;

    // Remove previous listener if re-rendering
    if (rootEl._ilarisIniListener) {
        rootEl.removeEventListener('click', rootEl._ilarisIniListener, true);
    }

    const listener = (event) => {
        const btn = event.target.closest('[data-action="rollInitiative"]');
        if (!btn) return;

        const li = btn.closest('.combatant');
        const combatantId = li?.dataset?.combatantId;
        if (!combatantId) return;

        const combat = game.combat;
        if (!combat) return;

        const combatant = combat.combatants.get(combatantId);
        if (!combatant) return;

        // Stop Foundry's handlers from firing
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();

        // Check if initiative already set
        if (combatant.initiative !== null) {
            ui.notifications.info('Initiative wurde bereits angesagt. Lösche den INI-Wert um erneut zu würfeln.');
            return;
        }

        const actor = combatant.actor;
        if (!actor) return;

        // Open appropriate dialog based on combatant type
        if (!actor.hasPlayerOwner) {
            // NPC: open mass dialog for all NPCs (GM only)
            if (game.user.isGM) {
                const npcs = combat.combatants.contents.filter(c => !c.actor?.hasPlayerOwner);
                if (npcs.length > 0) {
                    new MassInitiativeDialog(combat, npcs).render(true);
                }
            }
        } else {
            // PC: open dialog only for this specific PC (owner or GM)
            if (actor.isOwner) {
                new InitiativeDialog(combatant).render(true);
            }
        }
    };

    rootEl.addEventListener('click', listener, true);
    rootEl._ilarisIniListener = listener;
});

// Hook: Turn-Index correction after combatant initiative update
Hooks.on('updateCombatant', async (combatant, updateData, options, userId) => {
    console.log('Ilaris Alternative Actor Sheet | Combatant update hook triggered', combatant.name, updateData);
    // Only proceed if initiative was updated
    if (!('initiative' in updateData)) return;

    // Only GM should handle this
    if (!game.user.isGM) return;

    const combat = combatant.parent;
    if (!combat || !combat.started) return;

    console.log('Ilaris Alternative Actor Sheet | Adjusting turn order after initiative update', combat);
    // Wait a tick to ensure combat.turns is fully updated and sorted
    await new Promise(resolve => setTimeout(resolve, 0));

    // The first combatant in turns array has highest initiative (Foundry sorts descending)
    // Set turn to index 0 (first position = highest initiative)
    if (combat.turns.length > 0 && combat.turn !== 0) {
        await combat.update({ turn: 0 });
    }

    // Refresh combat dock when initiative values change
    await CombatDockManager.refresh();
});

// Hook: Combat dock turn change — scroll to current combatant
Hooks.on('combatTurn', (combat, prior, current) => {
    CombatDockManager.scrollToCurrent();
});

// Hook: Combat dock cleanup when combat ends
Hooks.on('deleteCombat', (combat, options, userId) => {
    CombatDockManager.close();
});

// Hook: Render combat dock when combat tracker renders
Hooks.on('renderCombatTracker', (app, htmlDOM) => {
    // Show dock alongside the tracker
    CombatDockManager.render();
});

// Hook: Skip negative-initiative combatants (locked state, action delayed)
// Their turn is automatically skipped; they re-roll in the locked dialog next round.
Hooks.on('combatTurnChange', async (combat, prior, current) => {
    const currentCombatant = combat.combatants.get(current.combatantId);
    if (!currentCombatant) return;

    const actor = currentCombatant.actor;
    if (!actor) return;

    // Check if this combatant has negative initiative (locked state)
    if (currentCombatant.initiative === null || currentCombatant.initiative >= 0) return;

    // Check if movedAction flag is set
    const dialogState = actor.getFlag('ilaris-alternative-actor-sheet', 'dialogState');
    if (!dialogState?.movedAction) return;

    // Only handle on the owner's client
    if (!actor.testUserPermission(game.user, 'OWNER')) return;
    if (actor.type === 'held' && game.user.isGM) return;

    // Auto-skip: combatant with negative initiative doesn't get a turn this round.
    // Their action is locked and will be resolved next round via the locked dialog.
    ui.notifications.info(`${actor.name} hat negative Initiative — Aktion verzögert.`);
    await combat.nextTurn();
});

// Export for use in actor sheets
window.IlarisAlternativeActorSheet = window.IlarisAlternativeActorSheet || {};
window.IlarisAlternativeActorSheet.addEffectWithStacking = addEffectWithStacking;
window.IlarisAlternativeActorSheet.broadcastItemApplication = broadcastItemApplication;
window.IlarisAlternativeActorSheet.createItemApplicationPayload = createItemApplicationPayload;
window.IlarisAlternativeActorSheet.consumeInventoryItem = consumeInventoryItem;
window.IlarisAlternativeActorSheet.increaseEffectStack = increaseEffectStack;

// Hook: Handle ammunition consumption on ranged attack
Hooks.on('Ilaris.postAngriff', async (rollResult, dialog) => {
    // Only process ranged attacks on the new unified attack hook
    if (dialog?.attackType !== 'ranged') {
        return;
    }

    const actor = dialog?.actor ?? dialog?.sourceActor ?? dialog?.attacker ?? null;
    const item = dialog?.item ?? dialog?.weapon ?? dialog?.angriffsItem ?? null;

    if (!actor || !item) {
        console.warn('Ilaris Alternative Actor Sheet | Missing actor or item on Ilaris.postAngriff ranged hook', {
            hasActor: Boolean(actor),
            hasItem: Boolean(item),
        });
        return;
    }

    // Check if ammunition tracking is enabled
    if (!game.settings.get('ilaris-alternative-actor-sheet', 'ammunitionTracking')) {
        return;
    }

    const isHeld = actor.type === 'held';

    // Find ammunition property on weapon (for both held and kreatur)
    const ammoProperty = item.system.eigenschaften?.find(e => AMMUNITION_TYPES.includes(e.key));

    // Implement simple locking mechanism to prevent race conditions
    const lockFlag = actor.getFlag('ilaris-alternative-actor-sheet', 'processingAmmunition');
    if (lockFlag) {
        console.log('Ilaris Alternative Actor Sheet | Ammunition processing already in progress, skipping');
        return;
    }

    // Check if weapon is throwable and handle item pile creation
    if (isThrowableWeapon(item)) {
        // Validate token exists on canvas
        const activeTokens = actor.getActiveTokens();
        if (activeTokens.length === 0) {
            console.log('Ilaris Alternative Actor Sheet | No token on scene for thrown weapon, skipping');
            return;
        }

        const token = canvas.tokens.get(activeTokens[0].id);
        if (!token) {
            console.log('Ilaris Alternative Actor Sheet | Token not found on canvas, skipping');
            return;
        }

        // Fire and forget - create pile without awaiting
        createThrowableWeaponPile(actor, item, token);
        return;
    }

    try {
        await actor.setFlag('ilaris-alternative-actor-sheet', 'processingAmmunition', true);

        // Handle fumble (works for all actor types)
        if (rollResult.fumble === true) {
            const ammunitionType = ammoProperty?.key || null;
            const ammoToConsume = await handleFumble(rollResult, actor, item, ammunitionType, isHeld);

            // Only consume ammunition for "held" actors with ammunition property
            if (isHeld && ammoProperty && ammoToConsume > 0) {
                const consumed = await consumeAmmunition(actor, ammunitionType, ammoToConsume);
                if (!consumed) {
                    await showNoAmmunitionWarning(actor, item, ammunitionType);
                }
            }
        } else {
            // Normal (non-fumble) attack: only consume ammo for "held" actors with ammo property
            if (isHeld && ammoProperty) {
                const ammunitionType = ammoProperty.key;
                const consumed = await consumeAmmunition(actor, ammunitionType, 1);
                if (!consumed) {
                    await showNoAmmunitionWarning(actor, item, ammunitionType);
                }
            }
        }
    } catch (error) {
        console.error('Ilaris Alternative Actor Sheet | Error processing ammunition:', error);
    } finally {
        await actor.setFlag('ilaris-alternative-actor-sheet', 'processingAmmunition', false);
    }
});

// ==========================================
// Scene Control: Advance Time for All Actors
// ==========================================

/**
 * Hook: Add scene control button for advancing time on all actors
 */
Hooks.on('getSceneControlButtons', controls => {
    if (!controls.tokens) return;
    controls.tokens.tools['advance-time-all'] = {
        name: 'advance-time-all',
        title: 'Zeit vorrücken: Eine Effektrunde für die Szene außerhalb des Kampfes',
        icon: 'fa-solid fa-stopwatch',
        order: Object.keys(controls.tokens.tools).length,
        button: true,
        visible: game.user.isGM,
        onChange: async () => {
            try {
                notifyEffectTimeAdvance(await advanceEffectTimeForAllActors(), { scene: true });
            } catch (error) {
                console.error('Ilaris Alternative Actor Sheet | Error advancing time for all actors:', error);
                ui.notifications.error('Fehler beim Vorrücken der Zeit');
            }
        },
    };
});

// ==========================================
// AI Creature Generator: Actor Directory Button
// ==========================================

Hooks.on('renderActorDirectory', (app, html) => {
    if (!game.user.isGM) return;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'ai-creature-generator-btn';
    button.innerHTML = '<i class="fas fa-robot"></i> KI-Kreaturen-Generator';
    button.title = 'Kreaturen mit KI generieren';
    button.addEventListener('click', () => {
        new IlarisAlternativeAiCreatureDialog().render(true);
    });

    const headerActions = html.querySelector('.directory-header .header-actions');
    if (headerActions) {
        headerActions.appendChild(button);
    }
});
