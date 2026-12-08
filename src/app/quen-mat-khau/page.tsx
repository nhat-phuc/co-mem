'use client'
import { useState } from 'react'
import Link from 'next/link'
import toast from 'react-hot-toast'
export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [devUrl, setDevUrl] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const data = await res.json()
      if (!res.ok) { toast.error(data.error || 'Có lỗi'); return }
      setSent(true)
      if (data.devResetUrl) setDevUrl(data.devResetUrl)
      toast.success('Đã gửi hướng dẫn')
    } catch { toast.error('Lỗi kết nối') }
    finally { setLoading(false) }
  }
  return (
    <div className="min-h-screen flex items-center justify-center bg-stone-50 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border p-8">
        <div className="text-center mb-6">
          <Link href="/" className="text-2xl font-bold text-green-700">🌿 Cỏ Mềm</Link>
          <h1 className="text-xl font-semibold mt-3">Quên mật khẩu</h1>
        </div>
        {sent ? (
          <div className="text-center space-y-4">
            <div className="text-5xl">📧</div>
            <p className="text-stone-600">Nếu email <b>{email}</b> tồn tại, bạn sẽ nhận được link.</p>
            {devUrl && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-left break-all">
                <p className="font-semibold text-amber-800 mb-1">[DEV] Link reset:</p>
                <a href={devUrl} className="text-green-700 underline">{devUrl}</a>
              </div>
            )}
            <Link href="/dang-nhap" className="block text-green-600 hover:underline text-sm">← Về đăng nhập</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input type="email" required className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ban@example.com" />
            </div>
            <button type="submit" disabled={loading} className="w-full bg-green-600 text-white py-2.5 rounded-lg font-medium hover:bg-green-700 disabled:bg-green-300">
              {loading ? 'Đang gửi...' : 'Gửi link đặt lại'}
            </button>
            <Link href="/dang-nhap" className="block text-center text-sm text-stone-500 hover:text-green-600">← Về đăng nhập</Link>
          </form>
        )}
      </div>
    </div>
  )
}
