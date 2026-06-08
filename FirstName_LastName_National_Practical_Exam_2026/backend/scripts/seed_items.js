(async () => {
  try {
    const items = [
      { ItemName: 'Pencil', Specification: 'HB', UnitMeasure: 'pcs', Quantity: 100, UnitPrice: 0.5, TotalQuantity: 100 },
      { ItemName: 'Notebook', Specification: 'A4 100pp', UnitMeasure: 'pcs', Quantity: 50, UnitPrice: 1.5, TotalQuantity: 50 }
    ];
    for (const it of items) {
      const res = await fetch('http://localhost:5000/api/items', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(it)
      });
      const body = await res.json().catch(()=>null);
      console.log('POST', it.ItemName, res.status, body);
    }
  } catch (e) { console.error('SEED ERR', e.message); process.exit(1); }
})();
