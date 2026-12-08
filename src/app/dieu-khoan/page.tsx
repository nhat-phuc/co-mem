export default function TermsPage() {
  return (
    <div className="min-h-screen bg-stone-50">
      <main className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold text-center mb-10">Điều khoản sử dụng</h1>
        <div className="bg-white rounded-xl border p-6 space-y-4 text-sm text-stone-600">
          <p><b>1. Chấp nhận điều khoản:</b> Khi đăng ký tài khoản, bạn đồng ý với các điều khoản này.</p>
          <p><b>2. Tài khoản:</b> Bạn chịu trách nhiệm bảo mật mật khẩu. Không chia sẻ tài khoản cho người khác.</p>
          <p><b>3. Nội dung:</b> Không đăng nội dung vi phạm pháp luật, xúc phạm, spam. Chúng tôi có quyền xóa.</p>
          <p><b>4. Giọt nước:</b> Là điểm thưởng nội bộ, không quy đổi ra tiền. Hệ thống có quyền thu hồi nếu phát hiện gian lận.</p>
          <p><b>5. Mua bán:</b> Giao dịch tuân theo chính sách mua hàng, giao hàng, đổi trả.</p>
          <p><b>6. Quyền sở hữu trí tuệ:</b> Logo, nội dung, code thuộc Cỏ Mềm. Không sao chép khi chưa cho phép.</p>
          <p><b>7. Chấm dứt:</b> Chúng tôi có quyền khóa tài khoản vi phạm mà không cần báo trước.</p>
          <p><b>8. Thay đổi:</b> Điều khoản có thể thay đổi, thông báo qua email.</p>
          <p className="pt-4 border-t"><b>Cập nhật lần cuối:</b> {new Date().toLocaleDateString('vi-VN')}</p>
        </div>
      </main>
    </div>
  )
}
