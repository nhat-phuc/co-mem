export default function AboutPage() {
  return (
    <div className="min-h-screen bg-stone-50">
      <main className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold text-center mb-3">Giới thiệu Cỏ Mềm</h1>
        <p className="text-center text-stone-500 mb-10">Hệ sinh thái xanh kết nối cộng đồng</p>

        <div className="bg-white rounded-xl border p-6 mb-6">
          <h2 className="text-xl font-bold mb-3">🌿 Chúng tôi là ai</h2>
          <p className="text-stone-600 leading-relaxed">
            Cỏ Mềm là nền tảng kết hợp thương mại điện tử, mạng xã hội cộng đồng
            và hệ thống trồng cây ảo. Chúng tôi tin rằng những hành động nhỏ
            có thể tạo ra thay đổi lớn cho môi trường.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-4 mb-6">
          <div className="bg-white rounded-xl border p-6">
            <h3 className="font-bold mb-2">🎯 Sứ mệnh</h3>
            <p className="text-sm text-stone-600">Lan tỏa ý thức bảo vệ môi trường qua hoạt động trồng cây và tiêu dùng xanh.</p>
          </div>
          <div className="bg-white rounded-xl border p-6">
            <h3 className="font-bold mb-2">🌟 Tầm nhìn</h3>
            <p className="text-sm text-stone-600">Trở thành nền tảng cộng đồng xanh lớn nhất Việt Nam vào năm 2030.</p>
          </div>
        </div>

        <div className="bg-white rounded-xl border p-6 mb-6">
          <h2 className="text-xl font-bold mb-4">💡 Giá trị cốt lõi</h2>
          <div className="grid md:grid-cols-3 gap-4">
            <div className="text-center"><div className="text-4xl mb-2">🌱</div><p className="font-medium">Xanh</p><p className="text-xs text-stone-500">Thân thiện môi trường</p></div>
            <div className="text-center"><div className="text-4xl mb-2">🤝</div><p className="font-medium">Cộng đồng</p><p className="text-xs text-stone-500">Kết nối, sẻ chia</p></div>
            <div className="text-center"><div className="text-4xl mb-2">💚</div><p className="font-medium">Bền vững</p><p className="text-xs text-stone-500">Phát triển lâu dài</p></div>
          </div>
        </div>

        <div className="bg-green-50 rounded-xl p-6 text-center">
          <h2 className="text-xl font-bold mb-2">Tham gia cùng chúng tôi</h2>
          <p className="text-stone-600 mb-4">Bắt đầu trồng cây ảo và tích lũy giọt nước ngay hôm nay</p>
          <a href="/dang-ky" className="inline-block bg-green-600 text-white px-6 py-2.5 rounded-lg hover:bg-green-700 font-medium">Đăng ký miễn phí</a>
        </div>
      </main>
    </div>
  )
}
