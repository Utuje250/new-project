const db = require('../db');
(async () => {
  try {
    await db.init();
    const sql = 'INSERT INTO SRMS.Items (ItemName, Specification, UnitMeasure, Quantity, UnitPrice, TotalQuantity) VALUES (?, ?, ?, ?, ?, ?)';
    const params = ['SRMSItem', 'Spec', 'pcs', 10, 1.2, 10];
    const [result] = await db.query(sql, params);
    console.log('SRMS INSERT RES', result);
  } catch (e) { console.error('ERR', e.stack || e); }
})();
