"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [error, setError] = useState("");

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setError("Kata sandi tidak cocok.");
      return;
    }

    const newUser = {
      name: formData.name,
      email: formData.email,
      password: formData.password,
      role: "parent"
    };

    const storedUsers = JSON.parse(localStorage.getItem("nextgen_users") || "[]");
    localStorage.setItem("nextgen_users", JSON.stringify([...storedUsers, newUser]));

    router.push("/login?registered=true");
  };

  return (
    <>
      <h2 className="text-center text-2xl font-bold text-slate-900 mb-8">Daftar Akun Orang Tua</h2>
      <form onSubmit={handleRegister} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">Nama Lengkap</label>
          <input
            type="text"
            required
            className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-biru-primer focus:border-biru-primer outline-none transition-all"
            placeholder="Contoh: Budi Santoso"
            value={formData.name}
            onChange={(e) => setFormData({...formData, name: e.target.value})}
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">Email</label>
          <input
            type="email"
            required
            className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-biru-primer focus:border-biru-primer outline-none transition-all"
            placeholder="nama@email.com"
            value={formData.email}
            onChange={(e) => setFormData({...formData, email: e.target.value})}
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">Kata Sandi</label>
          <input
            type="password"
            required
            className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-biru-primer focus:border-biru-primer outline-none transition-all"
            placeholder="Minimal 8 karakter"
            value={formData.password}
            onChange={(e) => setFormData({...formData, password: e.target.value})}
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1">Konfirmasi Kata Sandi</label>
          <input
            type="password"
            required
            className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-biru-primer focus:border-biru-primer outline-none transition-all"
            placeholder="Ulangi kata sandi Anda"
            value={formData.confirmPassword}
            onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
          />
        </div>
        {error && <p className="text-red-500 text-sm font-medium">{error}</p>}
        <button
          type="submit"
          className="w-full bg-biru-primer text-white py-3 rounded-xl font-bold hover:opacity-90 active:scale-95 transition-all shadow-md mt-4"
        >
          Daftar
        </button>
      </form>
      <p className="mt-8 text-center text-sm text-slate-600 font-medium">
        Sudah punya akun?{" "}
        <Link href="/login" className="text-biru-primer font-bold hover:underline">
          Masuk di sini
        </Link>
      </p>
    </>
  );
}
