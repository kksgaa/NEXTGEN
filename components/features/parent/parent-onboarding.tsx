"use client";

import { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  QrCode,
  Banknote,
  Upload,
  Copy,
  AlertCircle,
  BookOpen,
  User,
  Wallet,
  Sparkles,
  LogOut,
  X,
} from "lucide-react";
import {
  BIMBEL_PROGRAMS,
  type BimbelProgram,
  type EducationLevel,
  type GuardianProfile,
  type ParentEnrollment,
  type PaymentMethod,
  type SessionUser,
  type StudentProfile,
  addParentEnrollment,
  getErrorMessage,
  formatRupiah,
} from "@/lib/parent-store";
import { ProgramSelectSkeleton } from "@/components/ui/page-skeletons";

interface ParentOnboardingProps {
  session: SessionUser;
  onComplete: (newEnrollment: ParentEnrollment) => void;
  onCancel?: () => void;
  onLogout: () => void;
  isAddingChild?: boolean;
  prefillProgramId?: string;
  prefillLevel?: string;
  prefillStudent?: StudentProfile;
  prefillGuardian?: GuardianProfile;
}

const LEVELS: ("Semua" | EducationLevel)[] = [
  "Semua",
  "TK",
  "SD",
  "SMP",
  "SMA",
];

const ACCENT_BAR_CLASSES: Record<BimbelProgram["accentColor"], string> = {
  primary: "bg-primary",
  purple: "bg-purple",
  accent: "bg-accent",
  success: "bg-success",
  info: "bg-info",
};

