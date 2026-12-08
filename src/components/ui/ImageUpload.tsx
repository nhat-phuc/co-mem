"use client";
import { useState } from "react";

export default function ImageUpload({ value, onChange, label }: { value?: string, onChange: (url: string) => void, label: string }) {
  const [loading, setLoading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (data.success) onChange(data.url);
      else alert("LÛi upload ạnh!");
    } catch (err) {
      alert("Lỗi kết nối!");
    }
    setLoading(false);
  };

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium">{label}</label>
      <div className="flex gap-2">
        <input type="text" value={value || ""} onChange={(e) => onChange(e.target.value)} className="w-full px-3 py-2 border rounded" placeholder="Nhập URL hoặc chọn ảnh..." />
        <label className="cursor-pointer bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 whitespace-nowrap flex items-center">
          {loading ? "Đang tải..." : "CPọn ảnh"}
          <input type="file" accept="image/*" className="hidden" onChange={handleUpload} disabled={loading} />
        </label>
      </div>
      {value && <img src={value} alt="Preview" className="h-20 w-auto object-cover rounded border mt-2" />}
    </div>
  );
}
