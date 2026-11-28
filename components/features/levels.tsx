export default function Levels() {
  return (
    <section className="py-16 bg-bg-muted">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl md:text-4xl font-poppins text-ink text-center sm:text-left mb-12">
          Jenjang Pendidikan
        </h2>
        <div className="flex flex-wrap justify-center gap-4">
          <article className="px-4 py-2 rounded-full border border-biru-primer-soft/20 hover:border-aksen-oranye/40 text-sm font-medium font-poppins text-ink">
            Preschool
          </article>
          <article className="px-4 py-2 rounded-full border border-biru-primer-soft/20 hover:border-aksen-oranye/40 text-sm font-medium font-poppins text-ink">
            TK
          </article>
          <article className="px-4 py-2 rounded-full border border-biru-primer-soft/20 hover:border-aksen-oranye/40 text-sm font-medium font-poppins text-ink">
            SD
          </article>
          <article className="px-4 py-2 rounded-full border border-biru-primer-soft/20 hover:border-aksen-oranye/40 text-sm font-medium font-poppins text-ink">
            SMP
          </article>
          <article className="px-4 py-2 rounded-full border border-biru-primer-soft/20 hover:border-aksen-oranye/40 text-sm font-medium font-poppins text-ink">
            SMA
          </article>
        </div>
      </div>
    </section>
  );
}