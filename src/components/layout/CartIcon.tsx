'use client'

import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'

export function CartIcon() {
  const { data: session } = useSession()
  const [count, setCount] = useState(0)

  const load = async () => {
    if (!session) { setCount(0); return }
    try {
      const r = await fetch('/api/cart')
      if (!r.ok) return
      const d = await r.json()
      const total = (d.items || []).reduce((sum: number, item: any) => sum + (item.quantity || 0), 0)
      setCount(total)
    } catch {}
  }

  useEffect(() => {
    load()
    // Poll mỗi 30s
    const t = setInterval(load, 30000)
    return () => clearInterval(t)
  }, [session])

  if (!session) return null

  return (
    <Link
      href="/gio-hang"
      className="relative w-9 h-9 rounded-full hover:bg-stone-100 flex items-center justify-center"
      aria-label="Giỏ hàng"
    >
      🛒
      {count > 0 && (
        <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[10px] rounded-full min-w-[16px] h-4 px-1 flex items-center justify-center font-medium">
          {count > 99 ? '99+' : count}
        </span>
      )}
    </Link>
  )
}
