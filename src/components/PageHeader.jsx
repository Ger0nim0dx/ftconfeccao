export default function PageHeader({ title, description, action }) {
  return <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
    <div><h2 className="text-2xl font-bold text-emerald-950">{title}</h2><p className="mt-1 text-slate-600">{description}</p></div>
    {action}
  </div>
}
