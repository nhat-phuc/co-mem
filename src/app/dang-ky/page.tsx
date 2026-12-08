'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { signIn } from 'next-auth/react'
import toast from 'react-hot-toast'

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
  })
  const [loading, setLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Đăng ký thất bại')
        return
      }

      toast.success(data.message || 'Đăng ký thành công! Bạn nhận được 10 giọt nước')

      // Tự động đăng nhập sau khi đăng ký
      const signInRes = await signIn('credentials', {
        email: form.email,
        password: form.password,
        redirect: false,
      })

      if (signInRes?.ok && !signInRes.error) {
        router.push('/')
        router.refresh()
      } else {
        // Fallback: nếu tự đăng nhập lỗi, chuyển sang trang đăng nhập
        toast.error('Đăng ký thành công nhưng tự đăng nhập thất bại. Vui lòng đăng nhập lại.')
        router.push('/dang-nhap')
      }
    } catch {
      toast.error('Có lỗi xảy ra')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-stone-100 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 text-2xl font-bold text-green-700">
            <span>🌿</span> Cỏ Mềm
          </Link>
          <p className="text-stone-500 mt-2">Tạo tài khoản và nhận ngay 10 giọt nước</p>
        </div>

        <div className="card shadow-lg">
          <h1 className="text-xl font-semibold mb-6 text-center">Đăng ký</h1>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Họ tên</label>
              <input
                name="name"
                className="input"
                value={form.name}
                onChange={handleChange}
                placeholder="Nguyễn Văn A"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Email *</label>
              <input
                name="email"
                type="email"
                className="input"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Mật khẩu *</label>
              <input
                name="password"
                type="password"
                className="input"
                value={form.password}
                onChange={handleChange}
                placeholder="Tối thiểu 6 ký tự"
                required
                minLength={6}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Số điện thoại</label>
              <input
                name="phone"
                className="input"
                value={form.phone}
                onChange={handleChange}
                placeholder="09xx xxx xxx"
              />
            </div>
            <button type="submit" className="btn-primary w-full" disabled={loading}>
              {loading ? 'Đang tạo tài khoản...' : 'Đăng ký & nhận 10 giọt'}
            </button>
          </form>

          <p className="text-center text-sm text-stone-500 mt-6">
            Đã có tài khoản?{' '}
            <Link href="/dang-nhap" className="text-green-600 font-medium hover:underline">
              Đăng nhập
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
