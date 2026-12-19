import { consumeInventoryItem } from '../utilities.js';
import {
    claimPostedRoll,
    CONTEXT_LABELS,
    DEFAULT_DIFFICULTY,
    getDifficulty,
    getSelectedSituationIds,
    resolveSkillAction,
    SKILL_ACTION_KEYS,
    shouldGatherMaterial,
} from './fertigkeit-dialog-logic.js';
import { getNativeSkillSituations, getSkillActionMapping } from './skill-action-settings.js';

const { DialogV2 } = foundry.applications.api;
const TEMPLATE = 'modules/ilaris-alternative-actor-sheet/templates/apps/fertigkeit-dialog.hbs';
const THEME_CLASS = 'iaas-fertigkeit-dialog';
const DEFAULT_USED_ITEM_ID = 'none';
const MATERIAL_ITEM_NAME_PATTERN = /(zutat|material)/i;
const contexts = new WeakMap();

export async function attachFertigkeitContext(dialog) {
    if (contexts.has(dialog)) return;
    const context = new FertigkeitContext(dialog);
    contexts.set(dialog, context);
    try {
        await context.mount();
        if (context.nativeSituations && typeof dialog._updateSituationVisibility === 'function') {
            const updateVisibility = dialog._updateSituationVisibility.bind(dialog);
            dialog._updateSituationVisibility = () => {
                updateVisibility();
                context.syncDifficulty();
            };
        }
        const execute = dialog._executeRoll.bind(dialog);
        // Ilaris reads success_val after awaiting Schips updates. Keep the target stable for that roll.
        dialog._executeRoll = async () => {
            if (context.rolling) return;
            context.syncDifficulty();
            if (context.actionConflict) {
                ui.notifications.warn('Wähle für diese Probe nur eine zugeordnete Fertigkeitsaktion.');
                return;
            }
            context.rollSnapshot = context.snapshot();
            context.rolling = true;
            try {
                await execute();
            } finally {
                context.rolling = false;
                context.rollSnapshot = null;
                context.syncDifficulty();
            }
        };
    } catch (error) {
        contexts.delete(dialog);
        reportContextError(error);
    }
}

export function registerFertigkeitContextHooks() {
    Hooks.on('renderFertigkeitDialog', (dialog, element, _context, options) => {
        if (options?.parts?.length && !options.parts.includes('settings')) return;
        const context = contexts.get(dialog);
        if (context) void context.mount(element).catch(reportContextError);
    });
    Hooks.on('Ilaris.preSkillRoll', (dialog, payload) => contexts.get(dialog)?.capture(payload));
    Hooks.on('Ilaris.postSkillRoll', (dialog, payload) => {
        const context = contexts.get(dialog);
        if (context) void context.applyResult(payload).catch(reportContextError);
    });
}

function reportContextError(error) {
    console.error('Ilaris Alternative Actor Sheet | Fertigkeitsprobe', error);
    ui.notifications.error('Die Zusatzaktion der Fertigkeitsprobe konnte nicht verarbeitet werden.');
}

class FertigkeitContext {
    constructor(dialog) {
        this.dialog = dialog;
        this.actor = dialog.actor;
        this.dialogId = dialog.dialogId;
        this.usageContext = 'none';
        this.difficultyValue = DEFAULT_DIFFICULTY;
        this.usedItemId = DEFAULT_USED_ITEM_ID;
        this.pending = new WeakMap();
        this.processedIds = new Set();
        this.inventoryWork = Promise.resolve();
        this.rolling = false;
        this.nativeSituations = false;
        this.actionConflict = false;
    }

    async mount(element = this.dialog.element) {
        const anchor = element?.querySelector(`#rollMode-${this.dialogId}`);
        const column = anchor?.closest('.left-column');
        if (!column) throw new Error('Ilaris skill dialog settings were not found.');
        element.classList.add(THEME_CLASS);
        if (column.querySelector('[data-iaas-skill-context]')) return;

        this.nativeSituations = Boolean(
            getNativeSkillSituations() && typeof this.dialog._updateSituationVisibility === 'function'
        );
        const html = await foundry.applications.handlebars.renderTemplate(TEMPLATE, {
            dialogId: this.dialogId,
            nativeSituations: this.nativeSituations,
            usageContexts: CONTEXT_LABELS,
            usedItems: Object.fromEntries(this._getUsedItemOptions().map(item => [item.value, item.label])),
        });
        if (!element.contains(column) || column.querySelector('[data-iaas-skill-context]')) return;
        column.insertAdjacentHTML('beforeend', html);
        const panel = column.querySelector('[data-iaas-skill-context]');
        const usage = panel.querySelector('[data-usage-context]');
        const item = panel.querySelector('[data-used-item]');
        const value = panel.querySelector('[data-difficulty]');
        if (usage) usage.value = this.usageContext;
        item.value = this.usedItemId;
        if (!item.value) {
            this.usedItemId = DEFAULT_USED_ITEM_ID;
            item.value = DEFAULT_USED_ITEM_ID;
        }

        this.syncDifficulty();

        if (this.nativeSituations) {
            column.addEventListener('change', event => {
                if (event.target.matches('[data-skill-situation]')) this.syncDifficulty();
            });
            column.addEventListener('click', event => {
                if (event.target.closest('[data-clear-situation-group]')) this.syncDifficulty();
            });
        }
        usage?.addEventListener('change', () => {
            this.setUsageContext(usage.value);
            this.syncDifficulty();
            anchor.dispatchEvent(new Event('input'));
        });
        value.addEventListener('input', () => {
            this.difficultyValue = value.value;
            this.syncDifficulty();
            anchor.dispatchEvent(new Event('input'));
        });
        item.addEventListener('change', () => {
            this.usedItemId = item.value;
        });
    }

