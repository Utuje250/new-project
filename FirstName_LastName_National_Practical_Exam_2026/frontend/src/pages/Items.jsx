import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { API_BASE } from '../api'

export default function Items(){
  const [items, setItems] = useState([])
  const [form, setForm] = useState({ ItemName:'', Specification:'', UnitMeasure:'', Quantity:0, UnitPrice:0, TotalQuantity:0 })
  const [q, setQ] = useState('')

  const load = async ()=>{
    const res = await axios.get(`${API_BASE}/api/items`)
    setItems(res.data)
  }
  useEffect(()=>{ load() }, [])

  const submit = async e =>{
    e.preventDefault();
    await axios.post(`${API_BASE}/api/items`, form)
    setForm({ ItemName:'', Specification:'', UnitMeasure:'', Quantity:0, UnitPrice:0, TotalQuantity:0 })
    load()
  }

  const remove = async id =>{
    if(!confirm('Delete item?')) return
    await axios.delete(`${API_BASE}/api/items/${id}`)
    load()
  }

  const filtered = items.filter(it => it.ItemName.toLowerCase().includes(q.toLowerCase()) || (it.Specification||'').toLowerCase().includes(q.toLowerCase()))

  return (
    <div>
      <h3 className="text-lg mb-2">Items</h3>
      <form onSubmit={submit} className="mb-4 grid grid-cols-2 gap-2">
        <input placeholder="ItemName" value={form.ItemName} onChange={e=>setForm({...form, ItemName:e.target.value})} className="border p-2" />
        <input placeholder="Specification" value={form.Specification} onChange={e=>setForm({...form, Specification:e.target.value})} className="border p-2" />
        <input placeholder="UnitMeasure" value={form.UnitMeasure} onChange={e=>setForm({...form, UnitMeasure:e.target.value})} className="border p-2" />
        <input placeholder="Quantity" type="number" value={form.Quantity} onChange={e=>setForm({...form, Quantity:parseInt(e.target.value||0)})} className="border p-2" />
        <input placeholder="UnitPrice" type="number" value={form.UnitPrice} onChange={e=>setForm({...form, UnitPrice:parseFloat(e.target.value||0)})} className="border p-2" />
        <input placeholder="TotalQuantity" type="number" value={form.TotalQuantity} onChange={e=>setForm({...form, TotalQuantity:parseInt(e.target.value||0)})} className="border p-2" />
        <div className="col-span-2"><button className="bg-green-600 text-white px-4 py-2 rounded">Add Item</button></div>
      </form>

      <div className="mb-2 flex items-center">
        <input placeholder="Search items..." value={q} onChange={e=>setQ(e.target.value)} className="border p-2 mr-2" />
        <button onClick={load} className="bg-gray-200 px-3 py-1 rounded">Refresh</button>
      </div>

      <table className="w-full bg-white shadow rounded">
        <thead><tr><th className="p-2">Name</th><th>Spec</th><th>Unit</th><th>Qty</th><th>Price</th><th>Actions</th></tr></thead>
        <tbody>
          {filtered.map(it=> (
            <tr key={it.ItemID}><td className="p-2">{it.ItemName}</td><td>{it.Specification}</td><td>{it.UnitMeasure}</td><td>{it.Quantity}</td><td>{it.UnitPrice}</td><td><button className="text-red-600" onClick={()=>remove(it.ItemID)}>Delete</button></td></tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
