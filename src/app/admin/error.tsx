"use client";

/** Shown instead of a crash page if something on the admin pages fails. */
export default function AdminError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <section className="container-page flex justify-center py-20">
      <div className="w-full max-w-md rounded-[2rem] border-[3px] border-ink bg-white p-8 text-center shadow-[0_6px_0_var(--color-ink)]">
        <h1 className="text-2xl font-bold text-ink">Something went wrong</h1>
        <p className="mt-2 text-muted">Your saved data is safe. Please try again.</p>
        <div className="mt-6 flex justify-center gap-3">
          <button onClick={() => retry()} className="btn-pop rounded-full bg-google-blue-dark px-6 py-3 text-sm font-semibold text-white">Try again</button>
          <button onClick={() => location.reload()} className="btn-pop rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink">Reload page</button>
        </div>
      </div>
    </section>
  );
}