    setUsageContext(key) {
        if (key !== this.usageContext) this.difficultyValue = DEFAULT_DIFFICULTY;
        this.usageContext = key;
    }

    syncDifficulty() {
        const element = this.dialog.element;
        if (this.nativeSituations && element) {
            const situations = getNativeSkillSituations() ?? [];
            const mapping = getSkillActionMapping();
            const mappedIds = new Set(SKILL_ACTION_KEYS.map(key => mapping[key]));
            for (const row of element.querySelectorAll('[data-skill-situation-row]')) {
                if (mappedIds.has(row.dataset.skillSituationRow)) row.hidden = false;
            }
            if (this.rolling) return;
            const selectedIds = getSelectedSituationIds(element);
            this.dialog.situations = selectedIds;
            const action = resolveSkillAction(mapping, situations, selectedIds);
            this.setUsageContext(action.key);
            this.actionConflict = action.conflict;
        }
        if (this.rolling) return;
        const difficulty = getDifficulty(this.usageContext, this.difficultyValue);
        this.dialog.success_val = difficulty.effectiveValue;
        const input = element?.querySelector('[data-iaas-skill-context] [data-difficulty]');
        if (!input) return;
        input.closest('label').hidden = !difficulty.active;
        input.readOnly = difficulty.fixed;
        const displayValue = String(difficulty.fixed ? difficulty.effectiveValue : this.difficultyValue);
        if (input.value !== displayValue) input.value = displayValue;
        element.querySelector('[data-iaas-skill-action-conflict]').hidden = !this.actionConflict;
    }

    snapshot() {
        return {
            usageContext: { key: this.usageContext, label: CONTEXT_LABELS[this.usageContext] },
            usedItem: this._getSelectedUsedItemData(),
            difficulty: getDifficulty(this.usageContext, this.difficultyValue),
        };
    }

    capture(payload) {
        if (payload.modifiers && this.rollSnapshot) this.pending.set(payload.modifiers, this.rollSnapshot);
    }

    async applyResult(payload) {
        const snapshot = this.pending.get(payload.modifiers);
        if (!snapshot || !claimPostedRoll(payload, this.processedIds)) return;
        this.pending.delete(payload.modifiers);
        const { usageContext, usedItem, difficulty } = snapshot;
        Hooks.callAll('ilaris-alternative-actor-sheet.fertigkeitDialogRolled', {
            actor: this.actor,
            probeType: payload.probeType,
            fertigkeitKey: payload.fertigkeitKey,
            fertigkeitName: payload.fertigkeitName,
            usageContext,
            usedItem,
            difficulty: difficulty.active
                ? { active: true, fixed: difficulty.fixed, value: difficulty.effectiveValue }
                : null,
            formula: payload.formula,
            rollMode: payload.messageMode,
        });
        const consume = this.inventoryWork.then(() => this._consumeSelectedUsedItem(usedItem));
        this.inventoryWork = consume.catch(() => {});
        await consume;
        await this._handleMaterialGatheringSuccess(payload.rollResult, usageContext);
    }

    _getUsedItemOptions() {
        return this.actor.items
            .filter(item => item.type === 'gegenstand')
            .map(item => {
                const quantity = Number(item.system.quantity ?? 0);

                return {
                    value: item.id,
                    name: item.name,
                    quantity: Number.isFinite(quantity) ? quantity : 0,
                    label: `${item.name} (${Number.isFinite(quantity) ? quantity : 0})`,
                };
            })
            .sort((left, right) => left.name.localeCompare(right.name, 'de', { sensitivity: 'base' }));
    }

    _getSelectedUsedItemData() {
        const selectedItemId = this.usedItemId || DEFAULT_USED_ITEM_ID;

        if (selectedItemId === DEFAULT_USED_ITEM_ID) {
            return null;
        }

        const select = this.dialog.element?.querySelector(`#used-item-${this.dialogId}`);
        const selectedOption = select?.selectedOptions?.[0] || null;
        const actorItem = this.actor.items.get(selectedItemId) || null;
        const selectedLabel = selectedOption?.textContent?.trim() || actorItem?.name || 'Unbekannter Gegenstand';
        const quantity = Number(actorItem?.system.quantity ?? 0);

        return {
            id: selectedItemId,
            name: actorItem?.name || selectedLabel,
            label: selectedLabel,
            quantity: Number.isFinite(quantity) ? quantity : 0,
            available: Boolean(actorItem),
        };
    }

