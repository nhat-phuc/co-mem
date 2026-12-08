'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { AdminRedirect } from '@/components/layout/AdminRedirect'
import { formatCurrency, getRegionLabel } from '@/lib/utils'

interface Section { id: string; type: string; title?: string | null; subtitle?: string | null; content?: any; image?: string | null; link?: string | null; sortOrder: number }
interface Banner { id: string; title?: string | null; image: string; link?: string | null }
interface Product { id: string; name: string; slug: string; price: number; comparePrice: number | null; stock: number; isGreen: boolean; category?: { name: string } | null }
interface Category { id: string; name: string; slug: string; image?: string | null }
interface Campaign { id: string; title: string; slug: string; content?: string | null; image?: string | null; shareReward: number }
interface RankUser { id: string; name?: string | null; userCode: string; totalWatered?: number }
interface Faq { id: string; question: string; answer: string; category?: string | null }
interface Partner { id: string; name: string; logo: string; website?: string | null }
interface Review { id: string; rating: number; content?: string | null; user: { name?: string | null; userCode: string; avatar?: string | null } }
interface Post { id: string; content: string; createdAt: string; author: { name?: string | null; userCode: string }; images: string[] }
interface Tree { id: string; name: string; waterDrops: number; stage: string; species: { name: string; region: string }; owner: { name?: string | null; userCode: string } }

