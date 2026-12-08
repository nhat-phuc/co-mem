'use client'
import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { formatCurrency } from '@/lib/utils'

export default function ProductDetailPage() {
  const { slug } = useParams() as { slug: string }
  const { data: session } = useSession()
  const router = useRouter()
  const [product, setProduct] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [qty, setQty] = useState(1)
  const [adding, setAdding] = useState(false)
  const [reviews, setReviews] = useState<any[]>([])
  const [reviewForm, setReviewForm] = useState({ rating: 5, content: '' })
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetch(`/api/products/${slug}`)
      .then((r) => r.json())
      .then((d) => { if (d.error) toast.error(d.error); else setProduct(d.product) })
      .finally(() => setLoading(false))
  }, [slug])

  useEffect(() => {
    if (product) {
      fetch('/api/reviews?productId=' + product.id).then(r => r.json()).then(d => setReviews(d.reviews || []))
    }
  }, [product])

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!session) { router.push('/dang-nhap'); return }
    setSubmitting(true)
    try {
      const r = await fetch('/api/reviews', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: product.id, ...reviewForm }),
      })
      const d = await r.json()
      if (!r.ok) { toast.error(d.error); return }
      toast.success('Cảm ơn đánh giá của bạn!')
      setReviewForm({ rating: 5, content: '' })
      const rr = await fetch('/api/reviews?productId=' + product.id).then(r => r.json())
      setReviews(rr.reviews || [])
    } catch { toast.error('Lỗi') }
    finally { setSubmitting(false) }
  }

  const handleAddToCart = async () => {
    if (!session) { router.push('/dang-nhap'); return }
    setAdding(true)
    try {
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: product.id, quantity: qty }),
      })
      const d = await res.json()
      if (!res.ok) { toast.error(d.error); return }
      toast.success('Đã thêm vào giỏ')
    } catch { toast.error('Lỗi') }
    finally { setAdding(false) }
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center">Đang tải...</div>
  if (!product) return <div className="min-h-screen flex items-center justify-center">Không tìm thấy sản phẩm</div>

  return (
    <div className="min-h-screen bg-stone-50">
<main className="max-w-5xl mx-auto px-4 py-8">
        <div className="grid md:grid-cols-2 gap-8">
          <div className="aspect-square bg-white rounded-xl border flex items-center justify-center text-8xl">
            🌿
          </div>
          <div>
            <h1 className="text-2xl font-bold mb-2">{product.name}</h1>
            {product.category && (
              <p className="text-sm text-stone-500 mb-3">{product.category.name}</p>
            )}
            <div className="flex items-baseline gap-3 mb-4">
              <span className="text-3xl font-bold text-green-700">{formatCurrency(product.price)}</span>
              {product.comparePrice && product.comparePrice > product.price && (
                <span className="text-stone-400 line-through">{formatCurrency(product.comparePrice)}</span>
              )}
            </div>
            {product.isGreen && (
              <div className="inline-block bg-green-100 text-green-700 text-xs px-3 py-1 rounded-full mb-4">
                🌱 Sản phẩm xanh — nhận 30 giọt khi mua
              </div>
            )}
            <p className="text-stone-600 whitespace-pre-wrap mb-6">{product.description || 'Chưa có mô tả'}</p>
            <p className="text-sm text-stone-500 mb-4">Tồn kho: <b>{product.stock}</b> • Đã bán: {product.soldCount}</p>

            <div className="flex items-center gap-3 mb-4">
              <label className="text-sm font-medium">Số lượng</label>
              <input
                type="number" min={1} max={product.stock}
                value={qty}
                onChange={(e) => setQty(Math.max(1, Math.min(product.stock, parseInt(e.target.value) || 1)))}
                className="w-20 px-2 py-1 border rounded-lg"
              />
            </div>

            <button
              onClick={handleAddToCart}
              disabled={adding || product.stock === 0}
              className="btn-primary w-full"
            >
              {product.stock === 0 ? 'Hết hàng' : adding ? 'Đang thêm...' : 'Thêm vào giỏ'}
            </button>

            <div className="mt-8 border-t pt-6">
              <h2 className="text-lg font-bold mb-3">Đánh giá ({reviews.length})</h2>
              {reviews.length > 0 && (
                <div className="space-y-3 mb-4">
                  {reviews.map((r: any) => (
                    <div key={r.id} className="bg-stone-50 rounded-lg p-3">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-sm">{r.user?.name || r.user?.userCode}</span>
                        <span className="text-yellow-500 text-xs">{'⭐'.repeat(r.rating)}</span>
                      </div>
                      <p className="text-sm">{r.content || '(không có nội dung)'}</p>
                    </div>
                  ))}
                </div>
              )}
              {session && (
                <form onSubmit={submitReview} className="space-y-2">
                  <div>
                    <label className="text-sm font-medium">Đánh giá của bạn</label>
                    <select className="w-full px-3 py-2 border rounded-lg text-sm" value={reviewForm.rating} onChange={(e) => setReviewForm({ ...reviewForm, rating: parseInt(e.target.value) })}>
                      {[5,4,3,2,1].map(n => <option key={n} value={n}>{'⭐'.repeat(n)} ({n}/5)</option>)}
                    </select>
                  </div>
                  <textarea className="w-full px-3 py-2 border rounded-lg text-sm" rows={2} placeholder="Chia sẻ cảm nhận..." value={reviewForm.content} onChange={(e) => setReviewForm({ ...reviewForm, content: e.target.value })} />
                  <button type="submit" disabled={submitting} className="btn-primary text-sm">{submitting ? 'Đang gửi...' : 'Gửi đánh giá'}</button>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
