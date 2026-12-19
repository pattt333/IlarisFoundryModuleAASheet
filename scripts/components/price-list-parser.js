function cells(line) {
    return line
        .trim()
        .replace(/^\|/, '')
        .replace(/\|$/, '')
        .split(/(?<!\\)\|/)
        .map(x => x.trim().replace(/\\\|/g, '|'));
}

export function parsePrice(text) {
    const match = String(text)
        .trim()
        .match(/^(\d+(?:[.,]\d+)?)\s*S$/i);
    return match ? Number(match[1].replace(',', '.')) : null;
}

export function parsePriceList(source) {
    // Preserve newline positions while stripping untrusted comments.
    const clean = String(source).replace(/<!--[\s\S]*?-->/g, value => value.replace(/[^\n]/g, ' '));
    const lines = clean.split(/\r?\n/);
    const headings = [];
    const tables = [];
    for (let i = 0; i < lines.length; i++) {
        const heading = lines[i].match(/^\s*(#{1,6})\s+(.+?)\s*$/);
        if (heading) {
            headings.length = heading[1].length - 1;
            headings.push(heading[2]);
            continue;
        }
        if (!lines[i].trim().startsWith('|') || !lines[i + 1]?.trim().startsWith('|')) continue;
        const headers = cells(lines[i]);
        const separator = cells(lines[i + 1]);
        if (headers.length !== separator.length || !separator.every(cell => /^:?-{3,}:?$/.test(cell))) continue;
        const plainHeaders = headers.map(header => header.replace(/[*_\x60]/g, '').trim());
        const nameIndex = plainHeaders.findIndex(h =>
            /^(gegenstand|material|name|ware|artikel|waffe|rüstung|kleidungsstück|stein|metall|werkstoff|gift|tier|instrument|fahrzeug|schiff\/boot|munition|gericht|getränk|nahrungsmittel|kraut\/produkt|stoff)$/i.test(
                h
            )
        );
        const priceIndex = plainHeaders.findIndex(h => /^preis(?:\s*\(.*\)|\s+je\s+.+)?$/i.test(h));
        const quantityIndex = plainHeaders.findIndex(h => /^(menge|anzahl|einheit)$/i.test(h));
        const kIndex = plainHeaders.findIndex(h => /^(k|k-wert)$/i.test(h));
        const category = headings.at(-1) || '';
        const weaponType = /^nahkampfwaffen$/i.test(category)
            ? 'nahkampfwaffe'
            : /^fernkampfwaffen$/i.test(category)
              ? 'fernkampfwaffe'
              : null;
        const excluded =
            /^(nahkampfwaffen|fernkampfwaffen|improvisierte waffen\b|rüstung|rüstungen|rüstungsteile|helme)/i.test(
                category
            );
        const supported = nameIndex >= 0 && priceIndex >= 0;
        const table = {
            id: `table-${i + 1}`,
            line: i + 1,
            category,
            weaponType,
            excluded,
            headings: [...headings],
            headers,
            supported,
            rows: [],
            warnings: [],
        };
        i += 2;
        for (; i < lines.length && lines[i].trim().startsWith('|'); i++) {
            const values = cells(lines[i]);
            if (values.length !== headers.length) {
                table.warnings.push(`Zeile ${i + 1}: abweichende Spaltenzahl`);
                continue;
            }
            if (supported)
                table.rows.push({
                    id: `row-${i + 1}`,
                    line: i + 1,
                    name: values[nameIndex],
                    weaponType,
                    kValue:
                        kIndex >= 0 && /^[+-]?\d+(?:[.,]\d+)?$/.test(values[kIndex])
                            ? Number(values[kIndex].replace(',', '.'))
                            : null,
                    kText: kIndex >= 0 ? values[kIndex] : '',
                    priceText: values[priceIndex],
                    price:
                        (quantityIndex >= 0 && values[quantityIndex]) ||
                        plainHeaders[priceIndex].toLowerCase() !== 'preis'
                            ? null
                            : parsePrice(values[priceIndex]),
                    columns: Object.fromEntries(headers.map((h, n) => [h, values[n]])),
                });
        }
        if (!supported) table.warnings.push('Tabellenformat nicht unterstützt');
        tables.push(table);
        i--;
    }
    return tables;
}
