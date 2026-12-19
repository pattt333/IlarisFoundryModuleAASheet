export const CRAFTING_MODULE_ID = 'ilaris-alternative-actor-sheet';
export const CRAFTING_FLAG = 'crafting';
export const CRAFTING_WEAPON_TYPES = ['nahkampfwaffe', 'fernkampfwaffe'];

function optionalNumber(value, label, quality = false) {
    if (value === undefined || value === null || String(value).trim() === '') return null;
    const text = String(value).trim().replace(',', '.');
    if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(text)) throw new Error(`${label}: Ungültiger Wert.`);
    const number = Number(text);
    if (!Number.isFinite(number) || (quality && (!Number.isInteger(number) || number < 0 || number > 5)))
        throw new Error(`${label}: Ungültiger Wert.`);
    return number;
}

/** Validate editable fields while preserving source-price metadata and future keys. */
export function normalizeCraftingMetadata(value = {}, itemType) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Ungültige Gegenstandsmetadaten.');
    const result = { ...value };
    result.category = String(value.category ?? '').trim();
    result.material = String(value.material ?? '').trim();
    result.materialQuality = optionalNumber(value.materialQuality, 'Materialqualität', true);
    result.itemQuality = optionalNumber(value.itemQuality, 'Gegenstandsqualität', true);
    const kValue = optionalNumber(value.kValue, 'K-Wert');
    if (kValue !== null && !CRAFTING_WEAPON_TYPES.includes(itemType))
        throw new Error('K-Wert ist nur für Waffen zulässig.');
    result.kValue = kValue;
    return result;
}

export function canEditCraftingMetadata(item, user) {
    return Boolean(item && user && item.canUserModify(user, 'update'));
}

export function craftingMetadataForItem(item) {
    const value = item?.getFlag?.(CRAFTING_MODULE_ID, CRAFTING_FLAG);
    return value && typeof value === 'object' && !Array.isArray(value) ? { ...value } : {};
}

/** Attach controls to the existing Ilaris Item sheet without replacing it. */
export function registerCraftingItemMetadata() {
    Hooks.on('renderApplicationV2', (app, element) => {
        const item = app.document;
        if (
            item?.documentName !== 'Item' ||
            !['gegenstand', 'nahkampfwaffe', 'fernkampfwaffe', 'ruestung'].includes(item.type)
        )
            return;
        const root = element.querySelector('.sheet-content') ?? element;
        const container = document.createElement('div');
        root.querySelector('.iaas-crafting-host')?.remove();
        container.className = 'iaas-crafting-host';
        root.appendChild(container);
        const data = craftingMetadataForItem(item);
        const editable = Boolean(app.isEditable && canEditCraftingMetadata(item, game.user));
        foundry.applications.handlebars
            .renderTemplate('modules/ilaris-alternative-actor-sheet/templates/components/crafting-item-metadata.hbs', {
                data,
                editable,
                weapon: CRAFTING_WEAPON_TYPES.includes(item.type),
            })
            .then(html => {
                if (!element.contains(container)) return;
                container.innerHTML = html;
                container.querySelector('[data-crafting-save]')?.addEventListener('click', async () => {
                    if (!app.isEditable || !canEditCraftingMetadata(item, game.user)) {
                        ui.notifications.warn('Keine Berechtigung, diesen Gegenstand zu bearbeiten.');
                        return;
                    }
                    try {
                        const fields = Object.fromEntries(
                            Array.from(container.querySelectorAll('[data-crafting]'), input => [
                                input.dataset.crafting,
                                input.value,
                            ])
                        );
                        const metadata = normalizeCraftingMetadata(
                            { ...craftingMetadataForItem(item), ...fields },
                            item.type
                        );
                        await item.setFlag(CRAFTING_MODULE_ID, CRAFTING_FLAG, metadata);
                        ui.notifications.info('Gegenstandsdaten gespeichert.');
                    } catch (error) {
                        ui.notifications.error(`Gegenstandsdaten konnten nicht gespeichert werden: ${error.message}`);
                    }
                });
            })
            .catch(error => console.error('IAAS | Gegenstandsdaten konnten nicht angezeigt werden:', error));
    });
}
