'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/components/context/AuthContext'
import { useToast } from '@/components/context/ToastContext'

declare global { interface Window { BarcodeDetector?: new (options?: { formats?: string[] }) => { detect: (source: ImageBitmapSource) => Promise<Array<{ rawValue: string }>> } } }

export default function RewardsPage() {
  const { user, loading, refreshUser } = useAuth()
  const { showToast } = useToast()
  const router = useRouter()
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [code, setCode] = useState('')
  const [message, setMessage] = useState('')
  const [earnedReward, setEarnedReward] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)
  const [withdrawAmount, setWithdrawAmount] = useState('')
  const [withdrawals, setWithdrawals] = useState<Array<{_id:string; amount:number; status:string; createdAt:string}>>([])

  useEffect(() => { if (!loading && !user) router.replace('/login'); if (user && user.userType !== 'mechanic' && user.role !== 'admin') router.replace('/dashboard') }, [user, loading, router])
  useEffect(() => { fetch('/api/rewards/withdrawals').then(r => r.json()).then(d => setWithdrawals(d.withdrawals || [])) }, [])
  useEffect(() => () => streamRef.current?.getTracks().forEach(track => track.stop()), [])

  const redeem = async (value = code) => {
    setBusy(true); setMessage('')
    try {
      const res = await fetch('/api/rewards/scan', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ code: value }) })
      const data = await res.json(); setMessage(res.ok ? '' : data.message)
      if (res.ok) { setCode(''); setEarnedReward(Number(data.rewardAmount) || 0); await refreshUser() }
    } catch { setMessage('Could not redeem this code') } finally { setBusy(false) }
  }
  const startCamera = async () => {
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setMessage('Camera access is unavailable. Open this page using HTTPS or localhost and allow camera permission.')
        return
      }
      streamRef.current?.getTracks().forEach(track => track.stop())
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false }); streamRef.current = stream
      if (videoRef.current) videoRef.current.srcObject = stream
      await videoRef.current?.play()
      if (!window.BarcodeDetector) {
        setMessage('Camera is open, but QR scanning is not supported by this browser. Use a QR-capable browser or enter the code manually.')
        return
      }
      const detector = new window.BarcodeDetector({ formats: ['qr_code'] })
      const scan = async () => {
        if (!streamRef.current || !videoRef.current) return
        try { const results = await detector.detect(videoRef.current); if (results[0]?.rawValue) { streamRef.current.getTracks().forEach(t => t.stop()); streamRef.current = null; await redeem(results[0].rawValue); return } } catch {}
        if (streamRef.current) requestAnimationFrame(scan)
      }
      requestAnimationFrame(scan)
    } catch { setMessage('Camera permission denied or unavailable') }
  }
  const requestWithdrawal = async (e: React.FormEvent) => {
    e.preventDefault(); setMessage(''); setBusy(true)
    try {
      const res = await fetch('/api/rewards/withdrawals', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ amount: Number(withdrawAmount) }) })
      const data = await res.json(); if (!res.ok) throw new Error(data.message)
      setWithdrawAmount(''); await refreshUser()
      const updated = await fetch('/api/rewards/withdrawals').then(r => r.json()); setWithdrawals(updated.withdrawals || []); showToast('Request submitted successfully', 'success')
    } catch (e) { showToast(e instanceof Error ? e.message : 'Request failed', 'error') } finally { setBusy(false) }
  }
  if (loading || !user || user.userType !== 'mechanic') return <div className="container-custom py-16">Loading rewards...</div>
  return <div className="min-h-screen overflow-x-hidden bg-gray-50"><div className="container-custom w-full max-w-3xl px-3 py-6 sm:px-6 sm:py-10">
    <h1 className="text-2xl sm:text-3xl font-bold text-primary-dark break-words">Mechanic Rewards</h1>
    <div className="grid grid-cols-1 min-[420px]:grid-cols-3 gap-2 sm:gap-3 my-5 sm:my-6">{[['Available balance', user.availableBalance], ['Total points', user.points], ['Total earned', user.totalEarned]].map(([label, value]) => <div key={String(label)} className="min-w-0 bg-white rounded-lg shadow-sm p-3 sm:p-4"><p className="text-xs sm:text-sm leading-tight text-gray-500 break-words">{label}</p><b className="text-xl sm:text-2xl tabular-nums">{value || 0}</b></div>)}</div>
    <section className="min-w-0 max-w-full overflow-hidden bg-white rounded-lg shadow-sm p-4 sm:p-6 mb-4 sm:mb-6"><h2 className="text-lg sm:text-xl font-semibold mb-4">Scan Reward QR</h2><video ref={videoRef} autoPlay muted playsInline className="block w-full max-w-full max-h-72 aspect-video object-cover bg-black rounded-lg mb-3"/><button onClick={startCamera} className="btn-primary box-border block w-full max-w-full sm:inline-block sm:w-auto">Scan Now</button><form onSubmit={e => {e.preventDefault(); redeem()}} className="mt-4 flex min-w-0 max-w-full flex-col gap-2 sm:flex-row"><input value={code} onChange={e => setCode(e.target.value)} placeholder="Or enter QR unique code" className="box-border min-w-0 w-full max-w-full flex-1 border rounded-lg px-3 py-3"/><button disabled={busy || !code} className="btn-primary box-border block w-full max-w-full shrink-0 sm:inline-block sm:w-auto">Redeem</button></form></section>
    <section className="min-w-0 bg-white rounded-lg shadow-sm p-4 sm:p-6 mb-4 sm:mb-6"><h2 className="text-lg sm:text-xl font-semibold mb-4">Request withdrawal</h2><form onSubmit={requestWithdrawal} className="flex flex-col sm:flex-row gap-2"><input type="number" min="0.01" step="0.01" max={user.availableBalance || 0} required value={withdrawAmount} onChange={e => setWithdrawAmount(e.target.value)} placeholder="Amount" className="min-w-0 w-full flex-1 border rounded-lg px-3 py-3"/><button disabled={busy} className="btn-primary w-full sm:w-auto">Request</button></form></section>
    {message && <p role="status" className="break-words bg-blue-50 p-3 rounded-lg mb-4 text-sm">{message}</p>}
    {earnedReward !== null && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4" role="presentation" onClick={() => setEarnedReward(null)}>
      <section role="dialog" aria-modal="true" aria-labelledby="reward-success-title" className="w-full max-w-sm rounded-2xl bg-white p-6 sm:p-8 text-center shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-600">✓</div>
        <p className="text-sm font-semibold uppercase tracking-wider text-green-600">QR redeemed successfully</p>
        <h2 id="reward-success-title" className="mt-2 text-2xl font-bold text-primary-dark">Congratulations!</h2>
        <p className="mt-3 text-gray-600">You earned</p>
        <p className="my-2 text-4xl font-extrabold text-accent">{earnedReward} points</p>
        <p className="text-sm text-gray-500">The reward has been added to your balance.</p>
        <button type="button" autoFocus onClick={() => setEarnedReward(null)} className="btn-primary mt-6 w-full">Continue</button>
      </section>
    </div>}
    <section className="bg-white rounded shadow p-6"><h2 className="text-xl font-semibold mb-4">My withdrawal requests</h2>{withdrawals.map(w => <div key={w._id} className="flex justify-between border-t py-3"><span>₹{w.amount} · {new Date(w.createdAt).toLocaleDateString()}</span><span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold capitalize ${w.status === 'approved' ? 'bg-green-100 text-green-800' : w.status === 'rejected' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'}`}>{w.status}</span></div>)}</section>
  </div></div>
}
