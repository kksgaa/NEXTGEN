"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, ChevronDown, Eye, EyeOff } from "lucide-react";
import {
  getEffectivePassword,
  getProfileAvatar,
  setSession,
  type UserRole,
} from "@/lib/parent-store";

const MOCK_USERS: { email: string; password: string; role: UserRole; name: string }[] = [
  { email: "admin@nextgen.com", password: "123", role: "admin", name: "Pengelola NextGen" },
  { email: "teacher@nextgen.com", password: "123", role: "teacher", name: "Pengajar NextGen" },
  { email: "parent@nextgen.com", password: "123", role: "parent", name: "Siti Rahmawati" },
];

export default function AuthSlider({ initialMode }: { initialMode: "login" | "register" }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isRegister, setIsRegister] = useState(initialMode === "register");

  // Login states
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole>(() => {
    const role = searchParams.get("role");
    if (role === "parent" || role === "teacher" || role === "admin") return role;
    return "parent";
  });
  const [loginError, setLoginError] = useState("");
  const [justRegistered, setJustRegistered] = useState(
    () => searchParams.get("registered") === "true"
  );

  // Register states (Orang Tua only)
  const [registerData, setRegisterData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [registerError, setRegisterError] = useState("");

  const preselectedProgram = searchParams.get("program");
  const preselectedLevel = searchParams.get("level");

  useEffect(() => {
    if (preselectedProgram) {
      localStorage.setItem("nextgen_preselected_program", preselectedProgram);
    }
    if (preselectedLevel) {
      localStorage.setItem("nextgen_preselected_level", preselectedLevel);
    }
  }, [preselectedProgram, preselectedLevel]);

  const switchMode = (nextRegister: boolean) => {
    setLoginError("");
    setRegisterError("");
    setIsRegister(nextRegister);
    if (typeof window !== "undefined") {
      const targetUrl = nextRegister ? "/register" : "/login";
      window.history.replaceState(null, "", targetUrl);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");

    const emailNormalized = loginEmail.trim().toLowerCase();
    let user: { email: string; role: UserRole; name: string } | null = null;

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: emailNormalized,
          password: loginPassword,
          role: selectedRole,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          user?: { email: string; role: UserRole; name: string };
        };
        if (data.user) {
          user = data.user;
        }
      }
    } catch {
      // Fallback ke store lokal bila server belum merespons
    }

    if (!user) {
      const mockMatch = MOCK_USERS.find(
        (u) =>
          u.email === emailNormalized &&
          getEffectivePassword(u.email, u.password) === loginPassword &&
          u.role === selectedRole
      );
      if (mockMatch) {
        user = { email: mockMatch.email, role: mockMatch.role, name: mockMatch.name };
      }
    }

    if (!user && selectedRole === "parent") {
      const storedUsers = JSON.parse(localStorage.getItem("nextgen_users") || "[]");
      const found = storedUsers.find(
        (u: { email: string; password: string; role: string; name: string }) =>
          u.email.toLowerCase() === emailNormalized &&
          u.password === loginPassword &&
          u.role === "parent"
      );
      if (found) {
        user = {
          email: found.email,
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
        localStorage.removeItem("nextgen_preselected_level");
        router.push("/admin");
      } else if (user.role === "teacher") {
        localStorage.removeItem("nextgen_preselected_program");
        localStorage.removeItem("nextgen_preselected_level");
        router.push("/teacher");
      } else {
        const storedProgram = localStorage.getItem("nextgen_preselected_program");
        const storedLevel = localStorage.getItem("nextgen_preselected_level");
        localStorage.removeItem("nextgen_preselected_program");
        localStorage.removeItem("nextgen_preselected_level");
        if (storedProgram) {
          const levelQuery = storedLevel ? `&level=${encodeURIComponent(storedLevel)}` : "";
          router.push(`/parent?program=${encodeURIComponent(storedProgram)}${levelQuery}`);
        } else {
          router.push("/parent");
        }
      }
    } else {
      setLoginError("Email, kata sandi, atau pilihan peran akun tidak sesuai.");
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegisterError("");

    if (!registerData.name.trim()) {
      setRegisterError("Nama lengkap wajib diisi.");
      return;
    }
    if (registerData.password.length < 8) {
      setRegisterError("Kata sandi minimal 8 karakter.");
      return;
    }
    if (registerData.password !== registerData.confirmPassword) {
      setRegisterError("Kata sandi tidak cocok.");
      return;
    }

    const emailLower = registerData.email.trim().toLowerCase();
    const storedUsers = JSON.parse(localStorage.getItem("nextgen_users") || "[]");
    const existsLocally =
      emailLower === "parent@nextgen.com" ||
      storedUsers.some((u: { email: string }) => u.email.toLowerCase() === emailLower);

    if (existsLocally) {
      setRegisterError("Email sudah terdaftar. Silakan masuk menggunakan akun Anda.");
      return;
    }

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: registerData.name.trim(),
          email: emailLower,
          password: registerData.password,
        }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setRegisterError(data.error || "Email sudah terdaftar atau tidak valid.");
        return;
      }
    } catch {
      // Lanjut simpan lokal jika jaringan terputus
    }

    const newUser = {
      name: registerData.name.trim(),
      email: emailLower,
      password: registerData.password,
      role: "parent",
    };

    localStorage.setItem("nextgen_users", JSON.stringify([...storedUsers, newUser]));

    if (preselectedProgram) {
      localStorage.setItem("nextgen_preselected_program", preselectedProgram);
    }

    setSelectedRole("parent");
    setLoginEmail(emailLower);
    setLoginPassword("");
    setRegisterData({ name: "", email: "", password: "", confirmPassword: "" });
    setJustRegistered(true);
    switchMode(false);
  };

  return (
    <div className="relative w-full max-w-[880px] mx-auto bg-white rounded-[28px] shadow-2xl overflow-hidden border border-white/30">
      {/* Desktop Double-Slider Layout */}
      <div className="hidden md:block relative min-h-[580px] w-full">
        {/* Left Half: Login Form */}
        <div
          className={`absolute inset-y-0 left-0 w-1/2 p-8 lg:p-10 flex flex-col justify-center transition-all duration-700 ease-[cubic-bezier(0.65,0,0.35,1)] ${
            isRegister
              ? "translate-x-full opacity-0 pointer-events-none z-0"
              : "translate-x-0 opacity-100 z-20"
          }`}
        >
          <span className="text-lg font-bold tracking-tight text-primary mb-1">
            /nextgen
          </span>
          <h2 className="text-2xl font-bold text-slate-900 mb-5">Masuk ke Sistem</h2>

          {justRegistered && (
            <div
              role="status"
              className="mb-4 flex items-start gap-2.5 rounded-xl bg-success-soft border border-success/20 p-3 text-xs text-success"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>Akun orang tua berhasil dibuat! Silakan masuk.</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email</label>
              <input
                type="email"
                required
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-biru-primer focus:border-biru-primer outline-none transition-all"
                placeholder="nama@email.com"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Kata Sandi
              </label>
              <div className="relative">
                <input
                  type={showLoginPassword ? "text" : "password"}
                  required
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-biru-primer focus:border-biru-primer outline-none transition-all pr-10"
                  placeholder="Masukkan kata sandi"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowLoginPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer"
                  aria-label={showLoginPassword ? "Sembunyikan sandi" : "Tampilkan sandi"}
                >
                  {showLoginPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Peran Akun
              </label>
              <div className="relative">
                <select
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value as UserRole)}
                  className="w-full appearance-none px-3.5 py-2.5 pr-10 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-biru-primer focus:border-biru-primer outline-none transition-all cursor-pointer font-medium text-slate-800"
                >
                  <option value="parent">Orang Tua</option>
                  <option value="teacher">Pengajar</option>
                  <option value="admin">Pengelola</option>
                </select>
                <ChevronDown
                  size={16}
                  className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
              </div>
            </div>
            {loginError && <p className="text-red-500 text-xs font-medium">{loginError}</p>}
            <button
              type="submit"
              className="w-full bg-biru-primer text-white py-2.5 rounded-xl text-sm font-bold hover:bg-primary-hover active:scale-[0.99] transition-all shadow-md cursor-pointer"
            >
              Masuk
            </button>
          </form>

          <div className="mt-5 flex justify-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-biru-primer transition-colors"
              aria-label="Kembali ke Beranda"
            >
              <ArrowLeft size={14} />
              Kembali ke Beranda
            </Link>
          </div>
        </div>

        {/* Right Half: Register Form (Orang Tua Only) */}
        <div
          className={`absolute inset-y-0 right-0 w-1/2 p-8 lg:p-10 flex flex-col justify-center transition-all duration-700 ease-[cubic-bezier(0.65,0,0.35,1)] ${
            isRegister
              ? "translate-x-0 opacity-100 z-20"
              : "-translate-x-full opacity-0 pointer-events-none z-0"
          }`}
        >
          <span className="text-lg font-bold tracking-tight text-primary mb-1">
            /nextgen
          </span>
          <h2 className="text-2xl font-bold text-slate-900 mb-1">Daftar Akun Orang Tua</h2>
          <p className="text-xs text-slate-500 mb-4">
            Khusus pendaftaran akun orang tua / wali siswa NextGen.
          </p>

          <form onSubmit={handleRegister} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nama Lengkap
              </label>
              <input
                type="text"
                required
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-biru-primer focus:border-biru-primer outline-none transition-all"
                placeholder="Contoh: Budi Santoso"
                value={registerData.name}
                onChange={(e) => setRegisterData({ ...registerData, name: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
              <input
                type="email"
                required
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-biru-primer focus:border-biru-primer outline-none transition-all"
                placeholder="nama@email.com"
                value={registerData.email}
                onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Kata Sandi
              </label>
              <div className="relative">
                <input
                  type={showRegisterPassword ? "text" : "password"}
                  required
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-biru-primer focus:border-biru-primer outline-none transition-all pr-10"
                  placeholder="Minimal 8 karakter"
                  value={registerData.password}
                  onChange={(e) =>
                    setRegisterData({ ...registerData, password: e.target.value })
                  }
                />
                <button
                  type="button"
                  onClick={() => setShowRegisterPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer"
                  aria-label={showRegisterPassword ? "Sembunyikan sandi" : "Tampilkan sandi"}
                >
                  {showRegisterPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Konfirmasi Kata Sandi
              </label>
              <input
                type="password"
                required
                className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:ring-2 focus:ring-biru-primer focus:border-biru-primer outline-none transition-all"
                placeholder="Ulangi kata sandi Anda"
                value={registerData.confirmPassword}
                onChange={(e) =>
                  setRegisterData({ ...registerData, confirmPassword: e.target.value })
                }
              />
            </div>
            {registerError && <p className="text-red-500 text-xs font-medium">{registerError}</p>}
            <button
              type="submit"
              className="w-full bg-accent-strong hover:bg-accent-hover text-white py-2.5 rounded-xl text-sm font-bold active:scale-[0.99] transition-all shadow-md cursor-pointer"
            >
              Daftar Akun Orang Tua
            </button>
          </form>

          <div className="mt-4 flex justify-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-biru-primer transition-colors"
              aria-label="Kembali ke Beranda"
            >
              <ArrowLeft size={14} />
              Kembali ke Beranda
            </Link>
          </div>
        </div>

        {/* Sliding Colored Overlay Panel */}
        <div
          className={`absolute inset-y-0 left-0 w-1/2 z-30 overflow-hidden bg-gradient-to-br from-[#0F2C59] via-primary to-[#1E6EA3] text-white transition-all duration-700 ease-[cubic-bezier(0.65,0,0.35,1)] ${
            isRegister
              ? "translate-x-0 rounded-r-[64px]"
              : "translate-x-full rounded-l-[64px]"
          }`}
        >
          <div className="relative h-full w-full flex flex-col items-center justify-center text-center px-10">
            {isRegister ? (
              <div className="space-y-4 max-w-xs">
                <h3 className="text-2xl font-bold leading-snug">Selamat Datang Kembali!</h3>
                <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
                  Sudah punya akun? Masuk ke portal untuk melihat jadwal belajar dan presensi anak.
                </p>
                <button
                  type="button"
                  onClick={() => switchMode(false)}
                  className="mt-2 px-8 py-2.5 rounded-full border-2 border-white/85 text-xs font-bold uppercase tracking-wider text-white hover:bg-white hover:text-primary transition cursor-pointer"
                >
                  Masuk
                </button>
              </div>
            ) : (
              <div className="space-y-4 max-w-xs">
                <h3 className="text-2xl font-bold leading-snug">Halo, Ayah &amp; Bunda!</h3>
                <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
                  Daftar akun orang tua untuk memilih program bimbel dan memantau perkembangan anak.
                </p>
                <button
                  type="button"
                  onClick={() => switchMode(true)}
                  className="mt-2 px-8 py-2.5 rounded-full border-2 border-white/85 text-xs font-bold uppercase tracking-wider text-white hover:bg-white hover:text-primary transition cursor-pointer"
                >
                  Daftar Akun
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Layout */}
      <div className="md:hidden p-6 sm:p-8">
        {!isRegister ? (
          <div>
            <span className="text-base font-bold tracking-tight text-primary block mb-1">
              /nextgen
            </span>
            <h2 className="text-2xl font-bold text-slate-900 mb-4">Masuk ke Sistem</h2>
            {justRegistered && (
              <div
                role="status"
                className="mb-4 flex items-start gap-2.5 rounded-xl bg-success-soft border border-success/20 p-3 text-xs text-success"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>Akun orang tua berhasil dibuat! Silakan masuk.</span>
              </div>
            )}
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-biru-primer outline-none"
                  placeholder="nama@email.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Kata Sandi</label>
                <input
                  type={showLoginPassword ? "text" : "password"}
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-biru-primer outline-none"
                  placeholder="Masukkan kata sandi"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Peran Akun
                </label>
                <div className="relative">
                  <select
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value as UserRole)}
                    className="w-full appearance-none px-4 py-2.5 pr-10 rounded-xl border border-slate-300 focus:ring-2 focus:ring-biru-primer outline-none bg-white font-medium text-slate-800"
                  >
                    <option value="parent">Orang Tua</option>
                    <option value="teacher">Pengajar</option>
                    <option value="admin">Pengelola</option>
                  </select>
                  <ChevronDown
                    size={16}
                    className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                </div>
              </div>
              {loginError && <p className="text-red-500 text-xs font-medium">{loginError}</p>}
              <button
                type="submit"
                className="w-full bg-biru-primer text-white py-3 rounded-xl font-bold"
              >
                Masuk
              </button>
            </form>
            <div className="mt-4 flex justify-center">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-biru-primer transition-colors"
              >
                <ArrowLeft size={14} />
                Kembali ke Beranda
              </Link>
            </div>
            <p className="mt-5 text-center text-sm text-slate-600">
              Belum punya akun orang tua?{" "}
              <button
                type="button"
                onClick={() => switchMode(true)}
                className="text-accent-strong font-bold hover:underline"
              >
                Daftar Akun
              </button>
            </p>
          </div>
        ) : (
          <div>
            <span className="text-base font-bold tracking-tight text-primary block mb-1">
              /nextgen
            </span>
            <h2 className="text-2xl font-bold text-slate-900 mb-1">Daftar Akun Orang Tua</h2>
            <p className="text-xs text-slate-500 mb-5">
              Khusus pendaftaran akun orang tua / wali siswa NextGen.
            </p>
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-biru-primer outline-none"
                  placeholder="Contoh: Budi Santoso"
                  value={registerData.name}
                  onChange={(e) => setRegisterData({ ...registerData, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-biru-primer outline-none"
                  placeholder="nama@email.com"
                  value={registerData.email}
                  onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Kata Sandi
                </label>
                <input
                  type="password"
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-biru-primer outline-none"
                  placeholder="Minimal 8 karakter"
                  value={registerData.password}
                  onChange={(e) =>
                    setRegisterData({ ...registerData, password: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Konfirmasi Kata Sandi
                </label>
                <input
                  type="password"
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-biru-primer outline-none"
                  placeholder="Ulangi kata sandi Anda"
                  value={registerData.confirmPassword}
                  onChange={(e) =>
                    setRegisterData({ ...registerData, confirmPassword: e.target.value })
                  }
                />
              </div>
              {registerError && <p className="text-red-500 text-xs font-medium">{registerError}</p>}
              <button
                type="submit"
                className="w-full bg-accent-strong text-white py-3 rounded-xl font-bold"
              >
                Daftar Akun Orang Tua
              </button>
            </form>
            <div className="mt-4 flex justify-center">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-biru-primer transition-colors"
              >
                <ArrowLeft size={14} />
                Kembali ke Beranda
              </Link>
            </div>
            <p className="mt-5 text-center text-sm text-slate-600">
              Sudah punya akun?{" "}
              <button
                type="button"
                onClick={() => switchMode(false)}
                className="text-biru-primer font-bold hover:underline"
              >
                Masuk
              </button>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
