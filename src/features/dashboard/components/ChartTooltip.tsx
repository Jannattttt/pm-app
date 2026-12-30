export function ChartTooltip({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 shadow-md">
      <p className="font-medium text-slate-900">{title}</p>
      <p>{detail}</p>
    </div>
  )
}
