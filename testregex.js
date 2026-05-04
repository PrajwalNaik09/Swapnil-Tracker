const rows = [
  "April Budget",
  "Groceries 2k",
  "Travel 1k",
  "Food 1.5k",
  "Random Text",
  "May Budget",
  "Rent 10k"
];

let currentBudgetMonth = '';
const newBudgetRows = [];

rows.forEach(uCol => {
  if (uCol.toLowerCase().endsWith('budget')) {
    const monthPart = uCol.substring(0, uCol.toLowerCase().indexOf('budget')).trim();
    if (monthPart) {
        currentBudgetMonth = `${monthPart} 2026`; 
    }
  } else if (currentBudgetMonth) {
    const match = uCol.match(/^(.+?)\s+([\d.]+k?)$/i);
    if (match) {
      const category = match[1].trim();
      let amountStr = match[2].toLowerCase();
      let amount = 0;
      if (amountStr.endsWith('k')) {
        amount = parseFloat(amountStr.replace('k', '')) * 1000;
      } else {
        amount = parseFloat(amountStr);
      }
      if (!isNaN(amount)) {
        newBudgetRows.push({
          category,
          amount,
          month: currentBudgetMonth
        });
      }
    }
  }
});

console.log(newBudgetRows);
