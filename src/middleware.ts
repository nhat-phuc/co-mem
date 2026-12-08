import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'

export default withAuth(
  function middleware(req) {
    const { pathname } = req.nextUrl
    const token = req.nextauth.token

    // Bảo vệ /admin: chỉ ADMIN
    if (pathname.startsWith('/admin') && token?.role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/', req.url))
    }
    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
    pages: { signIn: '/dang-nhap' },
  }
)

export const config = {
  matcher: [
    '/admin/:path*',
    '/cay/:path*',
    '/ho-so/:path*',
    '/gio-hang/:path*',
    '/don-hang/:path*',
    '/thong-bao/:path*',
  ],
}
