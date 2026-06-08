const db = require('../db');
(async () => {
  try {
    await db.init();
    const [res] = await db.query('INSERT INTO Items (ItemName, Quantity, UnitPrice, TotalQuantity) VALUES (?, ?, ?, ?)', ['DebugItem', 1, 2.5, 1]);
    console.log('INSERT RES', res);
  } catch (e) {
    console.error('ERR STACK', e.stack || e);
  }
})();