export default function HomePage() {
  const [sections, setSections] = useState<Section[]>([])
  const [banners, setBanners] = useState<Banner[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [stats, setStats] = useState({ users: 0, trees: 0, completedTrees: 0, totalWatered: 0 })
  const [topUsers, setTopUsers] = useState<RankUser[]>([])
  const [faqs, setFaqs] = useState<Faq[]>([])
  const [partners, setPartners] = useState<Partner[]>([])
  const [reviews, setReviews] = useState<Review[]>([])
  const [posts, setPosts] = useState<Post[]>([])
  const [trees, setTrees] = useState<Tree[]>([])
  const [bannerIdx, setBannerIdx] = useState(0)
  const [loading, setLoading] = useState(true)
  const [newsletterEmail, setNewsletterEmail] = useState('')
  const [newsletterDone, setNewsletterDone] = useState(false)

  useEffect(() => {
    Promise.all([
      fetch('/api/homepage-sections').then(r => r.json()),
      fetch('/api/banners').then(r => r.json()),
      fetch('/api/products?limit=12').then(r => r.json()),
      fetch('/api/products?green=1&limit=6').then(r => r.json()),
      fetch('/api/campaigns').then(r => r.json()),
      fetch('/api/stats/public').then(r => r.json()),
      fetch('/api/ranking').then(r => r.json()),
      fetch('/api/faqs').then(r => r.json()),
      fetch('/api/partners').then(r => r.json()),
      fetch('/api/reviews').then(r => r.json()),
      fetch('/api/community/feed?limit=3').then(r => r.json()),
      fetch('/api/trees?public=true&limit=6').then(r => r.json()),
    ]).then(([secD, banD, prodD, featD, campD, statD, rankD, faqD, partD, revD, feedD, treeD]) => {
      setSections(secD.sections || [])
      setBanners(banD.banners || [])
      setProducts(prodD.products || [])
      setCategories(Array.from(new Set((prodD.products || []).map((p: Product) => p.category?.name).filter(Boolean))).slice(0, 6) as any)
      setCampaigns(campD.campaigns || [])
      setStats(statD || { users: 0, trees: 0, completedTrees: 0, totalWatered: 0 })
      setTopUsers((rankD.byWatered || []).slice(0, 5))
      setFaqs(faqD.faqs || [])
      setPartners(partD.partners || [])
      setReviews(revD.reviews || [])
      setPosts((feedD.feed || []).filter((f: any) => f.type === 'post').slice(0, 3).map((f: any) => f.data))
      setTrees((treeD.trees || []).slice(0, 6))
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (banners.length <= 1) return
    const t = setInterval(() => setBannerIdx(i => (i + 1) % banners.length), 5000)
    return () => clearInterval(t)
  }, [banners.length])

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newsletterEmail) return
    try {
      const r = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail }),
      })
      if (r.ok) {
        setNewsletterDone(true)
        setNewsletterEmail('')
      }
    } catch {}
  }

  const renderSection = (s: Section) => {
    switch (s.type) {
      case 'HERO':
        return (
          <section key={s.id} className="bg-gradient-to-br from-green-50 via-emerald-50 to-stone-50 py-20">
            <div className="max-w-6xl mx-auto px-4 text-center">
              <h1 className="text-4xl md:text-5xl font-bold text-stone-800 mb-4">
                {s.title || 'Trồng cây xanh, lan tỏa yêu thương'}
              </h1>
              <p className="text-lg text-stone-600 max-w-2xl mx-auto mb-8">
                {s.subtitle || 'Tích lũy giọt nước mỗi ngày, trồng cây ảo, kết nối cộng đồng'}
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/dang-ky" className="btn-primary text-lg px-8 py-3">Bắt đầu trồng cây</Link>
                <Link href="/san-pham" className="btn-secondary text-lg px-8 py-3">Xem sản phẩm xanh</Link>
              </div>
            </div>
          </section>
        )

      case 'STATS':
        return (
          <section key={s.id} className="bg-white border-y border-stone-200 py-8">
            <div className="max-w-6xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div><p className="text-3xl font-bold text-green-700">{stats.users.toLocaleString('vi-VN')}</p><p className="text-sm text-stone-500">Người dùng</p></div>
              <div><p className="text-3xl font-bold text-green-700">{stats.trees.toLocaleString('vi-VN')}</p><p className="text-sm text-stone-500">Cây đang trồng</p></div>
              <div><p className="text-3xl font-bold text-green-700">{stats.completedTrees.toLocaleString('vi-VN')}</p><p className="text-sm text-stone-500">Cây hoàn thành</p></div>
              <div><p className="text-3xl font-bold text-green-700">{stats.totalWatered.toLocaleString('vi-VN')}</p><p className="text-sm text-stone-500">Giọt đã tưới</p></div>
            </div>
          </section>
        )

      case 'BANNER':
        if (banners.length === 0) return null
        return (
          <section key={s.id} className="py-12 bg-stone-50">
            <div className="max-w-6xl mx-auto px-4">
              <div className="relative rounded-2xl overflow-hidden bg-stone-200 aspect-[21/9] md:aspect-[21/7]">
                {banners.map((b, i) => (
                  <div key={b.id} className={'absolute inset-0 transition-opacity duration-700 ' + (i === bannerIdx ? 'opacity-100' : 'opacity-0')}>
                    <img src={b.image} alt={b.title || 'Banner'} className="w-full h-full object-cover" />
                  </div>
                ))}
                {banners.length > 1 && (
                  <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2">
                    {banners.map((_, i) => (
                      <button key={i} onClick={() => setBannerIdx(i)} className={'w-2 h-2 rounded-full ' + (i === bannerIdx ? 'bg-white' : 'bg-white/50')} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        )

      case 'FEATURED_PRODUCTS':
      case 'BEST_SELLERS':
      case 'NEW_PRODUCTS': {
        const list = s.type === 'FEATURED_PRODUCTS' ? products.filter(p => p.isGreen).slice(0, 8)
          : s.type === 'BEST_SELLERS' ? products.slice(0, 8)
          : products.slice(0, 8)
        if (list.length === 0) return null
        return (
          <section key={s.id} className="py-16 max-w-6xl mx-auto px-4">
            <div className="flex justify-between items-end mb-8">
              <div>
                <h2 className="text-2xl font-bold">{s.title || 'Sản phẩm nổi bật'}</h2>
                {s.subtitle && <p className="text-sm text-stone-500 mt-1">{s.subtitle}</p>}
              </div>
              <Link href="/san-pham" className="text-sm text-green-600 hover:underline">Xem tất cả →</Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {list.map((p) => (
                <Link key={p.id} href={'/san-pham/' + p.slug} className="group bg-white rounded-xl border overflow-hidden hover:shadow-md transition">
                  <div className="aspect-square bg-stone-100 flex items-center justify-center text-4xl relative">
                    {p.isGreen && <span className="absolute top-2 left-2 bg-green-600 text-white text-[10px] px-2 py-0.5 rounded-full">Xanh</span>}
                    🛍️
                  </div>
                  <div className="p-3">
                    <h3 className="text-sm font-medium line-clamp-2">{p.name}</h3>
                    <div className="mt-1 flex items-baseline gap-1">
                      <span className="font-bold text-green-700 text-sm">{formatCurrency(p.price)}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )
      }

      case 'CATEGORIES':
        return (
          <section key={s.id} className="py-12 bg-stone-50">
            <div className="max-w-6xl mx-auto px-4">
              <h2 className="text-2xl font-bold mb-6 text-center">{s.title || 'Danh mục'}</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {categories.map((c: any, i: number) => (
                  <Link key={i} href={'/san-pham?category=' + c} className="bg-white rounded-xl border p-6 text-center hover:shadow-md transition">
                    <div className="text-4xl mb-2">🌿</div>
                    <p className="font-medium">{c}</p>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )

      case 'HOW_TO':
        return (
          <section key={s.id} className="py-16 max-w-6xl mx-auto px-4">
            <h2 className="text-2xl font-bold text-center mb-10">{s.title || 'Cách hoạt động'}</h2>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="card text-center"><div className="text-4xl mb-3">��</div><h3 className="font-semibold text-lg mb-2">Tích giọt nước</h3><p className="text-stone-600 text-sm">Điểm danh +5, chia sẻ +15, mua xanh +30.</p></div>
              <div className="card text-center"><div className="text-4xl mb-3">🌱</div><h3 className="font-semibold text-lg mb-2">Trồng & chăm cây</h3><p className="text-stone-600 text-sm">Chọn miền, chọn loài, tưới nước để cây lớn.</p></div>
              <div className="card text-center"><div className="text-4xl mb-3">🤝</div><h3 className="font-semibold text-lg mb-2">Cộng đồng</h3><p className="text-stone-600 text-sm">Tưới cho bạn bè, leo bảng xếp hạng.</p></div>
            </div>
          </section>
        )

      case 'PLANT_TREE':
        return (
          <section key={s.id} className="py-16 bg-green-50">
            <div className="max-w-4xl mx-auto px-4 text-center">
              <div className="text-6xl mb-4">🌳</div>
              <h2 className="text-2xl font-bold mb-3">{s.title || 'Trồng cây ảo ngay hôm nay'}</h2>
              <p className="text-stone-600 mb-6">Chọn miền, chọn loài cây bản địa, tưới nước mỗi ngày để cây lớn.</p>
              <Link href="/cay" className="btn-primary">Bắt đầu trồng</Link>
            </div>
          </section>
        )

      case 'COMMUNITY_GARDEN':
        if (trees.length === 0) return null
        return (
          <section key={s.id} className="py-16 max-w-6xl mx-auto px-4">
            <div className="flex justify-between items-end mb-8">
              <h2 className="text-2xl font-bold">{s.title || 'Vườn cây cộng đồng'}</h2>
              <Link href="/cong-dong" className="text-sm text-green-600 hover:underline">Xem tất cả →</Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {trees.map((t) => (
                <Link key={t.id} href={'/cay/' + t.id} className="bg-white rounded-xl border p-3 hover:shadow-md transition">
                  <div className="aspect-square bg-green-50 rounded-lg flex items-center justify-center text-4xl mb-2">
                    {t.stage === 'SEED' ? '🌱' : t.stage === 'SEEDLING' ? '🌿' : t.stage === 'GROWING' ? '🌳' : '🌲'}
                  </div>
                  <p className="text-sm font-medium truncate">{t.name}</p>
                  <p className="text-xs text-stone-400">{t.waterDrops}/300</p>
                </Link>
              ))}
            </div>
          </section>
        )

      case 'WATER_FRIENDS':
        return (
          <section key={s.id} className="py-16 bg-stone-50">
            <div className="max-w-4xl mx-auto px-4 text-center">
              <div className="text-6xl mb-4">💧</div>
              <h2 className="text-2xl font-bold mb-3">{s.title || 'Tưới nước cho bạn bè'}</h2>
              <p className="text-stone-600 mb-6">Tặng 1, 3, 5, 10 giọt nước cho cây bạn bè. Họ sẽ nhận thông báo.</p>
              <Link href="/cong-dong" className="btn-primary">Tưới ngay</Link>
            </div>
          </section>
        )

      case 'RANKING':
        if (topUsers.length === 0) return null
        return (
          <section key={s.id} className="py-16 max-w-3xl mx-auto px-4">
            <div className="flex justify-between items-end mb-6">
              <h2 className="text-2xl font-bold">{s.title || 'Top người tưới nhiều nhất'}</h2>
              <Link href="/bang-xep-hang" className="text-sm text-green-600 hover:underline">Xem đầy đủ →</Link>
            </div>
            <div className="bg-white rounded-xl border divide-y">
              {topUsers.map((u, i) => (
                <div key={u.id} className="flex items-center gap-3 p-3">
                  <div className={'w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ' + (i === 0 ? 'bg-yellow-400 text-yellow-900' : i === 1 ? 'bg-stone-300 text-stone-700' : i === 2 ? 'bg-amber-600 text-white' : 'bg-stone-100 text-stone-600')}>{i + 1}</div>
                  <div className="w-9 h-9 rounded-full bg-green-100 flex items-center justify-center text-sm">{(u.name || u.userCode)?.[0] || '?'}</div>
                  <div className="flex-1 min-w-0"><p className="font-medium truncate">{u.name || u.userCode}</p><p className="text-xs text-stone-400">{u.userCode}</p></div>
                  <div className="text-right"><p className="font-semibold text-green-700">{u.totalWatered}</p><p className="text-xs text-stone-400">giọt</p></div>
                </div>
              ))}
            </div>
          </section>
        )

      case 'CAMPAIGNS':
        if (campaigns.length === 0) return null
        return (
          <section key={s.id} className="py-16 bg-white border-y">
            <div className="max-w-6xl mx-auto px-4">
              <h2 className="text-2xl font-bold mb-8">{s.title || 'Chiến dịch đang chạy'}</h2>
              <div className="grid md:grid-cols-3 gap-5">
                {campaigns.slice(0, 6).map((c) => (
                  <div key={c.id} className="bg-stone-50 rounded-xl overflow-hidden border">
                    {c.image ? <img src={c.image} alt={c.title} className="w-full aspect-video object-cover" /> : <div className="w-full aspect-video bg-green-100 flex items-center justify-center text-5xl">🌱</div>}
                    <div className="p-4">
                      <h3 className="font-semibold">{c.title}</h3>
                      {c.content && <p className="text-sm text-stone-600 mt-1 line-clamp-2">{c.content}</p>}
                      <div className="mt-3 flex items-center justify-between">
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">+{c.shareReward} giọt</span>
                        <Link href="/cong-dong" className="text-sm text-green-600 hover:underline">Xem →</Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )

      case 'MAP': {
        const byRegion = { NORTH: 0, CENTRAL: 0, SOUTH: 0 }
        trees.forEach((t: any) => { if (t.species?.region) byRegion[t.species.region as keyof typeof byRegion]++ })
        return (
          <section key={s.id} className="py-16 max-w-4xl mx-auto px-4">
            <h2 className="text-2xl font-bold mb-6 text-center">{s.title || 'Bản đồ trồng cây'}</h2>
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-green-50 rounded-xl p-6 text-center"><div className="text-3xl mb-2">🏔️</div><p className="font-medium">Miền Bắc</p><p className="text-2xl font-bold text-green-700">{byRegion.NORTH}</p><p className="text-xs text-stone-500">cây</p></div>
              <div className="bg-amber-50 rounded-xl p-6 text-center"><div className="text-3xl mb-2">🌾</div><p className="font-medium">Miền Trung</p><p className="text-2xl font-bold text-amber-700">{byRegion.CENTRAL}</p><p className="text-xs text-stone-500">cây</p></div>
              <div className="bg-blue-50 rounded-xl p-6 text-center"><div className="text-3xl mb-2">🌊</div><p className="font-medium">Miền Nam</p><p className="text-2xl font-bold text-blue-700">{byRegion.SOUTH}</p><p className="text-xs text-stone-500">cây</p></div>
            </div>
          </section>
        )
      }

      case 'NEWS':
        if (posts.length === 0) return null
        return (
          <section key={s.id} className="py-16 bg-stone-50">
            <div className="max-w-6xl mx-auto px-4">
              <div className="flex justify-between items-end mb-8">
                <h2 className="text-2xl font-bold">{s.title || 'Tin tức xanh'}</h2>
                <Link href="/cong-dong" className="text-sm text-green-600 hover:underline">Xem tất cả →</Link>
              </div>
              <div className="grid md:grid-cols-3 gap-5">
                {posts.map((p) => (
                  <div key={p.id} className="bg-white rounded-xl border p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-xs">{(p.author.name || p.author.userCode)?.[0]}</div>
                      <div><p className="text-sm font-medium">{p.author.name || p.author.userCode}</p><p className="text-xs text-stone-400">{new Date(p.createdAt).toLocaleDateString('vi-VN')}</p></div>
                    </div>
                    <p className="text-sm line-clamp-3">{p.content}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )

      case 'PARTNERS':
        if (partners.length === 0) return null
        return (
          <section key={s.id} className="py-12 bg-white border-y">
            <div className="max-w-6xl mx-auto px-4">
              <h2 className="text-2xl font-bold mb-6 text-center">{s.title || 'Đối tác đồng hành'}</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 items-center">
                {partners.map((p) => (
                  <div key={p.id} className="flex items-center justify-center p-4 grayscale hover:grayscale-0 transition">
                    <img src={p.logo} alt={p.name} className="max-h-16 object-contain" />
                  </div>
                ))}
              </div>
            </div>
          </section>
        )

      case 'REVIEWS':
        if (reviews.length === 0) return null
        return (
          <section key={s.id} className="py-16 max-w-6xl mx-auto px-4">
            <h2 className="text-2xl font-bold mb-8 text-center">{s.title || 'Đánh giá khách hàng'}</h2>
            <div className="grid md:grid-cols-3 gap-5">
              {reviews.slice(0, 6).map((r) => (
                <div key={r.id} className="bg-white rounded-xl border p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-9 h-9 rounded-full bg-green-100 flex items-center justify-center">{(r.user.name || r.user.userCode)?.[0]}</div>
                    <div><p className="text-sm font-medium">{r.user.name || r.user.userCode}</p><p className="text-yellow-500">{'⭐'.repeat(r.rating)}</p></div>
                  </div>
                  <p className="text-sm text-stone-600">{r.content || 'Sản phẩm tốt!'}</p>
                </div>
              ))}
            </div>
          </section>
        )

      case 'FAQ':
        if (faqs.length === 0) return null
        return (
          <section key={s.id} className="py-16 bg-stone-50">
            <div className="max-w-3xl mx-auto px-4">
              <h2 className="text-2xl font-bold mb-8 text-center">{s.title || 'Câu hỏi thường gặp'}</h2>
              <div className="space-y-3">
                {faqs.map((f) => (
                  <details key={f.id} className="bg-white rounded-xl border p-4 group">
                    <summary className="font-medium cursor-pointer list-none flex justify-between items-center">
                      {f.question}
                      <span className="text-stone-400 group-open:rotate-180 transition">▼</span>
                    </summary>
                    <p className="mt-2 text-sm text-stone-600">{f.answer}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        )

      case 'NEWSLETTER':
        return (
          <section key={s.id} className="py-16 bg-green-700 text-white">
            <div className="max-w-2xl mx-auto px-4 text-center">
              <h2 className="text-2xl font-bold mb-3">{s.title || 'Đăng ký nhận tin'}</h2>
              <p className="mb-6 opacity-90">Nhận thông tin chiến dịch mới và khuyến mãi</p>
              {newsletterDone ? (
                <p className="text-lg">✅ Đã đăng ký! Cảm ơn bạn 🌿</p>
              ) : (
                <form onSubmit={handleNewsletter} className="flex gap-2 max-w-md mx-auto">
                  <input type="email" required value={newsletterEmail} onChange={(e) => setNewsletterEmail(e.target.value)} placeholder="email@example.com" className="flex-1 px-4 py-2 rounded-lg text-stone-800" />
                  <button type="submit" className="bg-white text-green-700 font-semibold px-6 py-2 rounded-lg hover:bg-green-50">Đăng ký</button>
                </form>
              )}
            </div>
          </section>
        )

      default:
        return null
    }
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Đang tải...</div>
  }

  return (
    <div className="min-h-screen">
      <AdminRedirect />
      {sections.map((s) => renderSection(s))}
      {sections.length === 0 && (
        <div className="min-h-screen flex items-center justify-center text-stone-500">
          Chưa có cấu hình trang chủ. Vào Admin → Trang chủ để bật section.
        </div>
      )}
      <footer className="bg-stone-100 border-t py-8 text-center text-sm text-stone-500">
        <p>© {new Date().getFullYear()} Cỏ Mềm. Tất cả quyền được bảo lưu.</p>
        <div className="flex justify-center gap-4 mt-2">
          <Link href="/san-pham" className="hover:text-green-600">Sản phẩm</Link>
          <Link href="/cong-dong" className="hover:text-green-600">Cộng đồng</Link>
          <Link href="/bang-xep-hang" className="hover:text-green-600">Xếp hạng</Link>
          <Link href="/chinh-sach" className="hover:text-green-600">Chính sách</Link>
          <Link href="/dieu-khoan" className="hover:text-green-600">Điều khoản</Link>
          <Link href="/lien-he" className="hover:text-green-600">Liên hệ</Link>
        </div>
      </footer>
    </div>
  )
}
