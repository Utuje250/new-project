import React, { useState } from 'react'
import Login from './pages/Login'
import Items from './pages/Items'
import Sales from './pages/Sales'
import Report from './pages/Report'

export default function App(){
  const [user, setUser] = useState(null)
  const [page, setPage] = useState('login')

  if(!user) return <Login onLogin={()=>{setUser(true); setPage('items')}} />

  return (
    <div className="p-4">
      <header className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">SRMS Dashboard</h1>
          <p className="text-sm text-gray-600">Sales records management with items, sales, and daily reports.</p>
        </div>
        <button className="bg-red-600 text-white px-3 py-2 rounded" onClick={()=>{setUser(null); setPage('login')}}>Logout</button>
      </header>
      <nav className="mb-4 space-x-2">
        <button className="bg-slate-200 px-3 py-2 rounded" onClick={()=>setPage('items')}>Items</button>
        <button className="bg-slate-200 px-3 py-2 rounded" onClick={()=>setPage('sales')}>Sales</button>
        <button className="bg-slate-200 px-3 py-2 rounded" onClick={()=>setPage('report')}>Daily Report</button>
      </nav>
      <main>
        {page==='items' && <Items />}
        {page==='sales' && <Sales />}
        {page==='report' && <Report />}
      </main>
    </div>
  )
}
