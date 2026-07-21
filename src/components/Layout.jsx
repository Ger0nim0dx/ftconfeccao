import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import {
  BookOpen,
  Boxes,
  ClipboardList,
  DatabaseBackup,
  Menu,
  X,
} from 'lucide-react'

const links = [
  ['/fichas-tecnicas', 'Fichas técnicas', BookOpen],
  ['/ingredientes', 'Base de ingredientes', Boxes],
  ['/copias-seguranca', 'Cópias de segurança', DatabaseBackup],
]

export default function Layout() {
  const [open, setOpen] = useState(false)

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[250px_1fr]">
      {open && (
        <button
          type="button"
          aria-label="Fechar menu"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-emerald-950 p-5 text-white transition-transform duration-200 lg:static lg:block lg:w-auto lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="mb-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-700 p-2">
              <ClipboardList size={24} />
            </div>

            <div>
              <p className="font-bold">Fichas Técnicas</p>

              <p className="text-xs text-emerald-200">
                Cozinha institucional
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Fechar menu"
            onClick={() => setOpen(false)}
            className="rounded-lg p-2 text-emerald-100 hover:bg-emerald-900 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="space-y-2">
          {links.map(([to, label, Icon]) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-white text-emerald-950'
                    : 'text-emerald-100 hover:bg-emerald-900'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex items-center gap-4 border-b border-emerald-100 bg-white/90 px-4 py-3 backdrop-blur lg:px-8">
          <button
            type="button"
            aria-label="Abrir menu"
            className="btn-secondary lg:hidden"
            onClick={() => setOpen(true)}
          >
            <Menu size={20} />
          </button>

          <div>
            <p className="text-sm text-slate-500">
              Ferramenta simples de criação e impressão
            </p>

            <h1 className="font-bold text-emerald-950">
              Fichas técnicas de confeção
            </h1>
          </div>
        </header>

        <main className="p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}