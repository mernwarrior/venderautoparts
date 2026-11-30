'use client'

import { useRef, useState } from 'react'
import ConfirmModal from '@/components/ConfirmModal'
import { useToast } from '@/components/context/ToastContext'

interface Summary {
  message: string
  total?: number
  inserted?: number
  updated?: number
  skipped?: number
  removed?: number
  requested?: number
  deleted?: number
  errors?: string[]
}

const COLUMNS = [
  { name: 'code', required: 'Yes', note: 'Unique QR claim code, e.g. RWD0YNCXL' },
  { name: 'points', required: 'No', note: 'Reward points (needed for upload)' },
  { name: 'status', required: 'No', note: 'Unused / Redeemed / Void (default Unused)' },
  { name: 'phone', required: 'No', note: 'Mechanic phone if already redeemed' },
  { name: 'redeemedAt', required: 'No', note: 'Redeem date if already redeemed' },
]

const METRICS: { key: keyof Summary; label: string }[] = [
  { key: 'total', label: 'Rows' },
  { key: 'inserted', label: 'Inserted' },
  { key: 'updated', label: 'Updated' },
  { key: 'skipped', label: 'Skipped' },
  { key: 'removed', label: 'Removed' },
  { key: 'requested', label: 'In file' },
  { key: 'deleted', label: 'Deleted' },
]

export default function AdminRewardsPage() {
  const { showToast } = useToast()
  const inputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [replace, setReplace] = useState(false)
  const [busy, setBusy] = useState<'upsert' | 'delete' | 'deleteAll' | null>(null)
  const [result, setResult] = useState<Summary | null>(null)
  const [confirmAll, setConfirmAll] = useState(false)

  const downloadTemplate = () => {
    const csv = 'code,points,status,phone,redeemedAt\nRWD0EXAMPLE,20,Unused,,\nRWD1EXAMPLE,50,Redeemed,9876500001,2026-11-25\n'
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'qr-template.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const resetFile = () => {
    setFile(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  const send = async (action: 'upsert' | 'delete' | 'deleteAll') => {
    if (action !== 'deleteAll' && !file) {
      showToast('Please select an Excel or CSV file', 'error')
      return
    }
    setBusy(action)
    setResult(null)
    try {
      const fd = new FormData()
      if (file) fd.append('file', file)
      fd.append('action', action)
      fd.append('replace', String(action === 'upsert' ? replace : false))
      const res = await fetch('/api/admin/rewards/upload', { method: 'POST', body: fd })
      const data = await res.json()
      if (!res.ok) {
        showToast(data.message || 'Request failed', 'error')
        return
      }
      setResult(data)
      const verb = action === 'delete' || action === 'deleteAll' ? 'deleted' : 'saved'
      showToast(`QR list ${verb} successfully`, 'success')
      resetFile()
    } catch {
      showToast('Something went wrong', 'error')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-primary-dark mb-8">Reward QR Codes</h1>

      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <h2 className="text-xl font-bold text-primary-dark mb-1">Manage QR list</h2>
        <p className="text-sm text-gray-500 mb-5">
          Upload an Excel (.xlsx / .xls) or CSV file to add/update QR codes, or delete the codes listed in the file.
        </p>

        <div className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Excel / CSV file</label>
            <input
              ref={inputRef}
              type="file"
              accept=".xlsx,.xls,.csv,text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="block w-full text-sm text-gray-700 file:mr-4 file:rounded-md file:border-0 file:bg-accent file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-accent-dark"
            />
            {file && <p className="mt-2 text-xs text-gray-500">Selected: {file.name}</p>}
          </div>

          <label className="flex items-start gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={replace}
              onChange={(e) => setReplace(e.target.checked)}
              className="mt-1"
            />
            <span>
              Replace existing list on upload
              <span className="block text-xs text-gray-500">Remove Brand Reward QR codes that are not present in this file.</span>
            </span>
          </label>

          <div className="flex flex-wrap gap-3">
            <button onClick={() => send('upsert')} disabled={busy !== null} className="btn-primary disabled:opacity-60">
              {busy === 'upsert' ? 'Uploading...' : 'Upload / Update'}
            </button>
            <button
              onClick={() => send('delete')}
              disabled={busy !== null}
              className="rounded-md bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
            >
              {busy === 'delete' ? 'Deleting...' : 'Delete codes in file'}
            </button>
            <button onClick={downloadTemplate} className="btn-secondary">
              Download template
            </button>
          </div>
        </div>
      </div>

      {result && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-lg font-bold text-primary-dark mb-3">Result</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 text-center">
            {METRICS.filter((m) => result[m.key] !== undefined).map((m) => (
              <div key={String(m.key)} className="rounded-md border border-gray-100 bg-gray-50 p-3">
                <div className="text-2xl font-bold text-primary-dark">{result[m.key]}</div>
                <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">{m.label}</div>
              </div>
            ))}
          </div>
          {result.errors && result.errors.length > 0 && (
            <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <p className="font-semibold mb-1">Errors ({result.errors.length})</p>
              <ul className="list-disc pl-5 space-y-0.5">
                {result.errors.map((err, i) => <li key={i}>{err}</li>)}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md p-6 mb-8 border border-red-100">
        <h2 className="text-lg font-bold text-red-600 mb-1">Danger zone</h2>
        <p className="text-sm text-gray-500 mb-4">Delete every Brand Reward QR code from the database. This cannot be undone.</p>
        <button
          onClick={() => setConfirmAll(true)}
          disabled={busy !== null}
          className="rounded-md border border-red-600 px-5 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-600 hover:text-white disabled:opacity-60"
        >
          {busy === 'deleteAll' ? 'Deleting...' : 'Delete all QR codes'}
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-lg font-bold text-primary-dark mb-3">Expected columns</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 font-semibold text-gray-600">Column</th>
                <th className="px-4 py-2 font-semibold text-gray-600">Required</th>
                <th className="px-4 py-2 font-semibold text-gray-600">Description</th>
              </tr>
            </thead>
            <tbody>
              {COLUMNS.map((col) => (
                <tr key={col.name} className="border-t">
                  <td className="px-4 py-2 font-mono font-semibold">{col.name}</td>
                  <td className="px-4 py-2">{col.required}</td>
                  <td className="px-4 py-2 text-gray-600">{col.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-xs text-gray-500">
          For deleting, only the <span className="font-mono">code</span> column is needed. Column names are flexible (e.g. &quot;QR Code&quot;, &quot;Reward Amount&quot;, &quot;Mobile&quot; also work).
        </p>
      </div>

      <ConfirmModal
        isOpen={confirmAll}
        title="Delete all QR codes"
        message="Are you sure you want to delete all Brand Reward QR codes? This action cannot be undone."
        confirmText="Delete all"
        cancelText="Cancel"
        variant="danger"
        onConfirm={() => { setConfirmAll(false); send('deleteAll') }}
        onCancel={() => setConfirmAll(false)}
      />
    </div>
  )
}
