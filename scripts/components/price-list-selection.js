export function setSelection(rows, checked) {
    for (const row of rows) if (!row.disabled) row.checked = checked;
}

export function syncSelection(master, rows) {
    if (!master) return;
    const eligible = Array.from(rows).filter(row => !row.disabled);
    const selected = eligible.filter(row => row.checked).length;
    master.disabled = eligible.length === 0;
    master.checked = eligible.length > 0 && selected === eligible.length;
    master.indeterminate = selected > 0 && selected < eligible.length;
}
