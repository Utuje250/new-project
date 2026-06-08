const express = require('express');
const pool = require('../db');

const router = express.Router();

// list
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM SRMS.Items');
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// create
router.post('/', async (req, res) => {
  const { ItemName, Specification, UnitMeasure, Quantity, UnitPrice, TotalQuantity } = req.body;
  try {
    const [result] = await pool.query('INSERT INTO SRMS.Items (ItemName, Specification, UnitMeasure, Quantity, UnitPrice, TotalQuantity) VALUES (?, ?, ?, ?, ?, ?)', [ItemName, Specification, UnitMeasure, Quantity, UnitPrice, TotalQuantity]);
    res.json({ id: result.insertId });
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

// update
router.put('/:id', async (req, res) => {
  const id = req.params.id;
  try {
    if (pool.useSqlite && pool.useSqlite()) {
      const keys = Object.keys(req.body);
      const cols = keys.map(k => `${k} = ?`).join(', ');
      const params = keys.map(k => req.body[k]);
      params.push(id);
      const sql = `UPDATE SRMS.Items SET ${cols} WHERE ItemID = ?`;
      console.log('SQL-UPDATE', sql, params);
      await pool.query(sql, params);
    } else {
      await pool.query('UPDATE SRMS.Items SET ? WHERE ItemID = ?', [req.body, id]);
    }
    res.json({ ok: true });
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

// delete
router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM SRMS.Items WHERE ItemID = ?', [req.params.id]);
    res.json({ ok: true });
  } catch (err) { console.error(err); res.status(500).json({ error: err.message }); }
});

module.exports = router;
