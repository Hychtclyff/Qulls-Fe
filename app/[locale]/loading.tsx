export default function LocaleLoading() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-6 pt-28 pb-24">
      <div className="h-80 animate-pulse rounded-3xl bg-slate-100" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
        <div className="h-56 animate-pulse rounded-3xl bg-slate-100 md:col-span-6" />
        <div className="h-56 animate-pulse rounded-3xl bg-slate-100 md:col-span-6" />
      </div>
    </div>
  );
}
