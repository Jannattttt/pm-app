export function AuthDivider({ label }: { label: string }) {
  return (
    <div className="flex items-center">
      <span className="flex-1 border-t border-slate-200/80" />
      <span className="bg-white px-2 text-xs text-slate-400">{label}</span>
      <span className="flex-1 border-t border-slate-200/80" />
    </div>
  )
}
