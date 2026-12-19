import * as ilarisSituations from '../../../../systems/Ilaris/scripts/effects/utils/ilaris-roll-situations.js';
import { CONTEXT_LABELS, SKILL_ACTION_KEYS } from './fertigkeit-dialog-logic.js';

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;
const MODULE_ID = 'ilaris-alternative-actor-sheet';
const SETTING = 'skillActionSituations';

export function getSkillActionMapping() {
    return game.settings.get(MODULE_ID, SETTING) ?? {};
}

export function getNativeSkillSituations() {
    if (!game.settings.settings.has('Ilaris.rollSituations')) return null;
    return ilarisSituations.getConfiguredIlarisSituations?.() ?? null;
}

export function registerSkillActionSettings() {
    game.settings.register(MODULE_ID, SETTING, {
        scope: 'world',
        config: false,
        type: Object,
        default: {},
    });
    game.settings.registerMenu(MODULE_ID, SETTING, {
        name: 'Fertigkeitsaktionen zuordnen',
        label: 'Situationen zuordnen',
        hint: 'Verbindet Ilaris-Situationen mit Schwierigkeit und Materialgewinn im alternativen Fertigkeitsdialog.',
        icon: 'fas fa-list-check',
        type: SkillActionSettings,
        restricted: true,
    });
}

class SkillActionSettings extends HandlebarsApplicationMixin(ApplicationV2) {
    static DEFAULT_OPTIONS = {
        tag: 'form',
        window: { title: 'Fertigkeitsaktionen zuordnen' },
        position: { width: 520, height: 'auto' },
        form: { handler: SkillActionSettings.#onSubmit, closeOnSubmit: false },
    };

    static PARTS = {
        form: { template: 'modules/ilaris-alternative-actor-sheet/templates/apps/skill-action-settings.hbs' },
    };

    async _prepareContext(options) {
        const context = await super._prepareContext(options);
        const situations = getNativeSkillSituations();
        if (!situations) return { ...context, supported: false };

        const mapping = getSkillActionMapping();
        const choices = situations.map(({ id, label, category }) => ({
            value: id,
            label: category ? `${label} (${category})` : label,
        }));
        return {
            ...context,
            supported: true,
            rows: SKILL_ACTION_KEYS.map(key => {
                const selected = mapping[key] || '';
                const missing = selected && !choices.some(option => option.value === selected);
                return {
                    key,
                    label: CONTEXT_LABELS[key],
                    selected,
                    choices: missing
                        ? [...choices, { value: selected, label: `Fehlende Situation (${selected})` }]
                        : choices,
                };
            }),
        };
    }

    static async #onSubmit(_event, _form, formData) {
        const situations = getNativeSkillSituations();
        if (!game.user.isGM || !situations) return;
        const available = new Set(situations.map(situation => situation.id));
        const previous = getSkillActionMapping();
        const mapping = {};
        const assigned = new Set();
        for (const key of SKILL_ACTION_KEYS) {
            const id = String(formData.object[key] ?? '');
            if (!id) continue;
            if (assigned.has(id)) {
                ui.notifications.warn('Jede Ilaris-Situation darf nur einer Aktion zugeordnet sein.');
                return;
            }
            if (!available.has(id) && previous[key] !== id) {
                ui.notifications.warn('Diese Ilaris-Situation ist nicht mehr verfügbar.');
                return;
            }
            assigned.add(id);
            mapping[key] = id;
        }
        await game.settings.set(MODULE_ID, SETTING, mapping);
        await this.close();
    }
}
