const url = 'https://docs.google.com/spreadsheets/d/1XjJElXGkTaho1UMMB63c0xmiEqFL2JwrUdK8T01I0DY/gviz/tq?tqx=out:csv';
fetch(url).then(r => r.text()).then(text => {
  const parseCSV = (text) => {
    const rows = [];
    let currentRow = [];
    let currentValue = '';
    let inQuotes = false;
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      const nextChar = text[i + 1];
      if (char === '"') {
        if (inQuotes && nextChar === '"') { currentValue += '"'; i++; } else { inQuotes = !inQuotes; }
      } else if (char === ',' && !inQuotes) { currentRow.push(currentValue.trim()); currentValue = ''; }
      else if ((char === '\n' || char === '\r') && !inQuotes) {
        if (char === '\r' && nextChar === '\n') i++;
        currentRow.push(currentValue.trim()); rows.push(currentRow); currentRow = []; currentValue = '';
      } else { currentValue += char; }
    }
    if (currentValue || currentRow.length > 0) { currentRow.push(currentValue.trim()); rows.push(currentRow); }
    return rows;
  };
  const rows = parseCSV(text);
  rows.forEach((r, i) => {
    if (r[21] && r[21].toLowerCase().includes('salary')) {
      console.log('Row ' + i + ', Col V (21):', r[21]);
    }
  });
});
