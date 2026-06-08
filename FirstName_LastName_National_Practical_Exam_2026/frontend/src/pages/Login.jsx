import React, { useState } from 'react'
import axios from 'axios'
import { API_BASE } from '../api'

export default function Login({ onLogin }){
  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('admin123')
  const [error, setError] = useState('')

  const submit = async e =>{
    e.preventDefault()
    setError('')
    try{
      await axios.post(`${API_BASE}/api/auth/login`, { username, password }, { withCredentials: true })
      onLogin()
    }catch(err){ 
      const message = err.response?.data?.error || 'Login failed. Please check your credentials.'
      setError(message)
      console.error('Login error:', err)
    }
  }

  return (
    <div className="max-w-md mx-auto mt-24 bg-white p-6 rounded shadow">
      <h2 className="text-xl mb-4">SRMS Login</h2>
      {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded mb-4">{error}</div>}
      <form onSubmit={submit}>
        <div className="mb-2">
          <label className="block">Username</label>
          <input className="border p-2 w-full" value={username} onChange={e=>setUsername(e.target.value)} />
        </div>
        <div className="mb-4">
          <label className="block">Password</label>
          <input type="password" className="border p-2 w-full" value={password} onChange={e=>setPassword(e.target.value)} />
        </div>
        <button className="bg-blue-600 text-white px-4 py-2 rounded">Login</button>
      </form>
    </div>
  )
}
