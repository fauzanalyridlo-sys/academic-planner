export default function DashboardLoading() {
  return (
    <main
      className="min-h-screen bg-[#FFF9EB] p-4 md:p-8"
      role="status"
      aria-label="Loading page"
    >
      <div className="mx-auto max-w-6xl motion-safe:animate-pulse">
        <div className="mb-3 h-4 w-28 bg-neutral-300" />
        <div className="mb-8 h-9 w-56 max-w-full bg-neutral-300" />

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="border-[3px] border-black bg-white p-4 shadow-[4px_4px_0px_#000]"
            >
              <div className="mb-4 h-4 w-16 bg-neutral-200" />
              <div className="h-8 w-12 bg-[#FFE14D]" />
            </div>
          ))}
        </div>

        <div className="mt-8 space-y-4">
          {Array.from({ length: 3 }, (_, index) => (
            <div
              key={index}
              className="border-[3px] border-black bg-white p-5 shadow-[4px_4px_0px_#000]"
            >
              <div className="mb-3 h-5 w-1/2 bg-neutral-300" />
              <div className="h-4 w-3/4 bg-neutral-200" />
            </div>
          ))}
        </div>

        <p className="mt-8 text-center text-xs font-black uppercase tracking-widest">
          Loading workspace...
        </p>
      </div>
    </main>
  );
}
