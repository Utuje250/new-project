const db = require('../db');
(async()=>{
  try{
    await db.init();
    const body = { Quantity: 120 };
    const keys = Object.keys(body);
    const cols = keys.map(k=>`${k} = ?`).join(', ');
    const params = keys.map(k=>body[k]); params.push(9);
    const sql = `UPDATE SRMS.Items SET ${cols} WHERE ItemID = ?`;
    console.log('SQL', sql, 'PARAMS', params);
    const [res] = await db.query(sql, params);
    console.log('RES', res);
  }catch(e){ console.error('ERR', e.stack || e); }
})();
