import test from 'node:test';
import assert from 'node:assert/strict';
import { parsePriceList } from '../price-list-parser.js';

test('parses headings, comments, decimal prices, ranges and extra columns', () => {
    const data = parsePriceList(
        '<!--\n## Fake\n-->\n## Material\n| Material | Preis | Menge |\n|---|---|---|\n| Holz | 0,1 S | 1 |\n| Codex | 30–75 S pro Band | 2 |'
    );
    assert.equal(data.length, 1);
    assert.equal(data[0].category, 'Material');
    assert.equal(data[0].rows[0].price, null);
    assert.equal(data[0].rows[0].line, 7);
    assert.equal(data[0].rows[1].price, null);
    assert.equal(data[0].rows[1].columns.Menge, '2');
});

test('recognizes bold category-specific headers and preserves price qualifiers', () => {
    const [table] = parsePriceList(
        '## Kräuter\n| **Kraut/Produkt** | **Art** | **Preis** |\n|---|---|---|\n| Aloe | Salbe | 2 S |'
    );
    assert.equal(table.supported, true);
    assert.equal(table.rows[0].name, 'Aloe');
    assert.equal(table.rows[0].columns['**Art**'], 'Salbe');
    assert.equal(table.rows[0].price, 2);
});

test('reports unsupported tables without making items', () => {
    const [table] = parsePriceList('## Regeln\n| Ergebnis | Folge |\n|---|---|\n| Erfolg | Gut |');
    assert.equal(table.supported, false);
    assert.equal(table.rows.length, 0);
});

test('marks weapons and armor as excluded and parses optional decimal K values', () => {
    const tables = parsePriceList(
        '## Nahkampfwaffen\n| Waffe | Preis | K-Wert |\n|---|---|---|\n| Axt | 4 S | 10,5 |\n## Rüstungen\n| Rüstung | Preis |\n|---|---|\n| Leder | 4 S |\n## Waffenzubehör\n| Gegenstand | Preis |\n|---|---|\n| Scheide | 1 S |'
    );
    assert.equal(tables[0].weaponType, 'nahkampfwaffe');
    assert.equal(tables[0].rows[0].kValue, 10.5);
    assert.equal(tables[0].excluded, true);
    assert.equal(tables[1].excluded, true);
    assert.equal(tables[2].excluded, false);
});