export function ParentOnboarding({
  session,
  onComplete,
  onCancel,
  onLogout,
  isAddingChild = false,
  prefillProgramId,
  prefillLevel,
  prefillStudent,
  prefillGuardian,
}: ParentOnboardingProps) {
  const [programs, setPrograms] = useState<BimbelProgram[]>(BIMBEL_PROGRAMS);
  const [programsLoading, setProgramsLoading] = useState(true);
  const initialProgram = prefillProgramId
    ? (BIMBEL_PROGRAMS.find((p) => p.id === prefillProgramId) ?? null)
    : null;
  const resolvedPrefillLevel =
    prefillLevel && LEVELS.includes(prefillLevel as EducationLevel)
      ? (prefillLevel as EducationLevel)
      : null;
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [levelFilter, setLevelFilter] = useState<"Semua" | EducationLevel>(
    resolvedPrefillLevel
      ? resolvedPrefillLevel
      : initialProgram
        ? initialProgram.levels[0]
        : prefillStudent?.level || "Semua"
  );
  const [selectedProgram, setSelectedProgram] = useState<BimbelProgram | null>(
    initialProgram
  );
  const [selectedSchedule, setSelectedSchedule] = useState("");

  useEffect(() => {
    fetch("/api/programs", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data || !Array.isArray(data.programs) || data.programs.length === 0) return;
        const dbPrograms = data.programs as BimbelProgram[];
        setPrograms(dbPrograms);

        if (prefillProgramId) {
          const matched =
            dbPrograms.find((p) => p.id === prefillProgramId) ??
            dbPrograms.find((p) => {
              const titleLower = p.title.toLowerCase();
              const levelOk = resolvedPrefillLevel ? p.levels.includes(resolvedPrefillLevel) : true;
              if (!levelOk) return false;
              if (prefillProgramId === "kelas-coding") return titleLower.includes("coding");
              if (prefillProgramId === "kelas-calistung") return titleLower.includes("calistung");
              if (prefillProgramId === "kelas-inggris") return titleLower.includes("inggris");
              if (prefillProgramId === "bimbel-mapel") return titleLower.includes("mapel");
              return false;
            });
          if (matched) {
            setSelectedProgram(matched);
            setSelectedSchedule("");
          }
        }
      })
      .catch(() => {})
      .finally(() => setProgramsLoading(false));
  }, [prefillProgramId, resolvedPrefillLevel]);
  const birthDateRef = useRef<HTMLInputElement>(null);

  const openDatePicker = () => {
    try {
      birthDateRef.current?.showPicker?.();
    } catch {
      // Abaikan jika browser tidak mendukung showPicker()
    }
  };

  const [student, setStudent] = useState<StudentProfile>(
    prefillStudent
      ? { ...prefillStudent }
      : {
        fullName: "",
        level: resolvedPrefillLevel
          ? resolvedPrefillLevel
          : initialProgram
            ? initialProgram.levels[0]
            : "SD",
        schoolGrade: "",
        birthDate: "",
        schoolName: "",
        notes: "",
      }
  );

  const [guardian, setGuardian] = useState<GuardianProfile>(
    prefillGuardian
      ? { ...prefillGuardian }
      : {
        fullName: session.name || "",
        relationship: "Ibu",
        phone: "",
        email: session.email || "",
        address: "",
      }
  );

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(null);
  const [selectedBankAccount, setSelectedBankAccount] = useState<string>("");
  const [proofDataUrl, setProofDataUrl] = useState("");
  const [proofFileName, setProofFileName] = useState("");
  const [paymentNotes, setPaymentNotes] = useState("");
  const [copiedText, setCopiedText] = useState("");

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const filteredPrograms =
    levelFilter === "Semua"
      ? programs
      : levelFilter === "TK"
        ? programs.filter((p) => p.levels.includes("Preschool") || p.levels.includes("TK"))
        : programs.filter((p) => p.levels.includes(levelFilter));

  const handleSelectProgram = (prog: BimbelProgram) => {
    setSelectedProgram(prog);
    setSelectedSchedule("");
    if (levelFilter !== "Semua" && prog.levels.includes(levelFilter)) {
      setStudent((prev) => ({ ...prev, level: levelFilter }));
    } else if (!prog.levels.includes(student.level)) {
      setStudent((prev) => ({ ...prev, level: prog.levels[0] }));
    }
    setErrors({});
  };

  const handleNextFromStep1 = () => {
    if (!selectedProgram) {
      setErrors({ program: "Silakan pilih salah satu program bimbel terlebih dahulu." });
      return;
    }
    if (!selectedSchedule) {
      setErrors({ schedule: "Silakan pilih jadwal kelas." });
      return;
    }
    setErrors({});
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const validateStep2 = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (!student.fullName.trim()) nextErrors.studentName = "Nama lengkap anak wajib diisi.";
    if (!student.schoolGrade.trim())
      nextErrors.schoolGrade = "Kelas atau usia anak wajib diisi.";
    if (!student.birthDate) nextErrors.birthDate = "Tanggal lahir anak wajib diisi.";
    if (!student.schoolName.trim()) nextErrors.schoolName = "Asal sekolah wajib diisi.";

    if (!guardian.fullName.trim())
      nextErrors.guardianName = "Nama lengkap wali/orang tua wajib diisi.";
    if (!guardian.phone.trim())
      nextErrors.guardianPhone = "Nomor WhatsApp/telepon wajib diisi.";
    if (!guardian.email.trim()) nextErrors.guardianEmail = "Email wali wajib diisi.";
    if (!guardian.address.trim()) nextErrors.guardianAddress = "Alamat lengkap wajib diisi.";

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleNextFromStep2 = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep2()) return;
    setStep(3);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      setErrors((prev) => ({
        ...prev,
        proof: "Format file harus JPG, PNG, atau WebP.",
      }));
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        proof: "Ukuran file maksimal 2 MB.",
      }));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setProofDataUrl(reader.result as string);
      setProofFileName(file.name);
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy.proof;
        return copy;
      });
    };
    reader.readAsDataURL(file);
  };

  const handleCopy = (text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedText(text);
    setTimeout(() => setCopiedText(""), 2000);
  };

  const handleSubmitEnrollment = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!paymentMethod) {
      nextErrors.paymentMethod =
        "Silakan pilih metode pembayaran (Transfer, QRIS, atau Cash bayar di tempat).";
    }
    if (paymentMethod === "transfer" && !selectedBankAccount) {
      nextErrors.bankAccount =
        "Silakan pilih salah satu nomor rekening tujuan transfer.";
    }
    if (paymentMethod && paymentMethod !== "cash" && !proofDataUrl) {
      nextErrors.proof = "Bukti pembayaran wajib diunggah sebelum mengirim pendaftaran.";
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    if (!selectedProgram || !paymentMethod) return;

    const bankNote =
      paymentMethod === "transfer" && selectedBankAccount
        ? `Rekening tujuan: ${selectedBankAccount}`
        : "";
    const combinedNotes =
      [bankNote, paymentNotes.trim()].filter(Boolean).join(" • ") || undefined;

    setSubmitting(true);
    const now = new Date().toISOString();
    const newEnrollment: ParentEnrollment = {
      id: `enr-${Date.now()}`,
      parentEmail: session.email,
      programId: selectedProgram.id,
      programTitle: selectedProgram.title,
      programTag: selectedProgram.tag,
      selectedSchedule,
      student: {
        ...student,
        fullName: student.fullName.trim(),
        schoolGrade: student.schoolGrade.trim(),
        schoolName: student.schoolName.trim(),
      },
      guardian: {
        ...guardian,
        fullName: guardian.fullName.trim(),
        phone: guardian.phone.trim(),
        email: guardian.email.trim(),
        address: guardian.address.trim(),
      },
      payment: {
        id: `PAY-${Date.now().toString().slice(-6)}`,
        method: paymentMethod,
        amount: selectedProgram.price,
        proofDataUrl,
        proofFileName,
        submittedAt: now,
        notes: combinedNotes,
      },
      status: "pending_approval",
      createdAt: now,
    };

    try {
      await addParentEnrollment(newEnrollment);
    } catch (err) {
      setSubmitting(false);
      setErrors({
        submit: getErrorMessage(err, "Pendaftaran gagal disimpan. Silakan coba lagi."),
      });
      return;
    }
    setSubmitting(false);
    onComplete(newEnrollment);
  };

  return (
    <div className="min-h-screen bg-nextgen-soft-a">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/75 backdrop-blur-md border-b border-border/70">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/assets/logo-full.png"
              alt="NextGen"
              className="h-9 sm:h-12 w-auto object-contain"
            />
          </div>

          <div className="flex items-center gap-3">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="min-h-[40px] px-4 rounded-xl bg-accent-strong hover:bg-accent-hover text-sm font-bold text-white transition shadow-sm"
              >
                Dashboard
              </button>
            )}
            {!onCancel && (
              <button
                type="button"
                onClick={onLogout}
                className="min-h-[40px] px-4 rounded-xl bg-danger hover:bg-danger-hover text-white text-sm font-bold inline-flex items-center gap-2 transition shadow-sm"
              >
                <LogOut className="w-4 h-4" />
                Keluar
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {/* Info Konteks & Sapaan */}
        <div className="flex flex-wrap items-center gap-3 mb-5">
          <span className="inline-flex items-center text-xs font-semibold px-3 py-1.5 rounded-full bg-primary-soft text-primary">
            {prefillStudent
              ? `Tambah Kelas - ${prefillStudent.fullName}`
              : isAddingChild
                ? "Tambah Anak & Daftar Bimbel"
                : "Pendaftaran Bimbel"}
          </span>
          <span className="text-sm text-text-muted">
            Halo, <strong className="text-ink">{session.name}</strong>
          </span>
        </div>

        {/* Stepper */}
        <nav aria-label="Tahapan pendaftaran" className="mb-8">
          <ol className="grid grid-cols-3 gap-2 sm:gap-3">
            {[
              { num: 1, label: "Pilih Bimbel", icon: BookOpen },
              { num: 2, label: "Data Diri", icon: User },
              { num: 3, label: "Pembayaran", icon: Wallet },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = step === item.num;
              const isDone = step > item.num;
              return (
                <li
                  key={item.num}
                  className={`flex flex-col sm:flex-row items-center gap-1.5 sm:gap-2.5 px-1 py-3 sm:p-4 text-center sm:text-left rounded-2xl border transition ${isActive
                    ? "bg-white border-primary shadow-sm"
                    : isDone
                      ? "bg-success-soft/60 border-success/30"
                      : "bg-white/60 border-border text-text-muted"
                    }`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${isActive
                      ? "bg-primary text-white"
                      : isDone
                        ? "bg-success text-white"
                        : "bg-bg-muted text-text-muted"
                      }`}
                  >
                    {isDone ? <Check className="w-4 h-4" /> : item.num}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] sm:text-[11px] uppercase tracking-wide sm:tracking-wider font-semibold text-text-muted">
                      Langkah {item.num}
                    </p>
                    <p className="text-[11px] leading-tight sm:text-sm font-bold text-ink flex items-center justify-center sm:justify-start gap-1.5">
                      <Icon className="w-3.5 h-3.5 hidden sm:inline shrink-0" />
                      {item.label}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </nav>

        {/* STEP 1: PILIH BIMBEL */}
        {step === 1 && (
          <section className="space-y-6">
            <div className="bg-white rounded-2xl border border-border p-6 shadow-xs">
              <h1 className="text-2xl font-bold text-ink mb-1">
                Pilih Program Bimbel untuk Anak
              </h1>
              <p className="text-sm text-text-muted mb-5">
                Silakan pilih jenjang dan program bimbingan belajar NextGen yang sesuai.
              </p>

              {/* Level Filter */}
              <div className="flex flex-wrap gap-2 mb-6">
                {LEVELS.map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setLevelFilter(lvl)}
                    className={`min-h-[40px] px-4 rounded-full text-sm font-semibold border transition ${levelFilter === lvl
                      ? "bg-primary text-white border-primary"
                      : "bg-white text-ink border-border hover:border-primary/50"
                      }`}
                  >
                    {lvl === "TK" ? "Preschool / TK" : lvl}
                  </button>
                ))}
              </div>

              {/* Program Cards */}
              {programsLoading ? (
                <ProgramSelectSkeleton />
              ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredPrograms.map((prog) => {
                  const isSelected = selectedProgram?.id === prog.id;
                  return (
                    <article
                      key={prog.id}
                      onClick={() => handleSelectProgram(prog)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleSelectProgram(prog);
                        }
                      }}
                      className={`relative cursor-pointer rounded-2xl border overflow-hidden transition flex flex-col justify-between ${isSelected
                        ? "border-primary ring-2 ring-primary/20 bg-primary-soft/20"
                        : "border-border bg-white hover:border-primary/50"
                        }`}
                    >
                      <div className={`h-1.5 w-full ${ACCENT_BAR_CLASSES[prog.accentColor]}`} />
                      <div className="p-5 flex-1 flex flex-col">
                        <div className="flex items-start justify-between gap-2 mb-3">
                          <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-tight bg-bg-muted text-primary">
                            {prog.tag}
                          </span>
                          {prog.highlight && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-accent-strong text-white">
                              <Sparkles className="w-3 h-3" />
                              {prog.highlight}
                            </span>
                          )}
                        </div>

                        <h2 className="text-lg font-bold text-ink">{prog.title}</h2>
                        <p className="text-xs font-medium text-text-muted mb-2">
                          {prog.subtitle}
                        </p>
                        <p className="text-sm text-text-muted mb-4">{prog.desc}</p>

                        <ul className="space-y-1.5 mb-5 text-sm text-ink">
                          {prog.features.map((feat) => (
                            <li key={feat} className="flex items-center gap-2">
                              <Check className="w-4 h-4 text-success shrink-0" />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>

                        <div className="mt-auto pt-4 border-t border-border flex items-center justify-between">
                          <div>
                            <span className="text-lg font-bold text-ink">
                              {prog.priceLabel}
                            </span>
                            <span className="text-xs text-text-muted"> {prog.priceSuffix}</span>
                          </div>
                          <span
                            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold ${isSelected
                              ? "bg-primary text-white"
                              : "bg-primary-soft text-primary"
                              }`}
                          >
                            {isSelected ? "Dipilih" : "Pilih Program"}
                          </span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
              )}

              {/* Schedule Selection if program chosen */}
              {!programsLoading && selectedProgram && (
                <div className="mt-6 p-5 rounded-2xl bg-bg-muted border border-border">
                  <label className="block text-sm font-semibold text-ink mb-2">
                    Pilih Jadwal Kelas ({selectedProgram.title}){" "}
                    <span className="text-danger">*</span>
                  </label>
                  <div className="relative">
                    <select
                      value={selectedSchedule}
                      onChange={(e) => {
                        setSelectedSchedule(e.target.value);
                        if (errors.schedule) {
                          setErrors((prev) => ({ ...prev, schedule: "" }));
                        }
                      }}
                      className={`w-full min-h-[44px] pl-4 pr-10 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm font-medium bg-white appearance-none cursor-pointer ${
                        selectedSchedule ? "text-ink" : "text-text-muted"
                      }`}
                    >
                      <option value="" disabled>
                        Pilih jadwal kelas
                      </option>
                      {selectedProgram.scheduleOptions.map((sched) => (
                        <option key={sched} value={sched} className="text-ink">
                          {sched}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-text-muted pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
                  </div>
                  {errors.schedule && (
                    <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-danger">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      {errors.schedule}
                    </p>
                  )}
                </div>
              )}

              {errors.program && (
                <p className="mt-4 flex items-center gap-2 text-sm font-medium text-danger">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {errors.program}
                </p>
              )}

              <div className="mt-6 flex justify-end">
                <button
                  type="button"
                  onClick={handleNextFromStep1}
                  className="min-h-[44px] px-6 rounded-xl bg-primary hover:bg-primary-hover text-white font-semibold text-sm inline-flex items-center gap-2 transition shadow-sm"
                >
                  Selanjutnya
                </button>
              </div>
            </div>
          </section>
        )}

        {/* STEP 2: DATA DIRI ANAK & WALI */}
        {step === 2 && (
          <form onSubmit={handleNextFromStep2} className="space-y-6" noValidate>
            <div className="bg-white rounded-2xl border border-border p-6 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-6 border-b border-border">
                <div>
                  <h1 className="text-2xl font-bold text-ink">
                    Data Diri Anak & Wali Siswa
                  </h1>
                  <p className="text-sm text-text-muted">
                    Program dipilih:{" "}
                    <strong className="text-primary">{selectedProgram?.title}</strong> -{" "}
                    {selectedSchedule}
                  </p>
                </div>
              </div>

              {/* Data Diri Anak */}
              <div className="mb-8">
                <h2 className="text-lg font-bold text-ink mb-4">1. Data Diri Anak</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-semibold text-ink mb-1.5">
                      Nama Lengkap Anak <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      value={student.fullName}
                      onChange={(e) =>
                        setStudent({ ...student, fullName: e.target.value })
                      }
                      placeholder="Contoh: Rafi Pratama"
                      className="w-full min-h-[44px] px-4 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm"
                    />
                    {errors.studentName && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-danger">
                        <AlertCircle className="w-3.5 h-3.5" />
                        {errors.studentName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-ink mb-1.5">
                      Jenjang Pendidikan <span className="text-danger">*</span>
                    </label>
                    <div className="relative">
                      <select
                        value={student.level}
                        onChange={(e) =>
                          setStudent({
                            ...student,
                            level: e.target.value as EducationLevel,
                          })
                        }
                        className="w-full min-h-[44px] pl-4 pr-10 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm bg-white appearance-none cursor-pointer"
                      >
                        {(["Preschool", "TK", "SD", "SMP", "SMA"] as EducationLevel[]).map(
                          (lvl) => (
                            <option key={lvl} value={lvl}>
                              {lvl === "TK" ? "Preschool / TK" : lvl}
                            </option>
                          )
                        )}
                      </select>
                      <ChevronDown className="w-4 h-4 text-text-muted pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-ink mb-1.5">
                      Kelas / Usia <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      value={student.schoolGrade}
                      onChange={(e) =>
                        setStudent({ ...student, schoolGrade: e.target.value })
                      }
                      placeholder="Contoh: Kelas 4 SD / 6 Tahun"
                      className="w-full min-h-[44px] px-4 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm"
                    />
                    {errors.schoolGrade && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-danger">
                        <AlertCircle className="w-3.5 h-3.5" />
                        {errors.schoolGrade}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-ink mb-1.5">
                      Tanggal Lahir <span className="text-danger">*</span>
                    </label>
                    <input
                      ref={birthDateRef}
                      type="date"
                      value={student.birthDate}
                      onClick={openDatePicker}
                      onChange={(e) =>
                        setStudent({ ...student, birthDate: e.target.value })
                      }
                      className="w-full min-h-[44px] px-4 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm cursor-pointer"
                    />
                    {errors.birthDate && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-danger">
                        <AlertCircle className="w-3.5 h-3.5" />
                        {errors.birthDate}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-ink mb-1.5">
                      Asal Sekolah <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      value={student.schoolName}
                      onChange={(e) =>
                        setStudent({ ...student, schoolName: e.target.value })
                      }
                      placeholder="Contoh: SDN 004 Loa Bakung"
                      className="w-full min-h-[44px] px-4 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm"
                    />
                    {errors.schoolName && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-danger">
                        <AlertCircle className="w-3.5 h-3.5" />
                        {errors.schoolName}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-sm font-semibold text-ink mb-1.5">
                      Catatan Khusus Anak (Opsional)
                    </label>
                    <input
                      type="text"
                      value={student.notes}
                      onChange={(e) => setStudent({ ...student, notes: e.target.value })}
                      placeholder="Contoh: Minat belajar, alergi, atau kebutuhan khusus"
                      className="w-full min-h-[44px] px-4 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Data Diri Wali / Orang Tua */}
              <div>
                <h2 className="text-lg font-bold text-ink mb-4">
                  2. Data Diri Wali / Orang Tua Siswa
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-ink mb-1.5">
                      Nama Lengkap Wali / Orang Tua <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      value={guardian.fullName}
                      onChange={(e) =>
                        setGuardian({ ...guardian, fullName: e.target.value })
                      }
                      placeholder="Contoh: Siti Rahmawati"
                      className="w-full min-h-[44px] px-4 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm"
                    />
                    {errors.guardianName && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-danger">
                        <AlertCircle className="w-3.5 h-3.5" />
                        {errors.guardianName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-ink mb-1.5">
                      Hubungan dengan Anak <span className="text-danger">*</span>
                    </label>
                    <div className="relative">
                      <select
                        value={guardian.relationship}
                        onChange={(e) =>
                          setGuardian({
                            ...guardian,
                            relationship: e.target.value as "Ayah" | "Ibu" | "Wali",
                          })
                        }
                        className="w-full min-h-[44px] pl-4 pr-10 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm bg-white appearance-none cursor-pointer"
                      >
                        <option value="Ibu">Ibu</option>
                        <option value="Ayah">Ayah</option>
                        <option value="Wali">Wali</option>
                      </select>
                      <ChevronDown className="w-4 h-4 text-text-muted pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-ink mb-1.5">
                      Nomor WhatsApp / Telepon <span className="text-danger">*</span>
                    </label>
                    <input
                      type="tel"
                      value={guardian.phone}
                      onChange={(e) =>
                        setGuardian({ ...guardian, phone: e.target.value })
                      }
                      placeholder="Contoh: 0812-0000-1122"
                      className="w-full min-h-[44px] px-4 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm"
                    />
                    {errors.guardianPhone && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-danger">
                        <AlertCircle className="w-3.5 h-3.5" />
                        {errors.guardianPhone}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-ink mb-1.5">
                      Email Wali <span className="text-danger">*</span>
                    </label>
                    <input
                      type="email"
                      value={guardian.email}
                      onChange={(e) =>
                        setGuardian({ ...guardian, email: e.target.value })
                      }
                      placeholder="nama@email.com"
                      className="w-full min-h-[44px] px-4 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm"
                    />
                    {errors.guardianEmail && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-danger">
                        <AlertCircle className="w-3.5 h-3.5" />
                        {errors.guardianEmail}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-sm font-semibold text-ink mb-1.5">
                      Alamat Lengkap <span className="text-danger">*</span>
                    </label>
                    <textarea
                      rows={2}
                      value={guardian.address}
                      onChange={(e) =>
                        setGuardian({ ...guardian, address: e.target.value })
                      }
                      placeholder="Contoh: Jl. Jakarta Blok AA No. 12, Loa Bakung, Samarinda"
                      className="w-full p-3.5 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm"
                    />
                    {errors.guardianAddress && (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-danger">
                        <AlertCircle className="w-3.5 h-3.5" />
                        {errors.guardianAddress}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-8 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="min-h-[44px] px-5 rounded-xl border border-border text-sm font-semibold text-ink hover:bg-bg-muted inline-flex items-center gap-2 transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Kembali
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-6 rounded-xl bg-primary hover:bg-primary-hover text-white font-semibold text-sm inline-flex items-center gap-2 transition shadow-sm"
                >
                  Selanjutnya
                </button>
              </div>
            </div>
          </form>
        )}

        {/* STEP 3: PEMBAYARAN & UPLOAD BUKTI */}
        {step === 3 && selectedProgram && (
          <form onSubmit={handleSubmitEnrollment} className="space-y-6" noValidate>
            <div className="bg-white rounded-2xl border border-border p-6 shadow-xs">
              <h1 className="text-2xl font-bold text-ink mb-1">
                Pembayaran & Unggah Bukti
              </h1>
              <p className="text-sm text-text-muted mb-6">
                Pilih metode pembayaran terlebih dahulu, lalu unggah bukti pembayaran agar
                admin dapat memverifikasi (ACC) akun Anda.
              </p>

              {/* Ringkasan Biaya */}
              <div className="p-4 rounded-2xl bg-primary-soft/50 border border-primary/20 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-primary">
                    Ringkasan Pendaftaran
                  </p>
                  <p className="text-base font-bold text-ink mt-0.5">
                    {selectedProgram.title} - {student.fullName} ({student.level})
                  </p>
                  <p className="text-xs text-text-muted">{selectedSchedule}</p>
                </div>
                <div className="sm:text-right">
                  <p className="text-xs text-text-muted">Total Pembayaran</p>
                  <p className="text-2xl font-bold text-primary tabular-nums">
                    {formatRupiah(selectedProgram.price)}
                  </p>
                </div>
              </div>

              {/* Pilih Metode Pembayaran */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-ink mb-3">
                  Pilih Metode Pembayaran <span className="text-danger">*</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    {
                      id: "transfer" as PaymentMethod,
                      title: "Transfer Bank",
                      desc: "BCA / BRI a.n. Bimbel NextGen",
                      icon: CreditCard,
                    },
                    {
                      id: "qris" as PaymentMethod,
                      title: "QRIS",
                      desc: "Scan QRIS semua e-wallet & bank",
                      icon: QrCode,
                    },
                    {
                      id: "cash" as PaymentMethod,
                      title: "Cash Bayar di Tempat",
                      desc: "Bayar langsung di loket NextGen",
                      icon: Banknote,
                    },
                  ].map((m) => {
                    const Icon = m.icon;
                    const active = paymentMethod === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setPaymentMethod(m.id);
                          setErrors((prev) => {
                            const copy = { ...prev };
                            delete copy.paymentMethod;
                            if (m.id === "cash") delete copy.proof;
                            if (m.id !== "transfer") delete copy.bankAccount;
                            return copy;
                          });
                        }}
                        className={`p-4 rounded-2xl border text-left transition flex items-start gap-3 ${active
                          ? "border-primary bg-primary-soft/30 ring-2 ring-primary/20"
                          : "border-border bg-white hover:border-primary/40"
                          }`}
                      >
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${active
                            ? "bg-primary text-white"
                            : "bg-bg-muted text-text-muted"
                            }`}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-ink">{m.title}</p>
                          <p className="text-xs text-text-muted mt-0.5">{m.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
                {errors.paymentMethod && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-danger">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {errors.paymentMethod}
                  </p>
                )}
              </div>

              {/* Instruksi sesuai metode */}
              {paymentMethod === "transfer" && (
                <div className="p-4 rounded-2xl bg-bg-muted border border-border mb-6 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-ink">
                      Pilih Nomor Rekening Tujuan (Dummy Demo){" "}
                      <span className="text-danger">*</span>
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      { bank: "Bank BCA", rek: "8820-1234-5678", an: "Bimbel NextGen" },
                      { bank: "Bank BRI", rek: "0045-01-009876-50-1", an: "Bimbel NextGen" },
                    ].map((acc) => {
                      const isBankSelected = selectedBankAccount === acc.bank;
                      return (
                        <div
                          key={acc.bank}
                          role="button"
                          tabIndex={0}
                          onClick={() => {
                            setSelectedBankAccount(acc.bank);
                            if (errors.bankAccount) {
                              setErrors((prev) => {
                                const copy = { ...prev };
                                delete copy.bankAccount;
                                return copy;
                              });
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              setSelectedBankAccount(acc.bank);
                            }
                          }}
                          className={`p-3.5 rounded-xl border flex items-center justify-between gap-2 cursor-pointer transition ${
                            isBankSelected
                              ? "bg-white border-primary ring-2 ring-primary/20"
                              : "bg-white border-border hover:border-primary/40"
                          }`}
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="text-xs font-bold text-primary">
                                {acc.bank}
                              </p>
                              {isBankSelected && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary text-white">
                                  Dipilih
                                </span>
                              )}
                            </div>
                            <p className="text-sm font-bold text-ink tabular-nums mt-0.5">
                              {acc.rek}
                            </p>
                            <p className="text-xs text-text-muted">a.n. {acc.an}</p>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCopy(acc.rek);
                            }}
                            className="min-h-[36px] px-3 rounded-lg bg-bg-muted hover:bg-primary-soft text-xs font-semibold text-ink inline-flex items-center gap-1.5 shrink-0"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            {copiedText === acc.rek ? "Tersalin" : "Salin"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                  {errors.bankAccount && (
                    <p className="flex items-center gap-1.5 text-xs font-medium text-danger">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      {errors.bankAccount}
                    </p>
                  )}
                </div>
              )}

              {paymentMethod === "qris" && (
                <div className="p-4 rounded-2xl bg-bg-muted border border-border mb-6 flex flex-col sm:flex-row items-center gap-5">
                  <div className="w-36 h-36 rounded-2xl bg-white border border-border p-3 flex flex-col items-center justify-center shrink-0">
                    <QrCode className="w-24 h-24 text-ink" />
                    <span className="text-[10px] font-bold text-primary mt-1">
                      QRIS NEXTGEN
                    </span>
                  </div>
                  <div className="space-y-1.5 text-sm">
                    <p className="font-bold text-ink">
                      Scan QRIS Resmi Bimbel NextGen (Dummy Demo)
                    </p>
                    <p className="text-text-muted text-xs">
                      NMID: ID102030405060 • Nominal:{" "}
                      <strong className="text-ink">
                        {formatRupiah(selectedProgram.price)}
                      </strong>
                    </p>
                    <p className="text-text-muted text-xs">
                      Dapat dibayar melalui GoPay, OVO, DANA, ShopeePay, atau Mobile
                      Banking apa saja, lalu unggah tangkapan layar bukti transaksi di bawah.
                    </p>
                  </div>
                </div>
              )}

              {paymentMethod === "cash" && (
                <div className="p-4 rounded-2xl bg-bg-muted border border-border mb-6 space-y-1.5 text-sm">
                  <p className="font-bold text-ink">
                    Instruksi Pembayaran Cash (Bayar di Tempat)
                  </p>
                  <p className="text-xs text-text-muted">
                    Silakan datang ke lokasi <strong>Bimbel NextGen</strong> (Loa Bakung,
                    Samarinda) pada jam operasional Senin–Sabtu pukul 08.00–20.00 WITA.
                    Jika sudah membayar dan memiliki kuitansi dari admin loket, Anda dapat
                    mengunggah fotonya di bawah ini (opsional).
                  </p>
                </div>
              )}

              {/* Upload Bukti Pembayaran */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-ink mb-1.5">
                  Upload Bukti Pembayaran{" "}
                  {paymentMethod === "cash" ? (
                    <span className="text-text-muted font-normal">(Opsional)</span>
                  ) : (
                    <span className="text-danger">*</span>
                  )}
                </label>
                <p className="text-xs text-text-muted mb-3">
                  Format JPG, PNG, atau WebP, ukuran maksimal 2 MB.
                </p>

                {!proofDataUrl ? (
                  <label className="flex flex-col items-center justify-center border-2 border-dashed border-border hover:border-primary rounded-2xl p-6 cursor-pointer bg-bg-muted/50 hover:bg-primary-soft/20 transition">
                    <Upload className="w-8 h-8 text-primary mb-2" />
                    <span className="text-sm font-semibold text-ink">
                      Klik untuk pilih foto bukti pembayaran
                    </span>
                    <span className="text-xs text-text-muted mt-1">
                      JPG / PNG / WebP • Maks 2 MB
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                ) : (
                  <div className="p-4 rounded-2xl border border-border bg-bg-muted/40 flex flex-col sm:flex-row items-center gap-4">
                    <img
                      src={proofDataUrl}
                      alt="Pratinjau bukti pembayaran"
                      className="w-28 h-28 object-cover rounded-xl border border-border bg-white"
                    />
                    <div className="flex-1 min-w-0 text-center sm:text-left">
                      <p className="text-sm font-bold text-ink truncate">
                        {proofFileName}
                      </p>
                      <p className="text-xs text-success font-medium mt-0.5">
                        Bukti pembayaran siap dikirim
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setProofDataUrl("");
                        setProofFileName("");
                      }}
                      className="min-h-[40px] px-3.5 rounded-xl border border-border bg-white text-xs font-semibold text-ink hover:bg-danger-soft hover:text-danger inline-flex items-center gap-1.5"
                    >
                      <X className="w-4 h-4" />
                      Ganti Foto
                    </button>
                  </div>
                )}
                {errors.proof && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-danger">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {errors.proof}
                  </p>
                )}
              </div>

              {/* Catatan Pembayaran */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-ink mb-1.5">
                  Catatan Tambahan (Opsional)
                </label>
                <input
                  type="text"
                  value={paymentNotes}
                  onChange={(e) => setPaymentNotes(e.target.value)}
                  placeholder="Contoh: Transfer a.n. Budi Santoso"
                  className="w-full min-h-[44px] px-4 rounded-xl border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm"
                />
              </div>

              {errors.submit && (
                <p
                  role="alert"
                  className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm font-medium text-danger"
                >
                  {errors.submit}
                </p>
              )}

              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="min-h-[44px] px-5 rounded-xl border border-border text-sm font-semibold text-ink hover:bg-bg-muted inline-flex items-center gap-2 transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Kembali
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[44px] px-6 rounded-xl bg-accent-strong hover:opacity-95 text-white font-semibold text-sm inline-flex items-center gap-2 transition shadow-sm disabled:opacity-60"
                >
                  {submitting ? "Mengirim..." : "Kirim Formulir"}
                </button>
              </div>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
