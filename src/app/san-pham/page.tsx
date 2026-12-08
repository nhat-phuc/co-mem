'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import toast from 'react-hot-toast'
import { formatCurrency } from '@/lib/utils'

interface Product {
  id: string
  name: string
  slug: string
  description: string | null
  price: number
  comparePrice: number | null
  stock: number
  images: string[]
  isGreen: boolean
  category: { name: string; slug: string } | null
}

interface Category {
  id: string
  name: string
  slug: string
}

const PAGE_SIZE = 12

export default function ProductsPage() {
  const { data: session } = useSession()
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [activeCat, setActiveCat] = useState<string>('ALL')
  const [onlyGreen, setOnlyGreen] = useState(false)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)

  const load = async () => {
    setLoading(true)
    const params = new URLSearchParams()
    params.set('limit', String(PAGE_SIZE))
    params.set('page', String(page))
    if (search) params.set('q', search)
    if (activeCat !== 'ALL') params.set('category', activeCat)
    if (onlyGreen) params.set('green', '1')

    const r = await fetch('/api/products?' + params.toString())
    const d = await r.json()
    setProducts(d.products || [])
    setTotal(d.total || 0)
    setLoading(false)
  }

  useEffect(() => {
    fetch('/api/products')
      .then((r) => r.json())
      .then((d) => {
        const cats: Category[] = []
        const seen = new Set()
        ;(d.products || []).forEach((p: Product) => {
          if (p.category && !seen.has(p.category.slug)) {
            seen.add(p.category.slug)
            cats.push({ id: p.category.slug, name: p.category.name, slug: p.category.slug })
          }
        })
        setCategories(cats)
      })
  }, [])

  useEffect(() => {
    load()
  }, [page, activeCat, onlyGreen])

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setPage(1)
    load()
  }

  const addToCart = async (productId: string) => {
    if (!session) {
      toast.error('Vui lòng đăng nhập để mua hàng')
      return
    }
    setAdding(productId)
    try {
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, quantity: 1 }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error)
      } else {
        toast.success('Đã thêm vào giỏ hàng')
      }
    } catch {
      toast.error('Lỗi thêm giỏ hàng')
    } finally {
      setAdding(null)
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  return (
    <div className="min-h-screen bg-stone-50">
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Sản phẩm xanh</h1>
          <p className="text-stone-500 text-sm mt-1">
            Mua sản phẩm xanh để nhận thêm 30 giọt khi đơn hàng giao thành công
          </p>
        </div>

        <div className="flex flex-wrap gap-3 mb-4 items-center">
          <form onSubmit={onSearch} className="flex gap-2 flex-1 min-w-[200px]">
            <input
              className="flex-1 px-3 py-2 border rounded-lg text-sm"
              placeholder="Tìm sản phẩm..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="submit" className="btn-primary text-sm">Tìm</button>
          </form>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={onlyGreen} onChange={(e) => { setOnlyGreen(e.target.checked); setPage(1) }} />
            Chỉ sản phẩm xanh
          </label>
        </div>

        {categories.length > 0 && (
          <div className="flex gap-2 mb-4 flex-wrap">
            <button
              onClick={() => { setActiveCat('ALL'); setPage(1) }}
              className={'text-xs px-3 py-1 rounded-full border ' + (activeCat === 'ALL' ? 'bg-green-600 text-white border-green-600' : 'bg-white border-stone-300')}
            >Tất cả</button>
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => { setActiveCat(c.slug); setPage(1) }}
                className={'text-xs px-3 py-1 rounded-full border ' + (activeCat === c.slug ? 'bg-green-600 text-white border-green-600' : 'bg-white border-stone-300')}
              >{c.name}</button>
            ))}
          </div>
        )}

        {loading ? (
          <p className="text-center text-stone-500 py-12">Đang tải sản phẩm...</p>
        ) : products.length === 0 ? (
          <div className="card text-center py-12">Không tìm thấy sản phẩm phù hợp</div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {products.map((p) => (
              <div key={p.id} className="card group hover:shadow-md transition-shadow">
                <Link href={'/san-pham/' + p.slug} className="block">
                  <div className="aspect-square bg-stone-100 rounded-lg mb-3 flex items-center justify-center text-4xl relative overflow-hidden">
                    {p.isGreen && (
                      <span className="absolute top-2 left-2 bg-green-600 text-white text-xs px-2 py-0.5 rounded-full">
                        Xanh +30
                      </span>
                    )}
                    🛍️
                  </div>
                  <h3 className="font-semibold line-clamp-2">{p.name}</h3>
                  {p.category && (
                    <p className="text-xs text-stone-400 mt-0.5">{p.category.name}</p>
                  )}
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-lg font-bold text-green-700">{formatCurrency(p.price)}</span>
                    {p.comparePrice && (
                      <span className="text-sm text-stone-400 line-through">{formatCurrency(p.comparePrice)}</span>
                    )}
                  </div>
                  <p className="text-xs text-stone-500 mt-1">Còn {p.stock} sản phẩm</p>
                </Link>
                <button
                  className="btn-primary w-full mt-3 text-sm"
                  disabled={p.stock === 0 || adding === p.id}
                  onClick={() => addToCart(p.id)}
                >
                  {p.stock === 0 ? 'Hết hàng' : adding === p.id ? 'Đang thêm...' : 'Thêm vào giỏ'}
                </button>
              </div>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-6">
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="px-3 py-1 border rounded text-sm disabled:opacity-50"
            >Trước</button>
            <span className="px-3 py-1 text-sm">Trang {page} / {totalPages}</span>
            <button
              onClick={() => setPage(Math.min(totalPages, page + 1))}
              disabled={page === totalPages}
              className="px-3 py-1 border rounded text-sm disabled:opacity-50"
            >Sau</button>
          </div>
        )}
      </main>
    </div>
  )
}
