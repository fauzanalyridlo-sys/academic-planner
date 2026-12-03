function DesktopLoading() {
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


export default function DashboardLoading() {
  return (
    <>
      <main
        className="min-h-screen space-y-4 bg-[#FFF9EB] p-4 text-black md:hidden"
        role="status"
        aria-label="Loading workspace"
      >
        <div className="space-y-4 motion-safe:animate-pulse">
          <header className="flex items-center justify-between py-2">
            <div className="space-y-2">
              <div className="h-3 w-28 rounded bg-neutral-300" />
              <div className="h-8 w-44 rounded bg-neutral-300" />
              <div className="h-3 w-36 rounded bg-neutral-300" />
            </div>
            <div className="h-12 w-12 rounded-xl border-2 border-black bg-[#FFE14D]" />
          </header>

          <div className="h-44 rounded-2xl border-2 border-black bg-[#B9A0FF] p-4 shadow-[3px_3px_0px_#000]">
            <div className="h-4 w-28 rounded bg-black/15" />
            <div className="mt-5 h-12 w-20 rounded bg-black/15" />
            <div className="mt-5 h-3 rounded-full border-2 border-black bg-white" />
          </div>

          <div className="grid grid-cols-3 gap-2">
            {["bg-[#B8F56A]", "bg-[#83D8FF]", "bg-[#FFE14D]"].map((color) => (
              <div
                key={color}
                className={`h-28 rounded-xl border-2 border-black p-3 shadow-[2px_2px_0px_#000] ${color}`}
              >
                <div className="h-5 w-5 rounded bg-black/15" />
                <div className="mt-3 h-7 w-10 rounded bg-black/15" />
                <div className="mt-2 h-2 w-full rounded bg-black/15" />
              </div>
            ))}
          </div>

          <div className="space-y-3 rounded-2xl border-2 border-black bg-white p-4 shadow-[3px_3px_0px_#000]">
            <div className="h-5 w-32 rounded bg-neutral-300" />
            <div className="h-14 rounded-xl border-2 border-neutral-200 bg-neutral-100" />
            <div className="h-14 rounded-xl border-2 border-neutral-200 bg-neutral-100" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {["bg-[#FFE14D]", "bg-[#B8F56A]"].map((color) => (
              <div
                key={color}
                className={`h-40 rounded-2xl border-2 border-black p-3 shadow-[3px_3px_0px_#000] ${color}`}
              >
                <div className="h-6 w-6 rounded bg-black/15" />
                <div className="mt-4 h-4 w-20 rounded bg-black/15" />
                <div className="mt-3 h-9 w-16 rounded bg-black/15" />
                <div className="mt-3 h-2.5 rounded-full border-2 border-black bg-white" />
              </div>
            ))}
          </div>
        </div>

        <p className="text-center text-xs font-bold text-neutral-500">
          Loading workspace...
        </p>
      </main>

      <div className="hidden md:block">
        <DesktopLoading />
      </div>
    </>
  );
}
