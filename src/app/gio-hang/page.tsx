'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { formatCurrency } from '@/lib/utils'

interface CartItem {
  id: string
  quantity: number
  product: {
    id: string
    name: string
    slug: string
    price: number
    comparePrice: number | null
    stock: number
    images: string[]
    isGreen: boolean
  }
}

export default function CartPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [items, setItems] = useState<CartItem[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [checkingOut, setCheckingOut] = useState(false)
  const [couponCode, setCouponCode] = useState('')
  const [couponDiscount, setCouponDiscount] = useState(0)
  const [couponMsg, setCouponMsg] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'VNPAY' | 'MOMO' | 'BANK_TRANSFER'>('COD')
  const [form, setForm] = useState({
    shippingName: '',
    shippingPhone: '',
    shippingAddress: '',
    note: '',
  })

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/dang-nhap')
  }, [status, router])

  const fetchCart = async () => {
    try {
      const res = await fetch('/api/cart')
      const data = await res.json()
      if (res.ok) {
        setItems(data.items || [])
        setTotal(data.total || 0)
      }
    } catch {
      toast.error('Không tải được giỏ hàng')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (session) fetchCart()
  }, [session])

  const updateQty = async (itemId: string, quantity: number) => {
    if (quantity < 1) return
    try {
      const res = await fetch('/api/cart', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemId, quantity }),
      })
      if (res.ok) fetchCart()
      else {
        const d = await res.json()
        toast.error(d.error)
      }
    } catch {
      toast.error('Lỗi cập nhật')
    }
  }

  const removeItem = async (itemId: string) => {
    try {
      const res = await fetch(`/api/cart?itemId=${itemId}`, { method: 'DELETE' })
      if (res.ok) {
        toast.success('Đã xóa')
        fetchCart()
      }
    } catch {
      toast.error('Lỗi xóa')
    }
  }

  const applyCoupon = async () => {
    if (!couponCode) return
    const r = await fetch('/api/coupons/validate', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: couponCode, orderTotal: total }),
    })
    const d = await r.json()
    if (!r.ok) { setCouponMsg(d.error); setCouponDiscount(0); return }
    setCouponDiscount(d.coupon.discount)
    setCouponMsg(`Áp dụng thành công! Giảm ${d.coupon.discount.toLocaleString('vi-VN')}đ`)
  }

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault()
    setCheckingOut(true)
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, couponCode: couponCode || undefined, paymentMethod }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error)
        return
      }
      toast.success(`Đặt hàng thành công! Mã đơn: ${data.order.code}`)
      router.push('/ho-so?tab=orders')
    } catch {
      toast.error('Lỗi đặt hàng')
    } finally {
      setCheckingOut(false)
    }
  }

  const shippingFee = (total - couponDiscount) >= 300000 ? 0 : 30000
  const grandTotal = total - couponDiscount + shippingFee

  if (status === 'loading' || loading) {
    return <div className="min-h-screen flex items-center justify-center">Đang tải...</div>
  }

  return (
    <div className="min-h-screen bg-stone-50">
<main className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6">Giỏ hàng</h1>

        {items.length === 0 ? (
          <div className="card text-center py-16">
            <p className="text-stone-500 mb-4">Giỏ hàng trống</p>
            <Link href="/san-pham" className="btn-primary">Xem sản phẩm</Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-5 gap-6">
            <div className="lg:col-span-3 space-y-3">
              {items.map((item) => (
                <div key={item.id} className="card flex gap-4">
                  <div className="w-20 h-20 bg-stone-100 rounded-lg flex items-center justify-center text-2xl shrink-0">
                    🛍️
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium truncate">{item.product.name}</h3>
                    {item.product.isGreen && (
                      <span className="text-xs text-green-600">Sản phẩm xanh +30 giọt</span>
                    )}
                    <p className="text-green-700 font-semibold mt-1">
                      {formatCurrency(item.product.price)}
                    </p>
                    <div className="flex items-center gap-3 mt-2">
                      <button
                        onClick={() => updateQty(item.id, item.quantity - 1)}
                        className="w-7 h-7 border rounded text-sm"
                        disabled={item.quantity <= 1}
                      >
                        −
                      </button>
                      <span className="text-sm w-6 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateQty(item.id, item.quantity + 1)}
                        className="w-7 h-7 border rounded text-sm"
                      >
                        +
                      </button>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-xs text-red-500 ml-auto"
                      >
                        Xóa
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-2">
              <div className="card sticky top-20">
                <h2 className="font-semibold mb-4">Thanh toán</h2>
                <div className="space-y-2 text-sm mb-4">
                  <div className="flex justify-between">
                    <span>Tạm tính</span>
                    <span>{formatCurrency(total)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Phí vận chuyển</span>
                    <span>{shippingFee === 0 ? 'Miễn phí' : formatCurrency(shippingFee)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-base pt-2 border-t">
                    <span>Tổng cộng</span>
                    <span className="text-green-700">{formatCurrency(grandTotal)}</span>
                  </div>
                </div>

                <form onSubmit={handleCheckout} className="space-y-3">
                  <input
                    className="input"
                    placeholder="Họ tên người nhận *"
                    value={form.shippingName}
                    onChange={(e) => setForm({ ...form, shippingName: e.target.value })}
                    required
                  />
                  <input
                    className="input"
                    placeholder="Số điện thoại *"
                    value={form.shippingPhone}
                    onChange={(e) => setForm({ ...form, shippingPhone: e.target.value })}
                    required
                  />
                  <textarea
                    className="input"
                    placeholder="Địa chỉ nhận hàng *"
                    rows={2}
                    value={form.shippingAddress}
                    onChange={(e) => setForm({ ...form, shippingAddress: e.target.value })}
                    required
                  />
                  <input
                    className="input"
                    placeholder="Ghi chú (tuỳ chọn)"
                    value={form.note}
                    onChange={(e) => setForm({ ...form, note: e.target.value })}
                  />

                  <div>
                    <label className="block text-sm font-medium mb-1">Mã giảm giá</label>
                    <div className="flex gap-2">
                      <input className="input flex-1" placeholder="WELCOME10..." value={couponCode} onChange={(e) => setCouponCode(e.target.value.toUpperCase())} />
                      <button type="button" onClick={applyCoupon} className="btn-secondary text-sm">Áp dụng</button>
                    </div>
                    {couponMsg && <p className={'text-xs mt-1 ' + (couponDiscount > 0 ? 'text-green-600' : 'text-red-600')}>{couponMsg}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">Phương thức thanh toán</label>
                    <select className="input" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as any)}>
                      <option value="COD">Thanh toán khi nhận hàng (COD)</option>
                      <option value="BANK_TRANSFER">Chuyển khoản ngân hàng</option>
                      <option value="VNPAY">VNPay (demo)</option>
                      <option value="MOMO">MoMo (demo)</option>
                    </select>
                  </div>
                  <button type="submit" className="btn-primary w-full" disabled={checkingOut}>
                    {checkingOut ? 'Đang đặt hàng...' : 'Đặt hàng'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
