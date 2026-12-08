export default function PolicyPage() {
  return (
    <div className="min-h-screen bg-stone-50">
      <main className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold text-center mb-10">Chính sách</h1>
        <div className="space-y-6">
          {[
            { t: '🔒 Chính sách bảo mật', items: [
              'Chúng tôi chỉ thu thập email, tên, số điện thoại để phục vụ tài khoản.',
              'Không chia sẻ thông tin cá nhân cho bên thứ ba.',
              'Mật khẩu được mã hóa bcrypt, không lưu plaintext.',
              'Bạn có quyền xóa tài khoản bất cứ lúc nào.',
            ]},
            { t: '🛒 Chính sách mua hàng', items: [
              'Giá sản phẩm hiển thị bằng VNĐ, đã bao gồm VAT.',
              'Đơn hàng được xác nhận trong vòng 24h.',
              'Có thể hủy đơn khi đơn ở trạng thái "Chờ xác nhận".',
              'Mã giảm giá áp dụng 1 lần/tài khoản.',
            ]},
            { t: '🚚 Chính sách giao hàng', items: [
              'Miễn phí vận chuyển cho đơn từ 300.000đ.',
              'Giao hàng toàn quốc 2-5 ngày làm việc.',
              'Có theo dõi đơn hàng qua trang Đơn hàng.',
              'Không giao hàng vào ngày lễ, Tết.',
            ]},
            { t: '↩️ Chính sách đổi trả', items: [
              'Đổi trả trong 7 ngày kể từ khi nhận hàng.',
              'Sản phẩm còn nguyên tem mác, chưa sử dụng.',
              'Hoàn tiền trong 5-7 ngày làm việc.',
              'Liên hệ hotline để được hỗ trợ.',
            ]},
            { t: '💧 Chính sách giọt nước', items: [
              'Giọt nước chỉ dùng để trồng cây ảo, tặng bạn bè.',
              'Không quy đổi ra tiền mặt.',
              'Mỗi hành động nhận thưởng có điều kiện rõ ràng.',
              'Hệ thống chống cộng trùng, gian lận.',
            ]},
          ].map((s) => (
            <div key={s.t} className="bg-white rounded-xl border p-6">
              <h2 className="text-lg font-bold mb-3">{s.t}</h2>
              <ul className="space-y-2 text-sm text-stone-600">
                {s.items.map((i, idx) => <li key={idx} className="flex gap-2"><span>•</span>{i}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
