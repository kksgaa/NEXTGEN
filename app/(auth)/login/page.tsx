"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";

const MOCK_USERS = [
  { email: "admin@nextgen.com", password: "123", role: "admin" },
  { email: "teacher@nextgen.com", password: "123", role: "teacher" },
  { email: "parent@nextgen.com", password: "123", role: "parent" },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState<"parent" | "teacher" | "admin">("parent");
  const [error, setError] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    let user = MOCK_USERS.find(u => u.email === email && u.password === password && u.role === selectedRole);

    if (!user && selectedRole === "parent") {
      const storedUsers = JSON.parse(localStorage.getItem("nextgen_users") || "[]");
      user = storedUsers.find((u: any) => u.email === email && u.password === password && u.role === "parent");
    }

    if (user) {
      if (user.role === "admin") router.push("/admin");
      else if (user.role === "teacher") router.push("/teacher");
      else router.push("/parent");
    } else {
      setError("Email, kata sandi, atau pilihan role tidak sesuai.");
    }
  };

  return (
    <>
      <h2 className="text-center text-2xl font-bold text-slate-900 mb-8">Masuk ke Sistem</h2>
      
      {/* Role Selection */}
      <div className="grid grid-cols-3 gap-2 mb-8 p-1 bg-slate-100 rounded-xl">
        {(["parent", "teacher", "admin"] as const).map((role) => (
          <button
            key={role}
            onClick={() => setSelectedRole(role)}
            className={`py-2 text-xs font-bold rounded-lg transition-all capitalize ${
              selectedRole === role 
                ? "bg-biru-primer text-white shadow-sm" 
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            {role === "parent" ? "Orang Tua" : role === "teacher" ? "Pengajar" : "Admin"}
          </button>
        ))}
      </div>

      <form onSubmit={handleLogin} className="space-y-6">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">Email</label>
          <input
            type="email"
            required
            className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-biru-primer focus:border-biru-primer outline-none transition-all"
            placeholder="nama@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">Kata Sandi</label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              required
              className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-biru-primer focus:border-biru-primer outline-none transition-all pr-12"
              placeholder="masukkan kata sandi anda"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none"
              aria-label={showPassword ? "Sembunyikan sandi" : "Tampilkan sandi"}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>
        {error && <p className="text-red-500 text-sm font-medium">{error}</p>}
        <button
          type="submit"
          className="w-full bg-biru-primer text-white py-3 rounded-xl font-bold hover:opacity-90 active:scale-95 transition-all shadow-md"
        >
          Masuk
        </button>
      </form>
      <p className="mt-8 text-center text-sm text-slate-600 font-medium">
        Belum punya akun?{" "}
        <Link href="/register" className="text-biru-primer font-bold hover:underline">
          Daftar Sekarang
        </Link>
      </p>
    </>
  );
}
