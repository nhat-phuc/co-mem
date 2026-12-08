import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) throw new Error('Vui lòng nhập đầy đủ thông tin')
        const user = await prisma.user.findUnique({ where: { email: credentials.email } })
        if (!user || !user.passwordHash) throw new Error('Tài khoản không tồn tại')
        const isValid = await bcrypt.compare(credentials.password, user.passwordHash)
        if (!isValid) throw new Error('Mật khẩu không đúng')
        return { id: user.id, email: user.email, name: user.name, role: user.role, waterBalance: user.waterBalance } as any
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id
        token.role = (user as any).role
        token.waterBalance = (user as any).waterBalance
      }
      if (trigger === 'update' && session) {
        if (session.waterBalance !== undefined) token.waterBalance = session.waterBalance
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id;
        (session.user as any).role = token.role;
        (session.user as any).waterBalance = token.waterBalance;
      }
      return session
    },
  },
  pages: { signIn: '/dang-nhap' },
  session: { strategy: 'jwt' },
  secret: process.env.NEXTAUTH_SECRET,
}
