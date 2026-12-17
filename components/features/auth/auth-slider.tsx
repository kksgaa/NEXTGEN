"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, ChevronDown, Eye, EyeOff } from "lucide-react";
import {
  clearPanelTabs,
  getProfileAvatar,
  setSession,
  syncSessionCookie,
  type UserRole,
} from "@/lib/parent-store";

export default function AuthSlider({ initialMode }: { initialMode: "login" | "register" }) {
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
  const [justRegistered, setJustRegistered] = useState<false | "parent" | "teacher">(
    () => (searchParams.get("registered") === "true" ? "parent" : false)
  );

  // Register states (Orang Tua & Pengajar)
  const [registerRole, setRegisterRole] = useState<"parent" | "teacher">("parent");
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
    let user: {
      email: string;
      role: UserRole;
      name: string;
      aktif?: boolean;
      approvalStatus?: "pending" | "approved" | "rejected" | "deactivated";
      rejectionReason?: string;
    } | null = null;

    let serverAnswered = false;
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
      serverAnswered = true;
      if (res.ok) {
        const data = (await res.json()) as {
          user?: {
            email: string;
            role: UserRole;
            name: string;
            aktif?: boolean;
            approvalStatus?: "pending" | "approved" | "rejected" | "deactivated";
            rejectionReason?: string;
          };
        };
        if (data.user) {
          user = data.user;
        }
      }
    } catch {
      // Fallback ke store lokal hanya bila server tidak merespons (offline)
    }

    if (!user && !serverAnswered && (selectedRole === "parent" || selectedRole === "teacher")) {
      const storedUsers = JSON.parse(localStorage.getItem("nextgen_users") || "[]");
      const found = storedUsers.find(
        (u: { email: string; password: string; role: string; name: string; aktif?: boolean }) =>
          u.email.toLowerCase() === emailNormalized &&
          u.password === loginPassword &&
          u.role === selectedRole
      );
      if (found) {
        user = {
          email: found.email,
          role: selectedRole,
          name: found.name || (selectedRole === "teacher" ? "Pengajar" : "Orang Tua"),
          aktif: found.aktif ?? (selectedRole === "teacher" ? false : true),
        };
      }
    }

    if (user) {
      clearPanelTabs();
      const sessionPayload = {
        email: user.email,
        name: user.name,
        role: user.role,
        avatarDataUrl: getProfileAvatar(user.email),
        aktif: user.aktif ?? true,
        approvalStatus: user.approvalStatus,
        rejectionReason: user.rejectionReason,
      };
      setSession(sessionPayload);
      await syncSessionCookie(sessionPayload);
      if (user.role === "admin") {
        localStorage.removeItem("nextgen_preselected_program");
        localStorage.removeItem("nextgen_preselected_level");
        window.location.assign("/admin");
      } else if (user.role === "teacher") {
        localStorage.removeItem("nextgen_preselected_program");
        localStorage.removeItem("nextgen_preselected_level");
        window.location.assign("/teacher");
      } else {
        const storedProgram = localStorage.getItem("nextgen_preselected_program");
        const storedLevel = localStorage.getItem("nextgen_preselected_level");
        localStorage.removeItem("nextgen_preselected_program");
        localStorage.removeItem("nextgen_preselected_level");
        if (storedProgram) {
          const levelQuery = storedLevel ? `&level=${encodeURIComponent(storedLevel)}` : "";
          window.location.assign(`/parent?program=${encodeURIComponent(storedProgram)}${levelQuery}`);
        } else {
          window.location.assign("/parent");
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
    const storedUsers = JSON.parse(localStorage.getItem("nextgen_users") || "[]") as {
      email: string;
    }[];

    let registerServerAnswered = false;
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: registerData.name.trim(),
          email: emailLower,
          password: registerData.password,
          role: registerRole,
        }),
      });
      registerServerAnswered = true;
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setRegisterError(data.error || "Email sudah terdaftar atau tidak valid.");
        return;
      }
    } catch {
      const existsLocally = storedUsers.some((u) => u.email.toLowerCase() === emailLower);
      if (existsLocally) {
        setRegisterError("Email sudah terdaftar. Silakan masuk menggunakan akun Anda.");
        return;
      }
    }

    if (!registerServerAnswered) {
      const newUser = {
        name: registerData.name.trim(),
        email: emailLower,
        password: registerData.password,
        role: registerRole,
        aktif: registerRole === "parent",
      };
      const filteredLocal = storedUsers.filter((u) => u.email.toLowerCase() !== emailLower);
      localStorage.setItem("nextgen_users", JSON.stringify([...filteredLocal, newUser]));
    }
    if (registerRole === "parent" && preselectedProgram) {
      localStorage.setItem("nextgen_preselected_program", preselectedProgram);
    }

    setSelectedRole(registerRole);
    setLoginEmail(emailLower);
    setLoginPassword("");
    setRegisterData({ name: "", email: "", password: "", confirmPassword: "" });
    setJustRegistered(registerRole);
    switchMode(false);
  };

  // Mobile: tinggi kartu mengikuti form aktif agar transisi halus & tidak terpotong
  const mobileLoginRef = useRef<HTMLDivElement>(null);
  const mobileRegisterRef = useRef<HTMLDivElement>(null);
  const [mobileHeight, setMobileHeight] = useState<number | null>(null);
  const [mobileReady, setMobileReady] = useState(false);

  useEffect(() => {
    const el = isRegister ? mobileRegisterRef.current : mobileLoginRef.current;
    if (!el) return;
    const update = () => setMobileHeight(el.offsetHeight);
    update();
    const raf = requestAnimationFrame(() => setMobileReady(true));
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [isRegister, registerRole, justRegistered, loginError, registerError]);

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
          <img
            src="/assets/logo-full.png"
            alt="NextGen"
            className="h-12 sm:h-14 w-auto object-contain mb-2 self-start"
          />
          <h2 className="text-2xl font-bold text-slate-900 mb-5">Masuk ke Sistem</h2>

          {justRegistered && (
            <div
              role="status"
              className="mb-4 flex items-start gap-2.5 rounded-xl bg-success-soft border border-success/20 p-3 text-xs text-success"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                {justRegistered === "teacher"
                  ? "Akun pengajar berhasil didaftarkan! Menunggu Persetujuan dari Pengelola sebelum dapat masuk."
                  : "Akun orang tua berhasil dibuat! Silakan masuk."}
              </span>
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
          <img
            src="/assets/logo-full.png"
            alt="NextGen"
            className="h-12 sm:h-14 w-auto object-contain mb-2 self-start"
          />
          <h2 className="text-2xl font-bold text-slate-900 mb-2">
            {registerRole === "teacher" ? "Daftar Akun Pengajar" : "Daftar Akun Orang Tua"}
          </h2>
          <div className="grid grid-cols-2 gap-1.5 mb-3 p-1 bg-slate-100 rounded-xl">
            {(["parent", "teacher"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRegisterRole(r)}
                className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  registerRole === r
                    ? "bg-biru-primer text-white shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                {r === "parent" ? "Orang Tua" : "Pengajar"}
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-500 mb-3">
            {registerRole === "teacher"
              ? "Akun pengajar aktif setelah disetujui (ACC) oleh Pengelola."
              : "Khusus pendaftaran akun orang tua / wali siswa NextGen."}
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
              {registerRole === "teacher" ? "Daftar Akun Pengajar" : "Daftar Akun Orang Tua"}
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
                <h3 className="text-2xl font-bold leading-snug">Bergabung di NextGen!</h3>
                <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
                  Buat akun orang tua atau pengajar untuk mengakses layanan belajar dan portal NextGen.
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
      <div className="md:hidden">
        {/* Banner gradien (padanan panel geser di desktop) */}
        <div
          className={`relative overflow-hidden bg-gradient-to-br from-[#0F2C59] via-primary to-[#1E6EA3] text-white px-6 pt-7 pb-8 transition-[border-radius] duration-700 ease-[cubic-bezier(0.65,0,0.35,1)] ${
            isRegister ? "rounded-br-[48px] rounded-bl-[16px]" : "rounded-bl-[48px] rounded-br-[16px]"
          }`}
        >
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -top-16 h-44 w-44 rounded-full bg-white/10 transition-all duration-700 ease-[cubic-bezier(0.65,0,0.35,1)] ${
              isRegister ? "-left-12" : "left-[calc(100%-7rem)]"
            }`}
          />
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -bottom-20 h-40 w-40 rounded-full bg-white/5 transition-all duration-700 ease-[cubic-bezier(0.65,0,0.35,1)] ${
              isRegister ? "left-[calc(100%-6rem)]" : "-left-10"
            }`}
          />
          <div className="relative grid">
            <div
              aria-hidden={isRegister}
              className={`col-start-1 row-start-1 text-center transition-all duration-500 ease-out ${
                isRegister
                  ? "opacity-0 translate-x-6 invisible"
                  : "opacity-100 translate-x-0 delay-200"
              }`}
            >
              <h3 className="text-xl font-bold leading-snug">Bergabung di NextGen!</h3>
              <p className="mt-1 text-xs text-white/80 leading-relaxed">
                Buat akun orang tua atau pengajar untuk mengakses portal NextGen.
              </p>
            </div>
            <div
              aria-hidden={!isRegister}
              className={`col-start-1 row-start-1 text-center transition-all duration-500 ease-out ${
                isRegister
                  ? "opacity-100 translate-x-0 delay-200"
                  : "opacity-0 -translate-x-6 invisible"
              }`}
            >
              <h3 className="text-xl font-bold leading-snug">Selamat Datang Kembali!</h3>
              <p className="mt-1 text-xs text-white/80 leading-relaxed">
                Sudah punya akun? Masuk untuk melihat jadwal belajar dan presensi anak.
              </p>
            </div>
          </div>
        </div>

        {/* Form bertumpuk dalam satu sel grid: tidak ada yang terpotong, tinggi menyesuaikan form aktif */}
        <div
          className={`grid overflow-hidden ${
            mobileReady ? "transition-[height] duration-700 ease-[cubic-bezier(0.65,0,0.35,1)]" : ""
          }`}
          style={mobileHeight !== null ? { height: mobileHeight } : undefined}
        >
          {/* Login */}
          <div
            ref={mobileLoginRef}
            aria-hidden={isRegister}
            className={`col-start-1 row-start-1 self-start p-6 sm:p-8 transition-all ease-[cubic-bezier(0.65,0,0.35,1)] ${
              isRegister
                ? "-translate-x-10 opacity-0 invisible pointer-events-none duration-300"
                : "translate-x-0 opacity-100 duration-700 delay-150"
            }`}
          >
            <img
              src="/assets/logo-full.png"
              alt="NextGen"
              className="h-12 sm:h-14 w-auto object-contain mb-2"
            />
            <h2 className="text-2xl font-bold text-slate-900 mb-4">Masuk ke Sistem</h2>
            {justRegistered && (
              <div
                role="status"
                className="mb-4 flex items-start gap-2.5 rounded-xl bg-success-soft border border-success/20 p-3 text-xs text-success"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                {justRegistered === "teacher"
                  ? "Akun pengajar berhasil didaftarkan! Menunggu Persetujuan dari Pengelola sebelum dapat masuk."
                  : "Akun orang tua berhasil dibuat! Silakan masuk."}
              </span>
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

          {/* Daftar */}
          <div
            ref={mobileRegisterRef}
            aria-hidden={!isRegister}
            className={`col-start-1 row-start-1 self-start p-6 sm:p-8 transition-all ease-[cubic-bezier(0.65,0,0.35,1)] ${
              isRegister
                ? "translate-x-0 opacity-100 duration-700 delay-150"
                : "translate-x-10 opacity-0 invisible pointer-events-none duration-300"
            }`}
          >
            <img
              src="/assets/logo-full.png"
              alt="NextGen"
              className="h-12 sm:h-14 w-auto object-contain mb-2"
            />
            <h2 className="text-2xl font-bold text-slate-900 mb-2">
              {registerRole === "teacher" ? "Daftar Akun Pengajar" : "Daftar Akun Orang Tua"}
            </h2>
            <div className="grid grid-cols-2 gap-1.5 mb-3 p-1 bg-slate-100 rounded-xl">
              {(["parent", "teacher"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRegisterRole(r)}
                  className={`py-1.5 text-xs font-bold rounded-lg transition-all ${
                    registerRole === r
                      ? "bg-biru-primer text-white shadow-sm"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  {r === "parent" ? "Orang Tua" : "Pengajar"}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-500 mb-4">
              {registerRole === "teacher"
                ? "Akun pengajar aktif setelah disetujui (ACC) oleh Pengelola."
                : "Khusus pendaftaran akun orang tua / wali siswa NextGen."}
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
                {registerRole === "teacher" ? "Daftar Akun Pengajar" : "Daftar Akun Orang Tua"}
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
        </div>
      </div>
    </div>
  );
}
