export default function AdminLoading() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="h-3 w-28 bg-emerald-muted/50 rounded-[2px]" />
          <div className="h-9 w-64 bg-emerald-dark border border-border-subtle rounded-[2px]" />
        </div>
        <div className="h-10 w-40 bg-emerald-dark border border-border-subtle rounded-[2px]" />
      </div>
      <div className="h-px w-full bg-border-subtle" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 aestra-card p-5 space-y-3">
            <div className="h-3 w-24 bg-forest-rich rounded-[2px]" />
            <div className="h-8 w-16 bg-forest-rich rounded-[2px]" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="h-72 aestra-card" />
        <div className="h-72 aestra-card" />
      </div>
    </div>
  );
}
