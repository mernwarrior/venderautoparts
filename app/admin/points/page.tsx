'use client'

import { useCallback, useEffect, useState } from 'react'

interface RequestItem { _id: string; amount: number; status: string; createdAt: string; userId?: { name: string; email: string; phone?: string; address?: string; city?: string; pincode?: string } }
export default function PointsAdminPage() {
  const [items, setItems] = useState<RequestItem[]>([])
  const [loading, setLoading] = useState(true)
  const load = useCallback(async () => { const r = await fetch('/api/rewards/withdrawals'); const d = await r.json(); setItems(d.withdrawals || []); setLoading(false) }, [])
  useEffect(() => { load() }, [load])
  const decide = async (id: string, decision: 'approved'|'rejected') => { const r = await fetch(`/api/admin/withdrawals/${id}`, { method:'PATCH', headers:{'Content-Type':'application/json'}, body:JSON.stringify({decision}) }); const d = await r.json(); if(!r.ok) { alert(d.message); return } await load() }
  return <div><h1 className="text-3xl font-bold text-primary-dark mb-8">Points & Withdrawal Requests</h1>{loading ? <p>Loading...</p> : items.length === 0 ? <div className="bg-white rounded shadow p-8 text-center">No withdrawal requests yet</div> : <div className="bg-white rounded shadow overflow-x-auto"><table className="w-full text-left"><thead className="bg-gray-50"><tr><th className="p-4">Mechanic</th><th className="p-4">Amount</th><th className="p-4">Requested</th><th className="p-4">Status</th><th className="p-4">Action</th></tr></thead><tbody>{items.map(x=><tr className="border-t" key={x._id}><td className="p-4">{x.userId?.name}<br/><span className="text-sm text-gray-500">{x.userId?.email}</span><br/><span className="text-sm text-gray-600">Phone: {x.userId?.phone || "Not provided"}</span>{x.userId?.address && <><br/><span className="text-sm text-gray-600">Address: {x.userId.address}{x.userId.city ? `, ${x.userId.city}` : ""}{x.userId.pincode ? ` - ${x.userId.pincode}` : ""}</span></>}</td><td className="p-4">₹{x.amount}</td><td className="p-4">{new Date(x.createdAt).toLocaleDateString()}</td><td className="p-4 font-bold capitalize text-amber-700">{x.status}</td><td className="p-4">{x.status==='pending' && <div className="flex gap-2"><button onClick={()=>decide(x._id,'approved')} className="rounded-lg bg-green-600 px-3 py-2 text-sm font-semibold text-white hover:bg-green-700">Approve</button><button onClick={()=>decide(x._id,'rejected')} className="rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700">Reject</button></div>}</td></tr>)}</tbody></table></div>}</div>
}
