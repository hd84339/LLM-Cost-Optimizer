export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-6 py-16">
      <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-8">
        <p className="text-xs font-medium uppercase tracking-widest text-blue-400">
          Meterline &middot; Phase 0 Foundation
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-50">
          TokenWise
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-300">
          Project foundation, strict TypeScript configuration, validation layer,
          and testing infrastructure are initialized. Product UI and landing
          experience are scheduled for Phase 1.
        </p>
      </div>
    </main>
  );
}
