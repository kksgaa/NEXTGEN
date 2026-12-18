"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  MoreVertical,
  Search,
  Trash2,
  UserCheck,
  X,
} from "lucide-react";
import { useLockBodyScroll } from "@/lib/use-lock-body-scroll";
import {
  BIMBEL_PROGRAMS,
  addParentEnrollment,
  deleteEnrollment,
  getErrorMessage,
  formatRupiah,
  getAllEnrollments,
  syncStoreFromBackend,
  updateEnrollmentStatus,
  type ApprovalStatus,
  type EducationLevel,
  type ParentEnrollment,
  type PaymentMethod,
} from "@/lib/parent-store";

const METHOD_LABELS: Record<ParentEnrollment["payment"]["method"], string> = {
  transfer: "Transfer Bank",
  qris: "QRIS",
  cash: "Cash (Bayar di Tempat)",
};

interface VerificationsTabProps {
  onRefresh: () => void;
}

export function VerificationsTab({ onRefresh }: VerificationsTabProps) {
  const [detailItem, setDetailItem] = useState<ParentEnrollment | null>(null);
  const [enrollments, setEnrollments] = useState<ParentEnrollment[]>(() =>
    getAllEnrollments()
  );
  const [actionError, setActionError] = useState("");
  const [filter, setFilter] = useState<"all" | ApprovalStatus>("all");
  const [previewItem, setPreviewItem] = useState<ParentEnrollment | null>(null);
  const [rejectTarget, setRejectTarget] = useState<ParentEnrollment | null>(null);
  const [approveTarget, setApproveTarget] = useState<ParentEnrollment | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectError, setRejectError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<ParentEnrollment | null>(null);
  const [manualOpen, setManualOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [pageSize, setPageSize] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [openMenu, setOpenMenu] = useState<{
    item: ParentEnrollment;
    top: number;
    left: number;
    openUp: boolean;
  } | null>(null);

  useLockBodyScroll(
    Boolean(
      detailItem || previewItem || approveTarget || rejectTarget || deleteTarget || manualOpen
    )
  );

  useEffect(() => {
    let active = true;
    void syncStoreFromBackend()
      .then((result) => {
        if (!active) return;
        if (result.ok) {
          setActionError("");
          setEnrollments(getAllEnrollments());
        } else {
          setActionError(result.error ?? "Data pendaftaran gagal dimuat dari database.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useLockBodyScroll(
    Boolean(
      detailItem || previewItem || approveTarget || rejectTarget || deleteTarget || manualOpen
    )
  );

  useEffect(() => {
    if (!openMenu) return;
    const close = () => setOpenMenu(null);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [openMenu]);

  const [mProgramId, setMProgramId] = useState(BIMBEL_PROGRAMS[0].id);
  const [mSchedule, setMSchedule] = useState(BIMBEL_PROGRAMS[0].scheduleOptions[0]);
  const [mStudentName, setMStudentName] = useState("");
  const [mStudentLevel, setMStudentLevel] = useState<EducationLevel>("SD");
  const [mStudentGrade, setMStudentGrade] = useState("");
  const [mStudentBirth, setMStudentBirth] = useState("");
  const [mStudentSchool, setMStudentSchool] = useState("");
  const [mGuardianName, setMGuardianName] = useState("");
  const [mGuardianPhone, setMGuardianPhone] = useState("");
  const [mParentEmail, setMParentEmail] = useState("");
  const [mPaymentMethod, setMPaymentMethod] = useState<PaymentMethod>("cash");
  const [mErrors, setMErrors] = useState<Record<string, string>>({});
  const [mSuccess, setMSuccess] = useState(false);

  const mProgram = BIMBEL_PROGRAMS.find((p) => p.id === mProgramId) ?? BIMBEL_PROGRAMS[0];

  const handleApprove = async (id: string) => {
    try {
      setEnrollments(await updateEnrollmentStatus(id, "approved", ""));
      setActionError("");
      onRefresh();
    } catch (err) {
      setActionError(getErrorMessage(err, "Gagal menyetujui pendaftaran."));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setEnrollments(await deleteEnrollment(deleteTarget.id));
      setActionError("");
      onRefresh();
    } catch (err) {
      setActionError(getErrorMessage(err, "Gagal menghapus pendaftaran."));
    }
    setDeleteTarget(null);
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!mStudentName.trim()) errs.studentName = "Nama siswa wajib diisi.";
    if (!mStudentGrade.trim()) errs.studentGrade = "Kelas/usia wajib diisi.";
    if (!mGuardianName.trim()) errs.guardianName = "Nama wali wajib diisi.";
    if (!mGuardianPhone.trim()) errs.guardianPhone = "Nomor WhatsApp wali wajib diisi.";
    if (!mParentEmail.trim()) errs.parentEmail = "Email wali wajib diisi.";
    if (Object.keys(errs).length > 0) {
      setMErrors(errs);
      return;
    }

    const ts = new Date().toISOString().replace(/[:.]/g, "").replace("T", "-");
    const now = new Date().toISOString();
    const newEnrollment: ParentEnrollment = {
      id: `enr-${ts}`,
      parentEmail: mParentEmail.trim(),
      programId: mProgram.id,
      programTitle: mProgram.title,
      programTag: mProgram.tag,
      selectedSchedule: mSchedule,
      student: {
        fullName: mStudentName.trim(),
        level: mStudentLevel,
        schoolGrade: mStudentGrade.trim(),
        birthDate: mStudentBirth,
        schoolName: mStudentSchool.trim(),
      },
      guardian: {
        fullName: mGuardianName.trim(),
        relationship: "Wali",
        phone: mGuardianPhone.trim(),
        email: mParentEmail.trim(),
        address: "",
      },
      payment: {
        id: `PAY-${ts.slice(-6)}`,
        method: mPaymentMethod,
        amount: mProgram.price,
        proofDataUrl: "",
        proofFileName: "manual-admin",
        submittedAt: now,
      },
      status: "approved",
      approvedAt: now,
      createdAt: now,
    };

    try {
      setEnrollments(await addParentEnrollment(newEnrollment));
      setActionError("");
    } catch (err) {
      setMErrors({
        submit: getErrorMessage(err, "Pendaftaran manual gagal disimpan ke database."),
      });
      return;
    }
    setManualOpen(false);
    setMSuccess(true);
    setMStudentName("");
    setMStudentGrade("");
    setMStudentBirth("");
    setMStudentSchool("");
    setMGuardianName("");
    setMGuardianPhone("");
    setMParentEmail("");
    setMErrors({});
    onRefresh();
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectTarget) return;
    const trimmed = rejectReason.trim();
    if (!trimmed) {
      setRejectError("Alasan penolakan wajib diisi.");
      return;
    }
    try {
      setEnrollments(
        await updateEnrollmentStatus(rejectTarget.id, "rejected", trimmed)
      );
      setActionError("");
    } catch (err) {
      setRejectError(getErrorMessage(err, "Gagal menolak pendaftaran."));
      return;
    }
    setRejectTarget(null);
    setRejectReason("");
    setRejectError("");
    onRefresh();
  };

  const pendingItems = useMemo(
    () => enrollments.filter((e) => e.status === "pending_approval"),
    [enrollments]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return pendingItems;
    return pendingItems.filter(
      (e) =>
        e.student.fullName.toLowerCase().includes(q) ||
        e.guardian.fullName.toLowerCase().includes(q) ||
        e.programTitle.toLowerCase().includes(q)
    );
  }, [pendingItems, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, safePage, pageSize]);

  return (
    <div className="space-y-5">
      {actionError && (
        <p
          role="alert"
          className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm font-medium text-danger"
        >
          {actionError}
        </p>
      )}
      {/* Search, Info & Tampilkan jumlah data */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 min-w-0">
          <div className="relative w-full sm:w-72 shrink-0">
            <Search
              className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Cari nama siswa, wali, atau program..."
              aria-label="Cari pendaftaran berdasarkan nama siswa"
              className="w-full h-[42px] pl-10 pr-4 rounded-xl border border-border bg-white text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="w-fit min-h-[42px] inline-flex items-center rounded-xl bg-primary-soft/70 border border-primary/20 px-4 py-2 text-xs text-ink">
            Periksa bukti pembayaran orang tua sebelum menyetujui akses kelas.
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-medium text-text-muted whitespace-nowrap">
            Tampilkan:
          </span>
          <div className="relative">
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              aria-label="Jumlah data per halaman"
              className="appearance-none pl-3 pr-8 py-2 rounded-xl border border-border bg-white text-xs font-medium text-ink focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer tabular-nums"
            >
              <option value={10}>10</option>
              <option value={30}>30</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-border p-6 space-y-3 animate-pulse">
          <div className="h-5 bg-bg-muted rounded w-44" />
          <div className="h-12 bg-bg-muted rounded-xl" />
          <div className="h-12 bg-bg-muted rounded-xl" />
          <div className="h-12 bg-bg-muted rounded-xl" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-border p-10 text-center text-sm text-text-muted">
          {query
            ? "Pendaftaran dengan kata kunci tersebut tidak ditemukan."
            : "Belum ada pendaftaran yang menunggu persetujuan."}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-border overflow-hidden">
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-bg-muted/70 border-b border-border text-xs font-bold uppercase tracking-wider text-text-muted">
                  <th className="py-3.5 px-4">Siswa</th>
                  <th className="py-3.5 px-4">Program & Jadwal</th>
                  <th className="py-3.5 px-4">Wali & Kontak</th>
                  <th className="py-3.5 px-4">Pembayaran</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 w-12 text-right">
                    <span className="sr-only">Aksi</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {paginated.map((item, idx) => (
                  <tr
                    key={item.id}
                    className={idx % 2 === 1 ? "bg-bg-muted/30" : "bg-white"}
                  >
                    <td className="py-4 px-4 align-top">
                      <p className="font-bold text-ink">{item.student.fullName}</p>
                      <p className="text-xs text-text-muted">
                        {item.student.level} · {item.student.schoolGrade}
                      </p>
                    </td>
                    <td className="py-4 px-4 align-top">
                      <p className="font-semibold text-ink">{item.programTitle}</p>
                      <p className="text-xs text-text-muted">{item.selectedSchedule}</p>
                    </td>
                    <td className="py-4 px-4 align-top">
                      <p className="font-medium text-ink">{item.guardian.fullName}</p>
                      <p className="text-xs text-text-muted">{item.guardian.phone}</p>
                    </td>
                    <td className="py-4 px-4 align-top whitespace-nowrap">
                      <p className="font-bold text-ink tabular-nums">
                        {formatRupiah(item.payment.amount)}
                      </p>
                      <p className="text-xs text-text-muted">
                        {METHOD_LABELS[item.payment.method]}{" "}
                        <button
                          type="button"
                          onClick={() => setPreviewItem(item)}
                          className="text-primary font-semibold hover:underline focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none rounded"
                        >
                          · Lihat bukti
                        </button>
                      </p>
                    </td>
                    <td className="py-4 px-4 align-top whitespace-nowrap">
                      <span
                        className={`text-xs font-bold ${
                          item.status === "approved"
                            ? "text-success"
                            : item.status === "rejected"
                              ? "text-danger"
                              : "text-warning"
                        }`}
                      >
                        {item.status === "approved"
                          ? "Disetujui"
                          : item.status === "rejected"
                            ? "Ditolak"
                            : "Menunggu Persetujuan"}
                      </span>
                      {item.adminNote && (
                        <p className="text-xs text-text-muted mt-1 max-w-45">
                          {item.adminNote}
                        </p>
                      )}
                    </td>
                    <td className="py-4 px-4 align-top text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          if (openMenu?.item.id === item.id) {
                            setOpenMenu(null);
                            return;
                          }
                          const rect = e.currentTarget.getBoundingClientRect();
                          const openUp = rect.bottom + 190 > window.innerHeight;
                          const left = Math.min(
                            window.innerWidth - 216,
                            Math.max(8, rect.right - 208)
                          );
                          setOpenMenu({
                            item,
                            top: openUp ? rect.top - 6 : rect.bottom + 6,
                            left,
                            openUp,
                          });
                        }}
                        aria-label={`Menu aksi untuk ${item.student.fullName}`}
                        aria-expanded={openMenu?.item.id === item.id}
                        className={`h-8 w-8 inline-flex items-center justify-center rounded-lg transition cursor-pointer ${
                          openMenu?.item.id === item.id
                            ? "bg-bg-muted text-ink"
                            : "text-text-muted hover:text-ink hover:bg-bg-muted"
                        }`}
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="md:hidden divide-y divide-border">
            {paginated.map((item) => (
              <div key={item.id} className="p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-ink">
                      {item.student.fullName} ({item.student.level})
                    </p>
                    <p className="text-xs text-text-muted">{item.programTitle}</p>
                  </div>
                  <span
                    className={`text-xs font-bold shrink-0 ${
                      item.status === "approved"
                        ? "text-success"
                        : item.status === "rejected"
                          ? "text-danger"
                          : "text-warning"
                    }`}
                  >
                    {item.status === "approved"
                      ? "Disetujui"
                      : item.status === "rejected"
                        ? "Ditolak"
                        : "Menunggu Persetujuan"}
                  </span>
                </div>
                <p className="text-xs text-text-muted">
                  Wali: {item.guardian.fullName} ({item.guardian.phone}) ·{" "}
                  <strong className="text-ink tabular-nums">
                    {formatRupiah(item.payment.amount)}
                  </strong>{" "}
                  ({METHOD_LABELS[item.payment.method]})
                </p>
                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => setPreviewItem(item)}
                    className="text-xs font-semibold text-primary hover:underline focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none rounded"
                  >
                    Lihat bukti pembayaran
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      if (openMenu?.item.id === item.id) {
                        setOpenMenu(null);
                        return;
                      }
                      const rect = e.currentTarget.getBoundingClientRect();
                      const openUp = rect.bottom + 190 > window.innerHeight;
                      const left = Math.min(
                        window.innerWidth - 216,
                        Math.max(8, rect.right - 208)
                      );
                      setOpenMenu({
                        item,
                        top: openUp ? rect.top - 6 : rect.bottom + 6,
                        left,
                        openUp,
                      });
                    }}
                    aria-label={`Menu aksi untuk ${item.student.fullName}`}
                    aria-expanded={openMenu?.item.id === item.id}
                    className={`h-8 w-8 inline-flex items-center justify-center rounded-lg transition cursor-pointer ${
                      openMenu?.item.id === item.id
                        ? "bg-bg-muted text-ink"
                        : "text-text-muted hover:text-ink hover:bg-bg-muted"
                    }`}
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination Bar */}
          <div className="px-4 py-3.5 border-t border-border bg-bg-muted/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <p className="text-text-muted">
              Menampilkan{" "}
              <strong className="text-ink tabular-nums">
                {(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, filtered.length)}
              </strong>{" "}
              dari <strong className="text-ink tabular-nums">{filtered.length}</strong> pendaftaran
            </p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                aria-label="Halaman sebelumnya"
                className="w-8 h-8 rounded-lg border border-border bg-white flex items-center justify-center text-ink hover:border-primary disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2.5 font-semibold text-ink tabular-nums">
                Halaman {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                aria-label="Halaman berikutnya"
                className="w-8 h-8 rounded-lg border border-border bg-white flex items-center justify-center text-ink hover:border-primary disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal detail lengkap pendaftaran & pembayaran */}
      {detailItem &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4 overflow-hidden"
            onClick={() => setDetailItem(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="detail-modal-title"
              data-lenis-prevent
              className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-5 shadow-xl max-h-[90vh] overflow-y-auto overscroll-contain"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3 border-b border-border pb-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                    Detail Pendaftaran &amp; Pembayaran
                  </span>
                  <h3 id="detail-modal-title" className="text-lg font-bold text-ink mt-0.5">
                    {detailItem.student.fullName}
                  </h3>
                  <p className="text-xs text-text-muted">
                    ID Pendaftaran: <span className="font-mono">{detailItem.id}</span> · Didaftarkan{" "}
                    {new Date(detailItem.createdAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDetailItem(null)}
                  className="p-1.5 rounded-lg hover:bg-bg-muted text-text-muted focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none cursor-pointer"
                  aria-label="Tutup"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="rounded-xl border border-border p-4 space-y-2 bg-bg-muted/30">
                  <p className="font-bold text-ink uppercase tracking-wider text-[11px]">
                    Data Siswa
                  </p>
                  <div className="space-y-1.5">
                    <p><span className="text-text-muted">Nama:</span> <strong>{detailItem.student.fullName}</strong></p>
                    <p><span className="text-text-muted">Jenjang:</span> <strong>{detailItem.student.level}</strong></p>
                    <p><span className="text-text-muted">Kelas / Usia:</span> <strong>{detailItem.student.schoolGrade || "-"}</strong></p>
                    <p><span className="text-text-muted">Asal Sekolah:</span> <strong>{detailItem.student.schoolName || "-"}</strong></p>
                    <p><span className="text-text-muted">Tanggal Lahir:</span> <strong>{detailItem.student.birthDate || "-"}</strong></p>
                    {detailItem.student.notes && (
                      <p><span className="text-text-muted">Catatan:</span> {detailItem.student.notes}</p>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-border p-4 space-y-2 bg-bg-muted/30">
                  <p className="font-bold text-ink uppercase tracking-wider text-[11px]">
                    Data Orang Tua / Wali
                  </p>
                  <div className="space-y-1.5">
                    <p><span className="text-text-muted">Nama Wali:</span> <strong>{detailItem.guardian.fullName}</strong></p>
                    <p><span className="text-text-muted">Hubungan:</span> <strong>{detailItem.guardian.relationship}</strong></p>
                    <p><span className="text-text-muted">Email:</span> <strong>{detailItem.guardian.email || detailItem.parentEmail}</strong></p>
                    <p><span className="text-text-muted">No. HP / WA:</span> <strong>{detailItem.guardian.phone || "-"}</strong></p>
                    <p><span className="text-text-muted">Alamat:</span> {detailItem.guardian.address || "-"}</p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-border p-4 space-y-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-ink uppercase tracking-wider text-[11px]">
                      Program &amp; Pembayaran
                    </p>
                    <p className="text-sm font-bold text-primary mt-1">{detailItem.programTitle}</p>
                    <p className="text-text-muted">{detailItem.selectedSchedule}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-ink tabular-nums">
                      {formatRupiah(detailItem.payment.amount)}
                    </p>
                    <p className="text-text-muted">{METHOD_LABELS[detailItem.payment.method]}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-border">
                  <p><span className="text-text-muted">ID Pembayaran:</span> <strong className="font-mono">{detailItem.payment.id}</strong></p>
                  <p><span className="text-text-muted">Waktu Kirim:</span> <strong>{new Date(detailItem.payment.submittedAt).toLocaleString("id-ID")}</strong></p>
                  {detailItem.payment.notes && (
                    <p className="sm:col-span-2"><span className="text-text-muted">Keterangan:</span> <strong>{detailItem.payment.notes}</strong></p>
                  )}
                </div>

                {detailItem.payment.proofDataUrl ? (
                  <div className="pt-2">
                    <p className="text-text-muted mb-1.5 font-semibold">Bukti Pembayaran:</p>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={detailItem.payment.proofDataUrl}
                      alt={`Bukti pembayaran ${detailItem.student.fullName}`}
                      className="w-full max-h-72 object-contain rounded-xl border border-border bg-bg-muted"
                    />
                  </div>
                ) : (
                  <p className="text-text-muted italic pt-1">
                    {detailItem.payment.proofFileName
                      ? `File bukti: ${detailItem.payment.proofFileName}`
                      : "Tidak ada lampiran foto bukti pembayaran (metode cash / data awal)."}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-border">
                {detailItem.status !== "rejected" && (
                  <button
                    type="button"
                    onClick={() => {
                      const target = detailItem;
                      setDetailItem(null);
                      setRejectReason("");
                      setRejectError("");
                      setRejectTarget(target);
                    }}
                    className="min-h-9 px-4 rounded-xl bg-danger hover:bg-danger-hover text-white text-xs font-bold transition cursor-pointer"
                  >
                    Tolak
                  </button>
                )}
                {detailItem.status !== "approved" && (
                  <button
                    type="button"
                    onClick={() => {
                      const target = detailItem;
                      setDetailItem(null);
                      setApproveTarget(target);
                    }}
                    className="min-h-9 px-4 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold transition cursor-pointer"
                  >
                    Setujui Pendaftaran
                  </button>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Modal bukti pembayaran */}
      {previewItem &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4"
            onClick={() => setPreviewItem(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="proof-modal-title"
              className="bg-white rounded-2xl max-w-md w-full p-5 space-y-4 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h3 id="proof-modal-title" className="text-base font-bold text-ink">
                  Bukti Pembayaran - {previewItem.student.fullName}
                </h3>
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  className="p-1.5 rounded-lg hover:bg-bg-muted text-text-muted focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                  aria-label="Tutup"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {previewItem.payment.proofDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewItem.payment.proofDataUrl}
                  alt={`Bukti pembayaran ${previewItem.student.fullName}`}
                  className="w-full max-h-80 object-contain rounded-xl border border-border bg-bg-muted"
                />
              ) : (
                <div className="p-8 rounded-xl border border-border bg-bg-muted text-center text-sm text-text-muted">
                  File demo: <strong>{previewItem.payment.proofFileName}</strong>
                </div>
              )}
            </div>
          </div>,
          document.body
        )}

      {/* Modal alasan penolakan */}
      {rejectTarget &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4"
            onClick={() => setRejectTarget(null)}
          >
            <form
              role="dialog"
              aria-modal="true"
              aria-labelledby="reject-modal-title"
              onSubmit={handleRejectSubmit}
              className="bg-white rounded-2xl max-w-md w-full p-5 space-y-4 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 id="reject-modal-title" className="text-base font-bold text-ink">
                Tolak Pendaftaran {rejectTarget.student.fullName}?
              </h3>
              <div>
                <label
                  htmlFor="reject-reason"
                  className="block text-xs font-semibold text-ink mb-1.5"
                >
                  Alasan Penolakan <span className="text-danger">*</span>
                </label>
                <textarea
                  id="reject-reason"
                  rows={3}
                  required
                  value={rejectReason}
                  onChange={(e) => {
                    setRejectReason(e.target.value);
                    if (rejectError) setRejectError("");
                  }}
                  placeholder="Contoh: Bukti transfer buram atau nominal belum sesuai."
                  className="w-full p-3 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary"
                />
                {rejectError && (
                  <p className="text-xs font-semibold text-danger mt-1">{rejectError}</p>
                )}
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setRejectTarget(null);
                    setRejectError("");
                  }}
                  className="min-h-10 px-4 rounded-xl border border-border text-xs font-semibold text-ink hover:bg-bg-muted focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="min-h-10 px-4 rounded-xl bg-danger text-white text-xs font-bold hover:bg-danger-hover focus-visible:ring-2 focus-visible:ring-danger focus-visible:outline-none cursor-pointer"
                >
                  Konfirmasi Tolak
                </button>
              </div>
            </form>
          </div>,
          document.body
        )}

      {/* Modal konfirmasi hapus */}
      {deleteTarget &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4"
            onClick={() => setDeleteTarget(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-modal-title"
              className="bg-white rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h3 id="delete-modal-title" className="text-base font-bold text-ink">
                  Hapus Pendaftaran?
                </h3>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="p-1.5 rounded-lg hover:bg-bg-muted text-text-muted focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                  aria-label="Tutup"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-xs text-text-muted">
                Pendaftaran <strong className="text-ink">{deleteTarget.student.fullName}</strong>{" "}
                ({deleteTarget.programTitle}) akan dihapus permanen. Aksi ini tidak dapat dibatalkan.
              </p>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="min-h-10 px-4 rounded-xl border border-border text-xs font-semibold text-ink hover:bg-bg-muted focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  className="min-h-10 px-4 rounded-xl bg-danger text-white text-xs font-bold hover:bg-danger-hover focus-visible:ring-2 focus-visible:ring-danger focus-visible:outline-none"
                >
                  Hapus
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Modal pendaftaran manual */}
      {manualOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4"
            onClick={() => setManualOpen(false)}
          >
            <form
              role="dialog"
              aria-modal="true"
              aria-labelledby="manual-modal-title"
              onSubmit={handleManualSubmit}
              className="bg-white rounded-2xl max-w-lg w-full p-5 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
            <div className="flex items-center justify-between">
              <h3 id="manual-modal-title" className="text-base font-bold text-ink">
                Tambah Pendaftaran Manual
              </h3>
              <button
                type="button"
                onClick={() => setManualOpen(false)}
                className="p-1.5 rounded-lg hover:bg-bg-muted text-text-muted focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                aria-label="Tutup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label htmlFor="m-program" className="block text-xs font-semibold text-ink mb-1">
                  Program <span className="text-danger">*</span>
                </label>
                <select
                  id="m-program"
                  value={mProgramId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    const nextProg = BIMBEL_PROGRAMS.find((p) => p.id === nextId) ?? BIMBEL_PROGRAMS[0];
                    setMProgramId(nextId);
                    setMSchedule(nextProg.scheduleOptions[0]);
                  }}
                  className="w-full p-3 rounded-xl border border-border text-sm bg-white outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer"
                >
                  {BIMBEL_PROGRAMS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} - {formatRupiah(p.price)}/bln
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="m-schedule" className="block text-xs font-semibold text-ink mb-1">
                  Jadwal Kelas <span className="text-danger">*</span>
                </label>
                <select
                  id="m-schedule"
                  value={mSchedule}
                  onChange={(e) => setMSchedule(e.target.value)}
                  className="w-full p-3 rounded-xl border border-border text-sm bg-white outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer"
                >
                  {mProgram.scheduleOptions.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="m-stu-name" className="block text-xs font-semibold text-ink mb-1">
                  Nama Siswa <span className="text-danger">*</span>
                </label>
                <input
                  id="m-stu-name"
                  type="text"
                  value={mStudentName}
                  onChange={(e) => setMStudentName(e.target.value)}
                  placeholder="Nama lengkap siswa"
                  className="w-full p-3 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
                {mErrors.studentName && (
                  <p className="mt-1 text-xs font-medium text-danger">{mErrors.studentName}</p>
                )}
              </div>
              <div>
                <label htmlFor="m-stu-level" className="block text-xs font-semibold text-ink mb-1">
                  Jenjang
                </label>
                <select
                  id="m-stu-level"
                  value={mStudentLevel}
                  onChange={(e) => setMStudentLevel(e.target.value as EducationLevel)}
                  className="w-full p-3 rounded-xl border border-border text-sm bg-white outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer"
                >
                  {(["Preschool", "TK", "SD", "SMP", "SMA"] as EducationLevel[]).map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="m-stu-grade" className="block text-xs font-semibold text-ink mb-1">
                  Kelas / Usia <span className="text-danger">*</span>
                </label>
                <input
                  id="m-stu-grade"
                  type="text"
                  value={mStudentGrade}
                  onChange={(e) => setMStudentGrade(e.target.value)}
                  placeholder="Kelas 4 SD / 6 Tahun"
                  className="w-full p-3 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
                {mErrors.studentGrade && (
                  <p className="mt-1 text-xs font-medium text-danger">{mErrors.studentGrade}</p>
                )}
              </div>
              <div>
                <label htmlFor="m-stu-birth" className="block text-xs font-semibold text-ink mb-1">
                  Tanggal Lahir
                </label>
                <input
                  id="m-stu-birth"
                  type="date"
                  value={mStudentBirth}
                  onChange={(e) => setMStudentBirth(e.target.value)}
                  className="w-full p-3 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer"
                />
              </div>
              <div>
                <label htmlFor="m-stu-school" className="block text-xs font-semibold text-ink mb-1">
                  Asal Sekolah
                </label>
                <input
                  id="m-stu-school"
                  type="text"
                  value={mStudentSchool}
                  onChange={(e) => setMStudentSchool(e.target.value)}
                  placeholder="SDN 004 Loa Bakung"
                  className="w-full p-3 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="m-grd-name" className="block text-xs font-semibold text-ink mb-1">
                  Nama Wali <span className="text-danger">*</span>
                </label>
                <input
                  id="m-grd-name"
                  type="text"
                  value={mGuardianName}
                  onChange={(e) => setMGuardianName(e.target.value)}
                  placeholder="Nama lengkap wali/orang tua"
                  className="w-full p-3 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
                {mErrors.guardianName && (
                  <p className="mt-1 text-xs font-medium text-danger">{mErrors.guardianName}</p>
                )}
              </div>
              <div>
                <label htmlFor="m-grd-phone" className="block text-xs font-semibold text-ink mb-1">
                  No. WhatsApp <span className="text-danger">*</span>
                </label>
                <input
                  id="m-grd-phone"
                  type="tel"
                  value={mGuardianPhone}
                  onChange={(e) => setMGuardianPhone(e.target.value)}
                  placeholder="0812-0000-1122"
                  className="w-full p-3 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
                {mErrors.guardianPhone && (
                  <p className="mt-1 text-xs font-medium text-danger">{mErrors.guardianPhone}</p>
                )}
              </div>
              <div>
                <label htmlFor="m-parent-email" className="block text-xs font-semibold text-ink mb-1">
                  Email Wali <span className="text-danger">*</span>
                </label>
                <input
                  id="m-parent-email"
                  type="email"
                  value={mParentEmail}
                  onChange={(e) => setMParentEmail(e.target.value)}
                  placeholder="wali@email.com"
                  className="w-full p-3 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
                {mErrors.parentEmail && (
                  <p className="mt-1 text-xs font-medium text-danger">{mErrors.parentEmail}</p>
                )}
                {mErrors.submit && (
                  <p role="alert" className="mt-2 text-xs font-semibold text-danger">
                    {mErrors.submit}
                  </p>
                )}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="m-pay-method" className="block text-xs font-semibold text-ink mb-1">
                  Metode Pembayaran
                </label>
                <select
                  id="m-pay-method"
                  value={mPaymentMethod}
                  onChange={(e) => setMPaymentMethod(e.target.value as PaymentMethod)}
                  className="w-full p-3 rounded-xl border border-border text-sm bg-white outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer"
                >
                  <option value="cash">Cash (Bayar di Tempat)</option>
                  <option value="transfer">Transfer Bank</option>
                  <option value="qris">QRIS</option>
                </select>
                <p className="mt-1 text-[11px] text-text-muted">
                  Pendaftaran manual langsung berstatus <strong className="text-success">Disetujui</strong>.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setManualOpen(false)}
                className="min-h-10 px-4 rounded-xl border border-border text-xs font-semibold text-ink hover:bg-bg-muted focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
              >
                Batal
              </button>
              <button
                type="submit"
                className="min-h-10 px-4 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
              >
                Tambah & Setujui
              </button>
            </div>
            </form>
          </div>,
          document.body
        )}

      {/* Pop-up Menu Aksi Baris (Titik Tiga) */}
      {openMenu &&
        createPortal(
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setOpenMenu(null)}
              aria-hidden="true"
            />
            <div
              role="menu"
              style={{
                top: openMenu.top,
                left: openMenu.left,
                transform: openMenu.openUp ? "translateY(-100%)" : undefined,
              }}
              className="fixed z-50 w-52 rounded-xl border border-border bg-white shadow-lg py-1.5"
            >
              {openMenu.item.status !== "approved" && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    const target = openMenu.item;
                    setOpenMenu(null);
                    setApproveTarget(target);
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs font-semibold text-ink hover:bg-bg-muted flex items-center gap-2.5 transition cursor-pointer"
                >
                  <UserCheck className="w-3.5 h-3.5 text-ink" />
                  Setujui Pendaftaran
                </button>
              )}

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  const target = openMenu.item;
                  setOpenMenu(null);
                  setDetailItem(target);
                }}
                className="w-full px-3.5 py-2 text-left text-xs font-semibold text-ink hover:bg-bg-muted flex items-center gap-2.5 transition cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5 text-ink" />
                Lihat Detail
              </button>

              <div className="my-1 border-t border-border" />

              {openMenu.item.status !== "rejected" && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    const target = openMenu.item;
                    setOpenMenu(null);
                    setRejectReason("");
                    setRejectError("");
                    setRejectTarget(target);
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs font-semibold text-danger hover:bg-danger-soft flex items-center gap-2.5 transition cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  Tolak Pendaftaran
                </button>
              )}

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  const target = openMenu.item;
                  setOpenMenu(null);
                  setDeleteTarget(target);
                }}
                className="w-full px-3.5 py-2 text-left text-xs font-semibold text-danger hover:bg-danger-soft flex items-center gap-2.5 transition cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Hapus Pendaftaran
              </button>
            </div>
          </>,
          document.body
        )}
      {/* Modal konfirmasi setujui pendaftaran */}
      {approveTarget &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4 overflow-hidden"
            onClick={() => setApproveTarget(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="approve-modal-title"
              className="bg-white rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h3 id="approve-modal-title" className="text-base font-bold text-ink">
                  Setujui Pendaftaran?
                </h3>
                <button
                  type="button"
                  onClick={() => setApproveTarget(null)}
                  className="p-1.5 rounded-lg hover:bg-bg-muted text-text-muted cursor-pointer"
                  aria-label="Tutup"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-xs text-text-muted">
                Apakah Anda yakin ingin menyetujui pendaftaran atas nama{" "}
                <strong className="text-ink">{approveTarget.student.fullName}</strong> (
                {approveTarget.programTitle})?
              </p>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setApproveTarget(null)}
                  className="min-h-10 px-4 rounded-xl border border-border text-xs font-semibold text-ink hover:bg-bg-muted cursor-pointer"
                >
                  Tidak
                </button>
                <button
                  type="button"
                  onClick={() => {
                    void handleApprove(approveTarget.id);
                    setApproveTarget(null);
                  }}
                  className="min-h-10 px-4 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-hover transition cursor-pointer"
                >
                  Setuju
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
