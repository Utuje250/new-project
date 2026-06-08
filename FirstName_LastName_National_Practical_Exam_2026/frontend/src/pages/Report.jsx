import React, { useState } from 'react'
import axios from 'axios'
import { API_BASE } from '../api'

export default function Report(){
  const [date, setDate] = useState(new Date().toISOString().slice(0,10))
  const [rows, setRows] = useState([])
  const [total, setTotal] = useState(0)

  const load = async ()=>{
    const res = await axios.get(`${API_BASE}/api/sales/report/daily?date=${date}`)
    setRows(res.data.rows)
    setTotal(res.data.total)
  }

  return (
    <div>
      <h3 className="text-lg mb-2">Daily Sales Report</h3>
      <div className="mb-2">
        <input type="date" value={date} onChange={e=>setDate(e.target.value)} className="border p-2" />
        <button className="ml-2 bg-blue-600 text-white px-3 py-1 rounded" onClick={load}>Load</button>
      </div>
      <table className="w-full bg-white">
        <thead><tr><th>SaleDate</th><th>Item</th><th>Spec</th><th>Unit</th><th>UnitPrice</th><th>Qty</th><th>SubTotal</th></tr></thead>
        <tbody>
          {rows.map((r,i)=> (
            <tr key={i}><td>{new Date(r.SaleDate).toLocaleString()}</td><td>{r.ItemName}</td><td>{r.Specification}</td><td>{r.UnitMeasure}</td><td>{r.UnitPrice}</td><td>{r.QuantitySold}</td><td>{r.SubTotalPrice}</td></tr>
          ))}
        </tbody>
      </table>
      <div className="mt-2 font-bold">Total: {total}</div>
    </div>
  )
}
