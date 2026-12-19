import { parsePriceList } from '../components/price-list-parser.js';
import { importRows } from '../components/price-list-import.js';
import { CRAFTING_MODULE_ID, CRAFTING_FLAG } from '../components/crafting-item-metadata.js';
import { planWeaponUpdates, applyWeaponUpdates } from '../components/weapon-price-sync.js';
import { setSelection, syncSelection } from '../components/price-list-selection.js';

const { ApplicationV2, HandlebarsApplicationMixin, DialogV2 } = foundry.applications.api;
const PATH = 'modules/ilaris-alternative-actor-sheet/templates/apps/price-list-import.hbs';

export class PriceListImport extends HandlebarsApplicationMixin(ApplicationV2) {
    static DEFAULT_OPTIONS = {
        id: 'iaas-price-list-import',
        window: { title: 'Markdown-Preisliste importieren', resizable: true },
        position: { width: 900, height: 760 },
        actions: {
            import: PriceListImport.onImport,
            planWeapons: PriceListImport.onPlanWeapons,
            updateWeapons: PriceListImport.onUpdateWeapons,
        },
    };

    static PARTS = { main: { template: PATH, scrollable: ['.iaas-import-list'] } };

    constructor(options = {}) {
        super(options);
        this.tables = [];
        this.fileName = '';
        this.result = null;
        this.selectedPack = '';
        this.weaponPlan = null;
        this.weaponResult = null;
        this.itemSelection = new Set();
    }

    async _prepareContext(options) {
        const context = await super._prepareContext(options);
        const packs = Array.from(game.packs).filter(
            pack =>
                pack.documentName === 'Item' &&
                !pack.locked &&
                (pack.metadata.packageType === 'world' || pack.metadata.package === 'world')
        );
        const pack = game.packs.get(this.selectedPack);
        let known = new Set();
        if (pack && packs.includes(pack)) {
            const index = await pack.getIndex({ fields: ['name', 'type'] });
            known = new Set(Array.from(index, entry => JSON.stringify([entry.name, entry.type])));
        }
        return {
            ...context,
            fileName: this.fileName,
            createNew: this.selectedPack === '__new__',
            packs: packs.map(entry => ({
                id: entry.collection,
                label: entry.title,
                selected: entry.collection === this.selectedPack,
            })),
            tables: this.tables.map(table => ({
                ...table,
                rows: table.rows.map(row => ({
                    ...row,
                    selected: this.itemSelection.has(row.id),
                    duplicate: known.has(JSON.stringify([row.name, 'gegenstand'])),
                })),
            })),
            result: this.result,
            weaponPlan: this.weaponPlan && {
                ...this.weaponPlan,
                rows: this.weaponPlan.rows.map(row => ({
                    ...row,
                    ready: row.status === 'ready',
                    oldPriceLabel: row.oldPrice ?? '–',
                    newPriceLabel: row.price ?? 'unverändert',
                    oldKLabel: row.oldK ?? '–',
                    newKLabel: row.kValue ?? (row.kText ? 'ungültig – unverändert' : 'unverändert'),
                })),
            },
            weaponResult: this.weaponResult,
        };
    }

    _onRender(context, options) {
        super._onRender(context, options);
        this.element.querySelector('[data-file]')?.addEventListener('change', async event => {
            if (!game.user.isGM) return;
            const file = event.currentTarget.files?.[0];
            if (!file) return;
            try {
                if (file.size > 5 * 1024 * 1024) throw new Error('Die Datei darf höchstens 5 MB groß sein.');
                this.tables = parsePriceList(await file.text());
                this.itemSelection.clear();
                this.weaponPlan = null;
                this.weaponResult = null;
                this.fileName = file.name;
                this.result = null;
                await this.render();
            } catch (error) {
                ui.notifications.error(`Preisliste konnte nicht gelesen werden: ${error.message}`);
            }
        });
        this.element.querySelector('[data-pack]')?.addEventListener('change', async event => {
            this.selectedPack = event.currentTarget.value;
            await this.render();
        });
        const element = this.element;
        const syncItems = () => {
            syncSelection(element.querySelector('[data-select-all-items]'), element.querySelectorAll('[data-row]'));
            element
                .querySelectorAll('[data-select-table]')
                .forEach(control =>
                    syncSelection(control, control.closest('[data-table]').querySelectorAll('[data-row]'))
                );
        };
        const syncWeapons = () =>
            syncSelection(
                element.querySelector('[data-select-all-weapons]'),
                element.querySelectorAll('[data-weapon-row]')
            );
        this.selectionController?.abort();
        this.selectionController = new AbortController();
        element.addEventListener(
            'change',
            event => {
                const target = event.target;
                if (target.matches('[data-select-all-items]'))
                    setSelection(element.querySelectorAll('[data-row]'), target.checked);
                if (target.matches('[data-select-table]'))
                    setSelection(target.closest('[data-table]').querySelectorAll('[data-row]'), target.checked);
                if (target.matches('[data-select-all-items], [data-select-table], [data-row]')) {
                    this.itemSelection = new Set(
                        Array.from(element.querySelectorAll('[data-row]:checked'), input => input.value)
                    );
                    syncItems();
                }
                if (target.matches('[data-select-all-weapons]'))
                    setSelection(element.querySelectorAll('[data-weapon-row]'), target.checked);
                if (target.matches('[data-select-all-weapons], [data-weapon-row]')) syncWeapons();
            },
            { signal: this.selectionController.signal }
        );
        syncItems();
        syncWeapons();
    }

