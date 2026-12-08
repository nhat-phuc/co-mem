# 🌿 Cỏ Mềm — Hệ sinh thái thương mại điện tử & cộng đồng xanh

## Cài đặt

```bash
npm install
cp .env.example .env
# Sửa DATABASE_URL, NEXTAUTH_SECRET
npx prisma db push
npm run db:seed
npm run dev
```

Mở http://localhost:3000

## Tài khoản mặc định
- Super Admin: super@comem.vn / Admin@123456
- Admin: admin@comem.vn / Admin@123456
- User: user@comem.vn / User@123456

## Scripts
- `npm run dev` — Dev server
- `npm run build` — Build production
- `npm run db:push` — Push schema
- `npm run db:seed` — Seed dữ liệu
- `bash scripts/check-all.sh` — Kiểm tra toàn diện

## Công nghệ
Next.js 14, TypeScript, Prisma, PostgreSQL, NextAuth, Tailwind CSS

## Tính năng
- Auth (đăng ký, đăng nhập, quên MK, reset)
- Ví giọt nước + điểm danh + nhiệm vụ + thành tựu
- Trồng cây ảo (14 loài, 4 giai đoạn)
- Cộng đồng (feed, kết bạn, xếp hạng)
- Thương mại (sản phẩm, giỏ hàng, coupon, đơn hàng, thanh toán, vận chuyển)
- Admin 19 trang (users, products, orders, missions, coupons, payments, shipments, settings...)
- Trang chủ 18 section động (admin bật/tắt)

## Giới hạn (cần bổ sung production)
- Thanh toán VNPay/Momo: mock
- Gửi mail: console.log
- Upload ảnh: nhập URL
- Google Maps: list theo miền

## License
MIT
