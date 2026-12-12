"use client";

import { useMemo, useState } from "react";
import { KeyRound, UserCircle } from "lucide-react";
import {
  BIMBEL_PROGRAMS,
  getTeacherByProgramId,
  adminResetUserPassword,
} from "@/lib/parent-store";

type RoleFilter = "all" | "teacher" | "parent";

interface AccountRow {
  key: string;
  name: string;
  email: string;
  role: "teacher" | "parent" | "admin";
  detail: string;
}

export function UsersTab() {
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [resetTarget, setResetTarget] = useState<AccountRow | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const accounts = useMemo<AccountRow[]>(() => {
    const teachers = BIMBEL_PROGRAMS.map((p) => ({
      key: `teacher-${p.id}`,
      name: getTeacherByProgramId(p.id),
      email: p.id === "kelas-coding" ? "teacher@nextgen.com" : `teacher.${p.id.replace("kelas-", "").replace("-", "")}@nextgen.com`,
      role: "teacher" as const,
      detail: `Mengajar: ${p.title}`,
    }));

    const parent: AccountRow = {
      key: "parent-demo",
      name: "Siti Rahmawati",
      email: "parent@nextgen.com",
      role: "parent",
      detail: "Akun demo orang tua",
    };

    const admin: AccountRow = {
      key: "admin",
      name: "Pengelola NextGen",
      email: "admin@nextgen.com",
      role: "admin",
      detail: "Akun pengelola",
    };

    return [...teachers, parent, admin];
  }, []);

  const filtered = accounts.filter((a) => roleFilter === "all" || a.role === roleFilter);

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget || !newPassword) return;

    const result = adminResetUserPassword(resetTarget.email, newPassword);
    setMessage({ ok: result.ok, text: result.message });

    if (result.ok) {
      setResetTarget(null);
      setNewPassword("");
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl bg-primary-soft/70 border border-primary/20 px-4 py-3 text-xs sm:text-sm text-ink">
        Kelola akun pengajar dan orang tua. Reset kata sandi bila diperlukan.
      </div>

      <div className="flex items-center gap-6 border-b border-border overflow-x-auto">
        {[
          { id: "all" as const, label: "Semua" },
          { id: "teacher" as const, label: "Pengajar" },
          { id: "parent" as const, label: "Orang Tua" },
        ].map((tab) => {
          const isActive = roleFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRoleFilter(tab.id)}
              aria-pressed={isActive}
              className={`pb-3 text-sm font-semibold whitespace-nowrap border-b-2 transition focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none ${
                isActive
                  ? "border-primary text-primary"
                  : "border-transparent text-text-muted hover:text-ink"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-border p-10 text-center">
          <div className="mx-auto w-12 h-12 rounded-full bg-bg-muted flex items-center justify-center mb-3">
            <UserCircle className="w-6 h-6 text-text-muted" aria-hidden="true" />
          </div>
          <p className="text-sm font-semibold text-ink">Tidak ada akun pada kategori ini</p>
          <p className="text-xs text-text-muted mt-1">Pilih filter lain untuk melihat daftar akun.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-border overflow-hidden">
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-bg-muted/70 border-b border-border text-xs font-bold uppercase tracking-wider text-text-muted">
                  <th className="py-3.5 px-4">Nama</th>
                  <th className="py-3.5 px-4">Email</th>
                  <th className="py-3.5 px-4">Peran</th>
                  <th className="py-3.5 px-4">Detail</th>
                  <th className="py-3.5 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {filtered.map((acc, idx) => (
                  <tr key={acc.key} className={idx % 2 === 1 ? "bg-bg-muted/30" : "bg-white"}>
                    <td className="py-4 px-4">
                      <p className="font-bold text-ink">{acc.name}</p>
                    </td>
                    <td className="py-4 px-4 text-text-muted">{acc.email}</td>
                    <td className="py-4 px-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-xs font-bold ${
                          acc.role === "teacher"
                            ? "bg-purple-soft text-purple"
                            : acc.role === "parent"
                              ? "bg-success-soft text-success"
                              : "bg-primary-soft text-primary"
                        }`}
                      >
                        {acc.role === "teacher" ? "Pengajar" : acc.role === "parent" ? "Orang Tua" : "Pengelola"}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-text-muted">{acc.detail}</td>
                    <td className="py-4 px-4 text-right">
                      {acc.role !== "admin" && (
                        <button
                          type="button"
                          onClick={() => {
                            setResetTarget(acc);
                            setNewPassword("");
                            setMessage(null);
                          }}
                          className="inline-flex items-center gap-1.5 min-h-8.5 px-3 rounded-lg border border-border text-xs font-semibold text-text-muted hover:border-primary hover:text-primary transition focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                        >
                          <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                          Reset Password
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="md:hidden divide-y divide-border">
            {filtered.map((acc) => (
              <div key={acc.key} className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-ink">{acc.name}</p>
                    <p className="text-xs text-text-muted">{acc.email}</p>
                  </div>
                  <span
                    className={`inline-block px-2 py-0.5 rounded-full text-xs font-bold shrink-0 ${
                      acc.role === "teacher"
                        ? "bg-purple-soft text-purple"
                        : acc.role === "parent"
                          ? "bg-success-soft text-success"
                          : "bg-primary-soft text-primary"
                    }`}
                  >
                    {acc.role === "teacher" ? "Pengajar" : acc.role === "parent" ? "Orang Tua" : "Pengelola"}
                  </span>
                </div>
                <p className="text-xs text-text-muted">{acc.detail}</p>
                {acc.role !== "admin" && (
                  <button
                    type="button"
                    onClick={() => {
                      setResetTarget(acc);
                      setNewPassword("");
                      setMessage(null);
                    }}
                    className="inline-flex items-center gap-1.5 min-h-8.5 px-3 rounded-lg border border-border text-xs font-semibold text-text-muted hover:border-primary hover:text-primary transition focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                  >
                    <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                    Reset Password
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {resetTarget && (
        <div
          className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4"
          onClick={() => setResetTarget(null)}
        >
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-password-title"
            onSubmit={handleResetSubmit}
            className="bg-white rounded-2xl max-w-md w-full p-5 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="reset-password-title" className="text-base font-bold text-ink">
              Reset Password - {resetTarget.name}
            </h3>
            <p className="text-xs text-text-muted">
              Buat kata sandi baru minimal 8 karakter. Kata sandi lama tidak diperlukan karena reset ini diinisiasi pengelola.
            </p>

            <div>
              <label htmlFor="new-password" className="block text-xs font-semibold text-ink mb-1.5">
                Kata Sandi Baru
              </label>
              <input
                id="new-password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimal 8 karakter"
                className="w-full p-3 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary"
              />
            </div>

            {message && (
              <p
                className={`text-xs font-semibold px-3 py-2.5 rounded-xl ${
                  message.ok ? "bg-success-soft text-success" : "bg-danger-soft text-danger"
                }`}
              >
                {message.text}
              </p>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="min-h-10 px-4 rounded-xl border border-border text-xs font-semibold text-ink hover:bg-bg-muted focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={!newPassword}
                className="min-h-10 px-4 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
              >
                Simpan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
