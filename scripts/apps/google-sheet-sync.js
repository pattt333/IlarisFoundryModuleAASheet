import { fetchSheets, buildPlan, applyPlan } from '../components/google-sheet-sync.js';

const MODULE_ID = 'ilaris-alternative-actor-sheet';
const { ApplicationV2, HandlebarsApplicationMixin, DialogV2 } = foundry.applications.api;

function isWritableWorldPack(pack) {
    return (
        pack?.documentName === 'Item' &&
        !pack.locked &&
        (pack.metadata?.packageType === 'world' || pack.metadata?.package === 'world')
    );
}

function getSheetId(value) {
    const text = String(value ?? '').trim();
    const urlMatch = /^https:\/\/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9_-]+)(?:\/|\?|$)/.exec(text);
    const id = urlMatch ? urlMatch[1] : text;
    if (!/^[a-zA-Z0-9_-]+$/.test(id)) throw new Error('Bitte eine gültige Google-Sheet-ID oder URL angeben.');
    return id;
}

export class GoogleSheetSync extends HandlebarsApplicationMixin(ApplicationV2) {
    static DEFAULT_OPTIONS = {
        id: 'iaas-google-sheet-sync',
        classes: ['iaas-google-sheet-sync'],
        window: { title: 'Google-Sheet-Gegenstände synchronisieren', resizable: true },
        position: { width: 1000, height: 760 },
        actions: { preview: GoogleSheetSync.onPreview, apply: GoogleSheetSync.onApply },
    };

    static PARTS = {
        main: {
            template: 'modules/ilaris-alternative-actor-sheet/templates/apps/google-sheet-sync.hbs',
            scrollable: ['.iaas-sync-list'],
        },
    };

    constructor(options = {}) {
        super(options);
        this.sheetInput = game.settings.get(MODULE_ID, 'googleSheetId');
        this.selectedPack = '';
        this.plan = null;
        this.planSheetId = '';
        this.planPack = '';
        this.selected = new Set();
        this.result = null;
        this.busy = false;
    }

    async _prepareContext(options) {
        const context = await super._prepareContext(options);
        const packs = Array.from(game.packs).filter(isWritableWorldPack);
        const labels = {
            create: 'Neu',
            update: 'Geändert',
            delete: 'Nicht mehr vorhanden',
            conflict: 'Konflikt',
            unchanged: 'Unverändert',
        };
        return {
            ...context,
            sheetInput: this.sheetInput,
            packs: packs.map(pack => ({
                id: pack.collection,
                label: pack.title,
                selected: pack.collection === this.selectedPack,
            })),
            rows: this.plan?.rows.map(row => ({
                ...row,
                statusLabel: labels[row.status] ?? row.status,
                selectable: ['create', 'update', 'delete'].includes(row.status),
                selected: this.selected.has(row.id),
                delete: row.status === 'delete',
            })),
            hasPlan: Boolean(this.plan),
            busy: this.busy,
            result: this.result,
        };
    }

    _onRender(context, options) {
        super._onRender(context, options);
        this.element.querySelector('[data-sheet]')?.addEventListener('change', event => {
            this.sheetInput = event.currentTarget.value;
            this.plan = null;
            this.selected.clear();
            this.render();
        });
        this.element.querySelector('[data-pack]')?.addEventListener('change', event => {
            this.selectedPack = event.currentTarget.value;
            this.plan = null;
            this.selected.clear();
            this.render();
        });
        this.element.querySelectorAll('[data-sync-row]').forEach(input => {
            input.addEventListener('change', event => {
                if (event.currentTarget.checked) this.selected.add(event.currentTarget.value);
                else this.selected.delete(event.currentTarget.value);
            });
        });
    }

    static async onPreview() {
        if (!game.user.isGM) return ui.notifications.error('Nur die Spielleitung darf synchronisieren.');
        if (this.busy) return;
        this.sheetInput = this.element.querySelector('[data-sheet]')?.value ?? '';
        this.selectedPack = this.element.querySelector('[data-pack]')?.value ?? '';
        this.plan = null;
        this.result = null;
        this.selected.clear();
        this.busy = true;
        await this.render();
        try {
            const sheetId = getSheetId(this.sheetInput);
            const pack = game.packs.get(this.selectedPack);
            if (!isWritableWorldPack(pack)) throw new Error('Bitte ein entsperrtes Welt-Item-Kompendium auswählen.');
            const [source, documents] = await Promise.all([fetchSheets(sheetId), pack.getDocuments()]);
            if (!game.user.isGM || !isWritableWorldPack(pack))
                throw new Error('Berechtigung oder Kompendiumsperre geändert.');
            this.plan = { ...buildPlan(source.sheetId, source.rows, documents), snapshot: source.snapshot };
            this.planSheetId = source.sheetId;
            this.planPack = pack.collection;
            this.selected = new Set(
                this.plan.rows.filter(row => ['create', 'update'].includes(row.status)).map(row => row.id)
            );
            await game.settings.set(MODULE_ID, 'googleSheetId', sheetId);
        } catch (error) {
            this.plan = null;
            ui.notifications.error(`Sheet-Vorschau nicht möglich: ${error.message}`);
        } finally {
            this.busy = false;
            await this.render();
        }
    }

    static async onApply() {
        if (!game.user.isGM) return ui.notifications.error('Nur die Spielleitung darf synchronisieren.');
        if (this.busy || !this.plan) return;
        const selected = this.plan.rows.filter(row => this.selected.has(row.id));
        if (!selected.length) return ui.notifications.warn('Bitte mindestens eine Änderung auswählen.');
        const deleteCount = selected.filter(row => row.status === 'delete').length;
        this.busy = true;
        await this.render();
        try {
            const confirmed = await DialogV2.confirm({
                window: { title: 'Synchronisation bestätigen' },
                content: `<p>${selected.length} ausgewählte Änderungen anwenden? Davon werden ${deleteCount} Gegenstände aus dem Kompendium gelöscht. Charakterkopien bleiben unverändert.</p>`,
            });
            if (!confirmed || !game.user.isGM) return;
            const pack = game.packs.get(this.planPack);
            if (!isWritableWorldPack(pack) || this.planPack !== this.selectedPack) {
                this.plan = null;
                throw new Error('Das Zielkompendium ist nicht mehr verfügbar oder wurde geändert.');
            }
            this.result = await applyPlan({
                user: game.user,
                pack,
                plan: this.plan,
                selected: selected.map(row => row.id),
                fetchCurrent: () => fetchSheets(this.planSheetId),
                create: data => Item.implementation.create(data, { pack: pack.collection }),
            });
            this.plan = null;
            this.selected.clear();
        } catch (error) {
            this.plan = null;
            this.selected.clear();
            ui.notifications.error(`Synchronisation fehlgeschlagen: ${error.message}. Bitte erneut prüfen.`);
        } finally {
            this.busy = false;
            await this.render();
        }
    }
}
