'use client'
import { Suspense, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'
function ResetInner() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const token = searchParams.get('token') || ''
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password.length < 6) { toast.error('Mật khẩu tối thiểu 6 ký tự'); return }
    if (password !== confirm) { toast.error('Mật khẩu nhập lại không khớp'); return }
    setLoading(true)
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      })
      const data = await res.json()
      if (!res.ok) { toast.error(data.error || 'Có lỗi'); return }
      toast.success('Đặt lại thành công!')
      setTimeout(() => router.push('/dang-nhap'), 1500)
    } catch { toast.error('Lỗi kết nối') }
    finally { setLoading(false) }
  }
  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50 px-4">
        <div className="bg-white p-8 rounded-2xl shadow-sm border max-w-md text-center">
          <div className="text-4xl mb-3">⚠️</div>
          <p className="text-stone-600 mb-4">Link không hợp lệ.</p>
          <Link href="/quen-mat-khau" className="text-green-600 hover:underline">Yêu cầu link mới</Link>
        </div>
      </div>
    )
  }
  return (
    <div className="min-h-screen flex items-center justify-center bg-stone-50 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border p-8">
        <div className="text-center mb-6">
          <Link href="/" className="text-2xl font-bold text-green-700">🌿 Cỏ Mềm</Link>
          <h1 className="text-xl font-semibold mt-3">Đặt lại mật khẩu</h1>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Mật khẩu mới</label>
            <input type="password" required className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Tối thiểu 6 ký tự" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Nhập lại mật khẩu</label>
            <input type="password" required className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          </div>
          <button type="submit" disabled={loading} className="w-full bg-green-600 text-white py-2.5 rounded-lg font-medium hover:bg-green-700 disabled:bg-green-300">
            {loading ? 'Đang xử lý...' : 'Đặt lại mật khẩu'}
          </button>
          <Link href="/dang-nhap" className="block text-center text-sm text-stone-500 hover:text-green-600">← Về đăng nhập</Link>
        </form>
      </div>
    </div>
  )
}
export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Đang tải...</div>}>
      <ResetInner />
    </Suspense>
  )
}
