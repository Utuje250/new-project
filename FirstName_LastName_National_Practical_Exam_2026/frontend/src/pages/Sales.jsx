import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { API_BASE } from '../api'

export default function Sales(){
  const [items, setItems] = useState([])
  const [cart, setCart] = useState([])
  const [customer, setCustomer] = useState('Walk-in')
  const [sales, setSales] = useState([])
  const [details, setDetails] = useState(null)

  useEffect(()=>{ axios.get(`${API_BASE}/api/items`).then(r=>setItems(r.data)); loadSales() }, [])

  const loadSales = async ()=>{ const r = await axios.get(`${API_BASE}/api/sales`); setSales(r.data) }

  const addItem = (item)=>{
    setCart([...cart, { ItemID: item.ItemID, ItemName: item.ItemName, QuantitySold:1, UnitPrice: item.UnitPrice, SubTotalPrice: item.UnitPrice }])
  }

  const changeQty = (idx, q)=>{
    const c = [...cart]; c[idx].QuantitySold = q; c[idx].SubTotalPrice = c[idx].UnitPrice * q; setCart(c);
  }

  const submit = async ()=>{
    const TotalPrice = cart.reduce((a,b)=>a+b.SubTotalPrice,0)
    await axios.post(`${API_BASE}/api/sales`, { SaleDate: new Date(), CustomerName: customer, TotalPrice, details: cart }, { withCredentials: true })
    alert('Sale saved')
    setCart([])
    loadSales()
  }

  const view = async id =>{
    const r = await axios.get(`${API_BASE}/api/sales/${id}`)
    setDetails(r.data)
  }

  return (
    <div>
      <h3 className="text-lg mb-2">Create Sale</h3>
      <div className="grid grid-cols-3 gap-4">
        <div>
          <h4>Items</h4>
          <ul>
            {items.map(it=> <li key={it.ItemID}><button className="text-blue-600" onClick={()=>addItem(it)}>{it.ItemName} ({it.Quantity})</button></li>)}
          </ul>
        </div>
        <div className="col-span-2">
          <h4>Cart</h4>
          <table className="w-full">
            <thead><tr><th>Name</th><th>Qty</th><th>Subtotal</th></tr></thead>
            <tbody>
              {cart.map((c, i)=> (
                <tr key={i}><td>{c.ItemName}</td><td><input type="number" value={c.QuantitySold} onChange={e=>changeQty(i, parseInt(e.target.value||0))} className="border p-1 w-20"/></td><td>{c.SubTotalPrice}</td></tr>
              ))}
            </tbody>
          </table>
          <div className="mt-2">
            <input value={customer} onChange={e=>setCustomer(e.target.value)} className="border p-2 mr-2" />
            <button className="bg-blue-600 text-white px-3 py-1 rounded" onClick={submit}>Save Sale</button>
          </div>
        </div>
      </div>

      <hr className="my-4" />
      <h4 className="mb-2">Recent Sales</h4>
      <table className="w-full bg-white">
        <thead><tr><th>Date</th><th>Customer</th><th>Total</th><th>Actions</th></tr></thead>
        <tbody>
          {sales.map(s=> (
            <tr key={s.SaleID}><td>{new Date(s.SaleDate).toLocaleString()}</td><td>{s.CustomerName}</td><td>{s.TotalPrice}</td><td><button className="text-blue-600" onClick={()=>view(s.SaleID)}>View</button></td></tr>
          ))}
        </tbody>
      </table>

      {details && (
        <div className="mt-4 bg-white p-3 shadow">
          <h5>Sale Details</h5>
          <div>Customer: {details.sale.CustomerName} - Date: {new Date(details.sale.SaleDate).toLocaleString()}</div>
          <table className="w-full mt-2"><thead><tr><th>Item</th><th>Qty</th><th>Sub</th></tr></thead>
            <tbody>{details.details.map(d=> <tr key={d.SaleDetailID}><td>{d.ItemName}</td><td>{d.QuantitySold}</td><td>{d.SubTotalPrice}</td></tr>)}</tbody>
          </table>
          <div className="mt-2"><button onClick={()=>setDetails(null)} className="bg-gray-200 px-2 py-1">Close</button></div>
        </div>
      )}
    </div>
  )
}
