import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <h2 className="text-2xl font-bold">404 - Không tìm thấy trang</h2>
        <Link href="/" className="mt-4 inline-block rounded bg-blue-600 px-4 py-2 text-white">Về trang chủ</Link>
      </div>
    </div>
  );
}
