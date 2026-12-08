'use client'
import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { getStageLabel, getRegionLabel } from '@/lib/utils'

type Tab = 'feed' | 'friends' | 'find'

interface FeedItem {
  type: 'post' | 'tree'
  data: any
  createdAt: string
}

export default function CommunityPage() {
  const { data: session } = useSession()
  const [tab, setTab] = useState<Tab>('feed')
  const [feed, setFeed] = useState<FeedItem[]>([])
  const [friends, setFriends] = useState<any>({ friends: [], incoming: [], outgoing: [] })
  const [search, setSearch] = useState('')
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [postContent, setPostContent] = useState('')
  const [posting, setPosting] = useState(false)
  const [waterModal, setWaterModal] = useState<any | null>(null)
  const [amount, setAmount] = useState(5)
  const [message, setMessage] = useState('')
  const [watering, setWatering] = useState(false)

  const loadFeed = async () => {
    const res = await fetch('/api/community/feed')
    const d = await res.json()
    setFeed(d.feed || [])
  }

  const loadFriends = async () => {
    if (!session) return
    const res = await fetch('/api/community/friends')
    const d = await res.json()
    setFriends(d)
  }

  useEffect(() => {
    Promise.all([loadFeed(), loadFriends()]).finally(() => setLoading(false))
  }, [session])

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!postContent.trim()) return
    setPosting(true)
    try {
      const res = await fetch('/api/community/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: postContent }),
      })
      const d = await res.json()
      if (!res.ok) { toast.error(d.error); return }
      toast.success('Đã đăng bài')
      setPostContent('')
      await loadFeed()
    } catch { toast.error('Lỗi đăng bài') }
    finally { setPosting(false) }
  }

  const handleWater = async () => {
    if (!waterModal) return
    setWatering(true)
    try {
      const res = await fetch('/api/water', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ treeId: waterModal.id, amount, message: message || undefined }),
      })
      const d = await res.json()
      if (!res.ok) { toast.error(d.error); return }
      toast.success(d.message)
      setWaterModal(null)
      setMessage('')
      await loadFeed()
    } catch { toast.error('Lỗi tưới') }
    finally { setWatering(false) }
  }

  const handleFriendAction = async (id: string, action: 'accept' | 'reject' | 'delete') => {
    try {
      const method = action === 'delete' ? 'DELETE' : 'PATCH'
      const body = action === 'delete' ? undefined : JSON.stringify({ action })
      const res = await fetch(`/api/community/friends/${id}`, {
        method,
        headers: body ? { 'Content-Type': 'application/json' } : undefined,
        body,
      })
      const d = await res.json()
      if (!res.ok) { toast.error(d.error); return }
      toast.success('Thành công')
      await loadFriends()
    } catch { toast.error('Lỗi') }
  }

  const handleSearch = async () => {
    if (!search.trim()) return
    const res = await fetch(`/api/community/friends/search?q=${encodeURIComponent(search)}`)
    const d = await res.json()
    setSearchResults(d.users || [])
  }

  const handleAddFriend = async (receiverId: string) => {
    const res = await fetch('/api/community/friends', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ receiverId }),
    })
    const d = await res.json()
    if (!res.ok) { toast.error(d.error); return }
    toast.success('Đã gửi lời mời')
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center">Đang tải...</div>

  return (
    <div className="min-h-screen bg-stone-50">
<main className="max-w-3xl mx-auto px-4 py-6">
        {tab === 'feed' && (
          <div className="space-y-4">
            {session && (
              <form onSubmit={handlePost} className="bg-white rounded-xl border p-4">
                <textarea
                  className="w-full px-3 py-2 border rounded-lg resize-none"
                  rows={3}
                  placeholder="Chia sẻ cảm nghĩ về cây xanh..."
                  value={postContent}
                  onChange={(e) => setPostContent(e.target.value)}
                  maxLength={2000}
                />
                <div className="flex justify-end mt-2">
                  <button type="submit" disabled={posting || !postContent.trim()} className="btn-primary text-sm">
                    {posting ? 'Đang đăng...' : 'Đăng bài'}
                  </button>
                </div>
              </form>
            )}

            {feed.length === 0 ? (
              <p className="text-center text-stone-500 py-12">Chưa có hoạt động nào</p>
            ) : (
              feed.map((item, idx) => (
                <div key={idx} className="bg-white rounded-xl border p-4">
                  {item.type === 'post' ? (
                    <>
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                          {(item.data.author.name || item.data.author.userCode)[0]}
                        </div>
                        <div>
                          <p className="text-sm font-medium">{item.data.author.name || item.data.author.userCode}</p>
                          <p className="text-xs text-stone-400">{new Date(item.createdAt).toLocaleString('vi-VN')}</p>
                        </div>
                      </div>
                      <p className="text-sm whitespace-pre-wrap">{item.data.content}</p>
                    </>
                  ) : (
                    <Link href={`/cay/${item.data.id}`} className="block">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                          {(item.data.owner.name || item.data.owner.userCode)[0]}
                        </div>
                        <div>
                          <p className="text-sm font-medium">{item.data.owner.name || item.data.owner.userCode}</p>
                          <p className="text-xs text-stone-400">vừa cập nhật cây</p>
                        </div>
                      </div>
                      <p className="font-medium">{item.data.name}</p>
                      <p className="text-sm text-stone-500">
                        {item.data.species.name} • {getRegionLabel(item.data.species.region)}
                      </p>
                      <p className="text-sm mt-1">
                        <span className="text-green-700 font-medium">{item.data.waterDrops}</span> giọt •{' '}
                        {getStageLabel(item.data.stage)}
                      </p>
                      {session && session.user.id !== item.data.owner.id && item.data.stage !== 'COMPLETED' && (
                        <button
                          onClick={(e) => { e.preventDefault(); setWaterModal(item.data) }}
                          className="btn-primary w-full mt-3 text-sm"
                        >
                          💧 Tưới nước
                        </button>
                      )}
                    </Link>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'friends' && (
          <div className="space-y-6">
            {!session && <p className="text-center text-stone-500 py-8">Đăng nhập để xem bạn bè</p>}
            {session && (
              <>
                <section>
                  <h2 className="font-semibold mb-3">Bạn bè ({friends.friends.length})</h2>
                  {friends.friends.length === 0 ? (
                    <p className="text-sm text-stone-500">Chưa có bạn bè</p>
                  ) : (
                    <div className="space-y-2">
                      {friends.friends.map((f: any) => {
                        const other = f.senderId === (session.user as any).id ? f.receiver : f.sender
                        return (
                          <div key={f.id} className="bg-white rounded-lg border p-3 flex justify-between items-center">
                            <div className="flex items-center gap-2">
                              <div className="w-9 h-9 rounded-full bg-green-100 flex items-center justify-center">
                                {(other.name || other.userCode)[0]}
                              </div>
                              <div>
                                <p className="text-sm font-medium">{other.name || other.userCode}</p>
                                <p className="text-xs text-stone-400">{other.userCode}</p>
                              </div>
                            </div>
                            <button
                              onClick={() => handleFriendAction(f.id, 'delete')}
                              className="text-xs text-red-600 hover:underline"
                            >
                              Xóa bạn
                            </button>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </section>

                {friends.incoming.length > 0 && (
                  <section>
                    <h2 className="font-semibold mb-3">Lời mời kết bạn ({friends.incoming.length})</h2>
                    <div className="space-y-2">
                      {friends.incoming.map((f: any) => (
                        <div key={f.id} className="bg-white rounded-lg border p-3 flex justify-between items-center">
                          <div>
                            <p className="text-sm font-medium">{f.sender.name || f.sender.userCode}</p>
                            <p className="text-xs text-stone-400">{f.sender.userCode}</p>
                          </div>
                          <div className="flex gap-2">
                            <button onClick={() => handleFriendAction(f.id, 'accept')} className="btn-primary text-xs py-1">
                              Chấp nhận
                            </button>
                            <button onClick={() => handleFriendAction(f.id, 'reject')} className="btn-secondary text-xs py-1">
                              Từ chối
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </>
            )}
          </div>
        )}

        {tab === 'find' && (
          <div>
            <div className="flex gap-2 mb-4">
              <input
                className="flex-1 px-3 py-2 border rounded-lg"
                placeholder="Tìm theo mã người dùng (CM-XXXXXX)"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
              <button onClick={handleSearch} className="btn-primary">Tìm</button>
            </div>
            <div className="space-y-2">
              {searchResults.map((u) => (
                <div key={u.id} className="bg-white rounded-lg border p-3 flex justify-between items-center">
                  <div>
                    <p className="text-sm font-medium">{u.name || u.userCode}</p>
                    <p className="text-xs text-stone-400">{u.userCode}</p>
                  </div>
                  <button onClick={() => handleAddFriend(u.id)} className="btn-primary text-xs py-1">
                    Kết bạn
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {waterModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-6">
            <h2 className="text-lg font-bold mb-3">Tưới nước cho {waterModal.name}</h2>
            <div className="flex gap-2 mb-2">
              {[1, 3, 5, 10].map((n) => (
                <button key={n} onClick={() => setAmount(n)}
                  className={`flex-1 py-2 rounded-lg border text-sm ${
                    amount === n ? 'bg-green-600 text-white border-green-600' : 'border-stone-300'
                  }`}>{n}</button>
              ))}
            </div>
            <input type="number" className="w-full px-3 py-2 border rounded-lg mb-3"
              value={amount} onChange={(e) => setAmount(parseInt(e.target.value) || 1)} />
            <input className="w-full px-3 py-2 border rounded-lg mb-4" placeholder="Lời nhắn..."
              value={message} onChange={(e) => setMessage(e.target.value)} maxLength={200} />
            <div className="flex gap-3">
              <button onClick={() => setWaterModal(null)} className="btn-secondary flex-1">Hủy</button>
              <button onClick={handleWater} disabled={watering} className="btn-primary flex-1">
                {watering ? 'Đang tưới...' : `Tưới ${amount} giọt`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
