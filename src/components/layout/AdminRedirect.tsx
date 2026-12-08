'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

/**
 * Tự động chuyển admin vào /admin khi họ vào trang chủ.
 * Không làm gì nếu user thường hoặc chưa đăng nhập.
 */
export function AdminRedirect() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === 'authenticated' && (session?.user as any)?.role === 'ADMIN') {
      router.replace('/admin')
    }
  }, [status, session, router])

  return null
}
