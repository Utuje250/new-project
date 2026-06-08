const express = require('express');
const pool = require('../db');

const router = express.Router();

// Create a sale with details
router.post('/', async (req, res) => {
  const { SaleDate, CustomerName, TotalPrice, details } = req.body;
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [saleRes] = await conn.query('INSERT INTO SRMS.Sales (SaleDate, CustomerName, TotalPrice) VALUES (?, ?, ?)', [SaleDate, CustomerName, TotalPrice]);
    const saleId = saleRes.insertId;
    for (const d of details || []) {
      await conn.query('INSERT INTO SRMS.SaleDetail (SaleID, ItemID, QuantitySold, SubTotalPrice) VALUES (?, ?, ?, ?)', [saleId, d.ItemID, d.QuantitySold, d.SubTotalPrice]);
      // optionally update item quantity
      await conn.query('UPDATE SRMS.Items SET Quantity = Quantity - ? WHERE ItemID = ?', [d.QuantitySold, d.ItemID]);
    }
    await conn.commit();
    res.json({ id: saleId });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally { conn.release(); }
});

// List sales
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM SRMS.Sales ORDER BY SaleDate DESC');
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Daily report
router.get('/report/daily', async (req, res) => {
  const date = req.query.date; // YYYY-MM-DD
  if (!date) return res.status(400).json({ error: 'date required as YYYY-MM-DD' });
  try {
    const [rows] = await pool.query(`SELECT s.SaleDate, i.ItemName, i.Specification, i.UnitMeasure, i.UnitPrice, sd.QuantitySold, sd.SubTotalPrice, s.TotalPrice FROM SRMS.Sales s JOIN SRMS.SaleDetail sd ON s.SaleID = sd.SaleID JOIN SRMS.Items i ON sd.ItemID = i.ItemID WHERE DATE(s.SaleDate) = ?`, [date]);
    const total = rows.reduce((a,b)=>a+(b.SubTotalPrice||0),0);
    res.json({ rows, total });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Get sale with details
router.get('/:id', async (req, res) => {
  try {
    const [sales] = await pool.query('SELECT * FROM SRMS.Sales WHERE SaleID = ?', [req.params.id]);
    const [details] = await pool.query('SELECT sd.*, i.ItemName, i.Specification, i.UnitMeasure, i.UnitPrice FROM SRMS.SaleDetail sd JOIN SRMS.Items i ON sd.ItemID = i.ItemID WHERE sd.SaleID = ?', [req.params.id]);
    res.json({ sale: sales[0], details });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
