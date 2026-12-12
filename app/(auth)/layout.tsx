export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8 font-poppins">
      {/* Background Image with Color Overlay */}
      <div
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: "url('/assets/hero-bg.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
      <div className="absolute inset-0 bg-biru-primer/80 z-10" />

      {/* Auth Content */}
      <div className="relative z-20 mx-auto w-full max-w-4xl">
        {children}
      </div>
    </div>
  );
}
