export function LandingPageSkeleton() {
  return (
    <div
      className="min-h-screen bg-bg-muted animate-pulse"
      role="status"
      aria-label="Memuat halaman beranda..."
    >
      <div className="min-h-[85svh] bg-gradient-to-br from-[#0F2C59] via-primary to-[#1E6EA3] px-4 sm:px-6 pt-6 pb-20 flex flex-col">
        <div className="max-w-7xl w-full mx-auto h-14 flex items-center justify-between">
          <div className="h-9 w-28 rounded-lg bg-white/20" />
          <div className="hidden md:flex items-center gap-5">
            <div className="h-4 w-16 rounded bg-white/20" />
            <div className="h-4 w-16 rounded bg-white/20" />
            <div className="h-4 w-16 rounded bg-white/20" />
            <div className="h-4 w-20 rounded bg-white/20" />
          </div>
          <div className="flex items-center gap-3">
            <div className="h-9 w-20 rounded-full bg-white/20" />
            <div className="h-9 w-32 rounded-full bg-white/25 hidden sm:block" />
          </div>
        </div>

        <div className="max-w-3xl w-full mx-auto my-auto text-center space-y-6 pt-12">
          <div className="h-10 sm:h-14 w-4/5 mx-auto rounded-2xl bg-white/20" />
          <div className="h-10 sm:h-14 w-3/5 mx-auto rounded-2xl bg-white/20" />
          <div className="h-5 w-2/3 mx-auto rounded-lg bg-white/15" />
          <div className="flex justify-center gap-4 pt-4">
            <div className="h-12 w-40 rounded-full bg-white/25" />
            <div className="h-12 w-36 rounded-full bg-white/15" />
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 space-y-8">
        <div className="h-8 w-56 rounded-xl bg-slate-200" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="h-56 rounded-3xl bg-white border border-border" />
          <div className="h-56 rounded-3xl bg-white border border-border" />
          <div className="h-56 rounded-3xl bg-white border border-border" />
        </div>
      </div>
    </div>
  );
}

export function AuthPageSkeleton() {
  return (
    <div
      className="min-h-screen bg-bg-muted flex items-center justify-center p-4 animate-pulse"
      role="status"
      aria-label="Memuat halaman autentikasi..."
    >
      <div className="w-full max-w-4xl rounded-3xl bg-white border border-border shadow-lg overflow-hidden grid grid-cols-1 md:grid-cols-2 min-h-[480px]">
        <div className="p-8 sm:p-10 space-y-5 flex flex-col justify-center">
          <div className="h-10 w-28 rounded-lg bg-slate-200" />
          <div className="h-7 w-48 rounded-lg bg-slate-200" />
          <div className="space-y-3 pt-2">
            <div className="h-11 w-full rounded-xl bg-slate-100" />
            <div className="h-11 w-full rounded-xl bg-slate-100" />
            <div className="h-11 w-full rounded-xl bg-slate-200" />
          </div>
        </div>
        <div className="hidden md:flex bg-gradient-to-br from-[#0F2C59] via-primary to-[#1E6EA3] p-10 flex-col justify-center space-y-4">
          <div className="h-8 w-3/4 rounded-xl bg-white/20" />
          <div className="h-4 w-full rounded bg-white/15" />
          <div className="h-4 w-5/6 rounded bg-white/15" />
          <div className="h-10 w-36 rounded-full bg-white/25 mt-4" />
        </div>
      </div>
    </div>
  );
}

export function PortalPageSkeleton() {
  return (
    <div
      className="h-dvh overflow-hidden bg-gradient-to-br from-[#0F2C59] via-primary to-[#1E6EA3] flex lg:p-3 animate-pulse"
      role="status"
      aria-label="Memuat portal..."
    >
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 py-6 px-5 space-y-6">
        <div className="pb-4 border-b border-white/15 space-y-2">
          <div className="h-10 w-32 rounded-lg bg-white/20" />
          <div className="h-3 w-24 rounded bg-white/15" />
        </div>
        <div className="space-y-2.5">
          <div className="h-11 w-full rounded-full bg-white/25" />
          <div className="h-11 w-full rounded-full bg-white/10" />
          <div className="h-11 w-full rounded-full bg-white/10" />
          <div className="h-11 w-full rounded-full bg-white/10" />
        </div>
      </aside>

      <div className="flex-1 min-w-0 bg-bg-muted lg:rounded-[28px] flex flex-col overflow-hidden">
        <div className="h-14 sm:h-16 px-4 sm:px-7 flex items-center justify-between border-b border-border/50 bg-white/60">
          <div className="h-9 w-9 rounded-xl bg-slate-200 lg:hidden" />
          <div className="h-9 w-32 rounded-xl bg-slate-200 ml-auto" />
        </div>
        <div className="flex-1 p-4 sm:p-7 space-y-5 max-w-7xl w-full mx-auto">
          <div className="h-7 w-48 rounded-xl bg-slate-200" />
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
            <div className="h-24 sm:h-32 rounded-2xl bg-white border border-border" />
            <div className="h-24 sm:h-32 rounded-2xl bg-white border border-border" />
            <div className="h-24 sm:h-32 rounded-2xl bg-white border border-border" />
            <div className="h-24 sm:h-32 rounded-2xl bg-white border border-border" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="h-60 rounded-2xl bg-white border border-border" />
            <div className="h-60 rounded-2xl bg-white border border-border" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Skeleton kartu program pada landing page (section "Program & Jenjang"). */
export function ProgramCardsSkeleton({ count = 3 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          role="status"
          aria-label="Memuat program..."
          className="w-full md:w-[calc((100%-3rem)/3)] p-8 rounded-3xl bg-white/95 border border-slate-200/90 shadow-md shadow-slate-900/5 text-left animate-pulse"
        >
          <div className="h-5 w-24 rounded-full bg-slate-200 mb-4" />
          <div className="h-7 w-3/4 rounded-lg bg-slate-200 mb-2" />
          <div className="h-4 w-1/2 rounded bg-slate-100 mb-6" />
          <div className="space-y-2 mb-8">
            <div className="h-3 w-full rounded bg-slate-100" />
            <div className="h-3 w-full rounded bg-slate-100" />
            <div className="h-3 w-2/3 rounded bg-slate-100" />
          </div>
          <div className="h-6 w-40 rounded-lg bg-slate-200 mb-6" />
          <div className="space-y-3 mb-8">
            <div className="h-3 w-5/6 rounded bg-slate-100" />
            <div className="h-3 w-4/6 rounded bg-slate-100" />
            <div className="h-3 w-3/6 rounded bg-slate-100" />
          </div>
          <div className="h-11 w-full rounded-xl bg-slate-200" />
        </div>
      ))}
    </>
  );
}

/** Skeleton kartu pilihan program pada form pendaftaran orang tua. */
export function ProgramSelectSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div
      className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-pulse"
      role="status"
      aria-label="Memuat daftar program..."
    >
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="rounded-2xl border border-border bg-white p-5 space-y-3">
          <div className="h-5 w-20 rounded-full bg-slate-200" />
          <div className="h-6 w-2/3 rounded-lg bg-slate-200" />
          <div className="h-3 w-full rounded bg-slate-100" />
          <div className="h-3 w-4/5 rounded bg-slate-100" />
          <div className="h-5 w-32 rounded bg-slate-200" />
        </div>
      ))}
    </div>
  );
}
