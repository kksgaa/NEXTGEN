"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedProgram = searchParams.get("program");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [error, setError] = useState("");

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!formData.name.trim()) {
      setError("Nama lengkap wajib diisi.");
      return;
    }
    if (formData.password.length < 8) {
      setError("Kata sandi minimal 8 karakter.");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Kata sandi tidak cocok.");
      return;
    }

    const storedUsers = JSON.parse(localStorage.getItem("nextgen_users") || "[]");
    const emailLower = formData.email.trim().toLowerCase();
    const exists =
      emailLower === "parent@nextgen.com" ||
      storedUsers.some((u: { email: string }) => u.email.toLowerCase() === emailLower);

    if (exists) {
      setError("Email sudah terdaftar. Silakan masuk menggunakan akun Anda.");
      return;
    }

    const newUser = {
      name: formData.name.trim(),
      email: emailLower,
      password: formData.password,
      role: "parent",
    };

    localStorage.setItem("nextgen_users", JSON.stringify([...storedUsers, newUser]));

    if (preselectedProgram) {
      localStorage.setItem("nextgen_preselected_program", preselectedProgram);
    }

    router.push("/login?registered=true");
  };

  return (
    <>
      <Link
        href="/"
        className="mb-4 flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-biru-primer transition-colors focus-visible:ring-2 focus-visible:ring-biru-primer focus-visible:outline-none rounded"
        aria-label="Kembali ke Beranda"
      >
        <ArrowLeft size={16} />
        Kembali ke Beranda
      </Link>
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
          className="w-full bg-biru-primer text-white py-3 rounded-xl font-bold hover:opacity-90 active:scale-95 transition-all shadow-md mt-4 focus-visible:ring-2 focus-visible:ring-biru-primer focus-visible:outline-none"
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

export default function RegisterPage() {
  return (
    <Suspense fallback={null}>
      <RegisterForm />
    </Suspense>
  );
}
