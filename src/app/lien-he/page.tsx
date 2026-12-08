'use client'
import { useState } from 'react'
import toast from 'react-hot-toast'
export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [sent, setSent] = useState(false)
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    toast.success('Cảm ơn bạn! Chúng tôi sẽ phản hồi sớm.')
    setSent(true)
    setForm({ name: '', email: '', subject: '', message: '' })
  }
  return (
    <div className="min-h-screen bg-stone-50">
      <main className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold text-center mb-3">Liên hệ</h1>
        <p className="text-center text-stone-500 mb-10">Chúng tôi luôn sẵn sàng lắng nghe bạn</p>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="bg-white rounded-xl border p-5">
              <div className="text-2xl mb-2">📧</div>
              <p className="font-medium">Email</p>
              <p className="text-sm text-stone-600">contact@comem.vn</p>
            </div>
            <div className="bg-white rounded-xl border p-5">
              <div className="text-2xl mb-2">📞</div>
              <p className="font-medium">Hotline</p>
              <p className="text-sm text-stone-600">0901 234 567 (8h - 18h)</p>
            </div>
            <div className="bg-white rounded-xl border p-5">
              <div className="text-2xl mb-2">📍</div>
              <p className="font-medium">Địa chỉ</p>
              <p className="text-sm text-stone-600">123 Nguyễn Huệ, Q.1, TP.HCM</p>
            </div>
          </div>

          <form onSubmit={submit} className="bg-white rounded-xl border p-6 space-y-3">
            <h2 className="font-bold text-lg mb-2">Gửi tin nhắn</h2>
            <input className="w-full px-3 py-2 border rounded-lg text-sm" placeholder="Họ tên" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input type="email" className="w-full px-3 py-2 border rounded-lg text-sm" placeholder="Email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <input className="w-full px-3 py-2 border rounded-lg text-sm" placeholder="Chủ đề" required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
            <textarea className="w-full px-3 py-2 border rounded-lg text-sm" rows={4} placeholder="Nội dung tin nhắn..." required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
            <button type="submit" className="btn-primary w-full">Gửi tin nhắn</button>
            {sent && <p className="text-sm text-green-600 text-center">✅ Đã gửi thành công!</p>}
          </form>
        </div>
      </main>
    </div>
  )
}
