"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, CheckCircle2, ArrowLeft } from "lucide-react";
import {
  getEffectivePassword,
  getProfileAvatar,
  setSession,
  type UserRole,
} from "@/lib/parent-store";

const MOCK_USERS: { email: string; password: string; role: UserRole; name: string }[] = [
  { email: "admin@nextgen.com", password: "123", role: "admin", name: "Admin NextGen" },
  { email: "teacher@nextgen.com", password: "123", role: "teacher", name: "Pengajar NextGen" },
  { email: "parent@nextgen.com", password: "123", role: "parent", name: "Siti Rahmawati" },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole>(() => {
    if (typeof window === "undefined") return "parent";
    const params = new URLSearchParams(window.location.search);
    const role = params.get("role");
    if (role === "parent" || role === "teacher" || role === "admin") {
      return role;
    }
    if (params.get("registered") === "true") return "parent";
    return "parent";
  });
  const [error, setError] = useState("");
  const [justRegistered] = useState(() => {
    if (typeof window === "undefined") return false;
    const params = new URLSearchParams(window.location.search);
    return params.get("registered") === "true";
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const preselectProgram = params.get("program");
    if (preselectProgram) {
      localStorage.setItem("nextgen_preselected_program", preselectProgram);
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const emailNormalized = email.trim().toLowerCase();
    let user = MOCK_USERS.find(
      (u) =>
        u.email === emailNormalized &&
        getEffectivePassword(u.email, u.password) === password &&
        u.role === selectedRole
    );

    if (!user && selectedRole === "parent") {
      const storedUsers = JSON.parse(localStorage.getItem("nextgen_users") || "[]");
      const found = storedUsers.find(
        (u: { email: string; password: string; role: string; name: string }) =>
          u.email.toLowerCase() === emailNormalized &&
          u.password === password &&
          u.role === "parent"
      );
      if (found) {
        user = {
          email: found.email,
          password: found.password,
          role: "parent",
          name: found.name || "Orang Tua",
        };
      }
    }

    if (user) {
      setSession({
        email: user.email,
        name: user.name,
        role: user.role,
        avatarDataUrl: getProfileAvatar(user.email),
      });
      if (user.role === "admin") {
        localStorage.removeItem("nextgen_preselected_program");
        router.push("/admin");
      } else if (user.role === "teacher") {
        localStorage.removeItem("nextgen_preselected_program");
        router.push("/teacher");
      } else {
        const preselectedProgram = localStorage.getItem("nextgen_preselected_program");
        localStorage.removeItem("nextgen_preselected_program");
        if (preselectedProgram) {
          router.push(`/parent?program=${encodeURIComponent(preselectedProgram)}`);
        } else {
          router.push("/parent");
        }
      }
    } else {
      setError("Email, kata sandi, atau pilihan role tidak sesuai.");
    }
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
      <h2 className="text-center text-2xl font-bold text-slate-900 mb-6">Masuk ke Sistem</h2>

      {justRegistered && (
        <div
          role="status"
          className="mb-6 flex items-start gap-3 rounded-xl bg-success-soft border border-success/20 p-3.5 text-sm text-success"
        >
          <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
          <span>
            Akun orang tua berhasil dibuat! Silakan masuk untuk memilih program bimbel.
          </span>
        </div>
      )}
      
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
