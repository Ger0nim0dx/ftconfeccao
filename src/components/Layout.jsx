import { NavLink, Outlet } from 'react-router-dom'
import { BookOpen, Boxes, ClipboardList, Menu } from 'lucide-react'
import { useState } from 'react'

const links = [
  ['/fichas-tecnicas', 'Fichas técnicas', BookOpen],
  ['/ingredientes', 'Base de ingredientes', Boxes],
]

export default function Layout() {
  const [open, setOpen] = useState(false)
  return <div className="min-h-screen lg:grid lg:grid-cols-[250px_1fr]">
    <aside className={`${open ? 'block' : 'hidden'} fixed inset-y-0 left-0 z-40 w-64 bg-emerald-950 p-5 text-white lg:static lg:block lg:w-auto`}>
      <div className="mb-8 flex items-center gap-3"><div className="rounded-xl bg-emerald-700 p-2"><ClipboardList size={24}/></div><div><p className="font-bold">Fichas Técnicas</p><p className="text-xs text-emerald-200">Cozinha institucional</p></div></div>
      <nav className="space-y-2">{links.map(([to,label,Icon]) => <NavLink key={to} to={to} onClick={() => setOpen(false)} className={({isActive}) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${isActive ? 'bg-white text-emerald-950' : 'text-emerald-100 hover:bg-emerald-900'}`}><Icon size={18}/>{label}</NavLink>)}</nav>
    </aside>
    <div><header className="sticky top-0 z-30 flex items-center gap-4 border-b border-emerald-100 bg-white/90 px-4 py-3 backdrop-blur lg:px-8"><button className="btn-secondary lg:hidden" onClick={() => setOpen(!open)}><Menu size={20}/></button><div><p className="text-sm text-slate-500">Ferramenta simples de criação e impressão</p><h1 className="font-bold text-emerald-950">Fichas técnicas de confeção</h1></div></header><main className="p-4 lg:p-8"><Outlet/></main></div>
  </div>
}