    static async onImport() {
        if (!game.user.isGM) return ui.notifications.error('Nur die Spielleitung darf importieren.');
        const selected = new Set(Array.from(this.element.querySelectorAll('[data-row]:checked'), input => input.value));
        if (!selected.size) return ui.notifications.warn('Bitte mindestens einen Eintrag auswählen.');
        const createNew = this.selectedPack === '__new__';
        const packName = this.element.querySelector('[data-new-pack]')?.value.trim();
        if (!this.selectedPack || (createNew && !packName))
            return ui.notifications.warn('Bitte ein Zielkompendium auswählen.');
        const confirmed = await DialogV2.confirm({
            window: { title: 'Import bestätigen' },
            content: `<p>${selected.size} ausgewählte Einträge importieren? Bestehende Einträge werden nicht überschrieben.</p>`,
        });
        if (!confirmed || !game.user.isGM) return;
        try {
            let pack = game.packs.get(this.selectedPack);
            if (createNew) {
                const name = `iaas-preisliste-${foundry.utils.randomID(8).toLowerCase()}`;
                pack = await foundry.documents.collections.CompendiumCollection.createCompendium({
                    name,
                    label: packName,
                    type: 'Item',
                    package: 'world',
                    system: game.system.id,
                });
                this.selectedPack = pack.collection;
            }
            const rows = this.tables
                .filter(table => !table.excluded)
                .flatMap(table =>
                    table.rows.map(row => ({
                        selected: selected.has(row.id),
                        name: row.name,
                        type: 'gegenstand',
                        system: row.price === null ? {} : { preis: row.price },
                        flags: {
                            [CRAFTING_MODULE_ID]: {
                                [CRAFTING_FLAG]: {
                                    category: table.category,
                                    originalPrice: row.priceText,
                                    priceStatus: row.price === null ? 'unspecified' : 'fixed',
                                    sourceColumns: row.columns,
                                },
                            },
                        },
                    }))
                );
            const allowDuplicates = this.element.querySelector('[data-duplicates]')?.checked ?? false;
            this.result = await importRows({
                user: game.user,
                pack,
                rows,
                allowDuplicates,
                create: data => Item.implementation.create(data, { pack: pack.collection }),
            });
            this.itemSelection.clear();
            await this.render();
        } catch (error) {
            ui.notifications.error(`Import fehlgeschlagen: ${error.message}`);
        }
    }

    static async onPlanWeapons() {
        if (!game.user.isGM) return ui.notifications.error('Nur die Spielleitung darf Waffen abgleichen.');
        try {
            const rows = this.tables.filter(table => table.weaponType).flatMap(table => table.rows);
            if (!rows.length) return ui.notifications.warn('Keine Nah- oder Fernkampfwaffentabellen gefunden.');
            this.weaponPlan = await planWeaponUpdates(rows, game.settings.get('Ilaris', 'waffenPacks'), game.packs);
            this.weaponResult = null;
            await this.render();
        } catch (error) {
            ui.notifications.error(`Waffenabgleich nicht möglich: ${error.message}`);
        }
    }

    static async onUpdateWeapons() {
        if (!game.user.isGM || !this.weaponPlan) return;
        const selected = new Set(
            Array.from(this.element.querySelectorAll('[data-weapon-row]:checked'), input => input.value)
        );
        const rows = this.weaponPlan.rows.filter(row => row.status === 'ready' && selected.has(row.id));
        if (!rows.length) return ui.notifications.warn('Bitte eindeutige Waffen zum Aktualisieren auswählen.');
        const confirmed = await DialogV2.confirm({
            window: { title: 'Waffen aktualisieren' },
            content: `<p>Preis und/oder K-Wert für ${rows.length} ausgewählte Waffen ändern?</p>`,
        });
        if (!confirmed || !game.user.isGM) return;
        this.weaponResult = await applyWeaponUpdates(rows, game.user, game.packs, () =>
            game.settings.get('Ilaris', 'waffenPacks')
        );
        this.weaponPlan = null;
        await this.render();
    }
}