    async _consumeSelectedUsedItem(usedItem) {
        if (!usedItem?.id) {
            return null;
        }

        const actorItem = this.actor.items.get(usedItem.id);
        if (!actorItem) {
            globalThis.ui.notifications.warn(`Der gewählte Gegenstand "${usedItem.name}" ist nicht mehr im Inventar.`);
            return { status: 'missing' };
        }

        const result = await consumeInventoryItem(this.actor, usedItem.id, 1);

        if (result.status === 'removed-empty') {
            globalThis.ui.notifications.warn(
                `Der gewählte Gegenstand "${actorItem.name}" hatte keine Menge mehr und wurde entfernt.`
            );
            return result;
        }

        return result;
    }

    _isWorldItemPack(pack) {
        if (!pack) {
            return false;
        }

        const packageType = pack.metadata?.packageType;
        const packageName = pack.metadata?.packageName;

        return packageType === 'world' || packageName === game.world?.id || pack.collection?.startsWith('world.');
    }

    _isValidMaterialItem(item) {
        return item?.type === 'gegenstand' && MATERIAL_ITEM_NAME_PATTERN.test(item.name || '');
    }

    async _getMaterialItemCandidates() {
        const worldItems = game.items
            .filter(item => this._isValidMaterialItem(item))
            .map(item => ({
                id: `world:${item.id}`,
                name: item.name,
                img: item.img,
                sourceLabel: 'Welt-Item',
                sourceType: 'world',
                documentId: item.id,
            }));

        const worldPackCandidates = [];

        for (const pack of game.packs) {
            if (!this._isWorldItemPack(pack)) {
                continue;
            }

            if (pack.documentName !== 'Item' && pack.metadata?.type !== 'Item') {
                continue;
            }

            const index = await pack.getIndex({ fields: ['name', 'type', 'img'] });
            for (const entry of index) {
                if (!this._isValidMaterialItem(entry)) {
                    continue;
                }

                worldPackCandidates.push({
                    id: `compendium:${pack.collection}:${entry._id}`,
                    name: entry.name,
                    img: entry.img,
                    sourceLabel: pack.metadata?.label || pack.title || pack.collection,
                    sourceType: 'compendium',
                    packId: pack.collection,
                    documentId: entry._id,
                });
            }
        }

        return [...worldItems, ...worldPackCandidates].sort((left, right) => {
            const nameCompare = left.name.localeCompare(right.name, 'de', { sensitivity: 'base' });
            if (nameCompare !== 0) {
                return nameCompare;
            }

            return left.sourceLabel.localeCompare(right.sourceLabel, 'de', { sensitivity: 'base' });
        });
    }

    async _promptMaterialItemSelection(candidates) {
        if (!candidates.length) {
            return null;
        }

        const content = await foundry.applications.handlebars.renderTemplate(TEMPLATE, {
            materialSelection: true,
            dialogId: this.dialogId,
            materials: Object.fromEntries(
                candidates.map(candidate => [candidate.id, `${candidate.name} (${candidate.sourceLabel})`])
            ),
        });
        const result = await DialogV2.wait({
            window: { title: 'Gegenstand wählen' },
            content,
            buttons: [
                {
                    action: 'confirm',
                    label: 'Hinzufügen',
                    icon: 'fas fa-check',
                    default: true,
                    callback: (event, button) => button.form.elements.selectedMaterial.value || null,
                },
                {
                    action: 'cancel',
                    label: 'Abbrechen',
                    icon: 'fas fa-times',
                },
            ],
            rejectClose: false,
        });

        return candidates.find(candidate => candidate.id === result) || null;
    }

    async _getMaterialSourceDocument(candidate) {
        if (!candidate) {
            return null;
        }

        if (candidate.sourceType === 'world') {
            return game.items.get(candidate.documentId) || null;
        }

        if (candidate.sourceType === 'compendium') {
            const pack = game.packs.get(candidate.packId);
            if (!pack) {
                return null;
            }

            return pack.getDocument(candidate.documentId);
        }

        return null;
    }

    async _addMaterialItemToActor(candidate) {
        const sourceDocument = await this._getMaterialSourceDocument(candidate);
        if (!sourceDocument) {
            globalThis.ui.notifications.warn('Gegenstand konnte nicht gefunden werden.');
            return null;
        }

        const createdItems = await this.actor.createEmbeddedDocuments('Item', [sourceDocument.toObject()]);
        return createdItems[0] || null;
    }

    async _handleMaterialGatheringSuccess(rollResult, usageContext) {
        if (!shouldGatherMaterial(usageContext.key, rollResult)) {
            return;
        }

        const candidates = await this._getMaterialItemCandidates();
        if (!candidates.length) {
            globalThis.ui.notifications.info(
                'Keine passenden Zutaten oder Materialien in Welt oder Welt-Kompendien gefunden.'
            );
            return;
        }

        const selectedCandidate = await this._promptMaterialItemSelection(candidates);
        if (!selectedCandidate) {
            return;
        }

        const createdItem = await this._addMaterialItemToActor(selectedCandidate);
        if (!createdItem) {
            return;
        }

        createdItem.sheet?.render(true);
    }
}
