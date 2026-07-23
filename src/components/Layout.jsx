import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import {
  BookOpen,
  Boxes,
  ClipboardList,
  Cloud,
  CloudOff,
  DatabaseBackup,
  Menu,
  RefreshCw,
  X,
} from 'lucide-react'
import { useApp } from '../context/AppContext'

const links = [
  ['/fichas-tecnicas', 'Fichas técnicas', BookOpen],
  ['/ingredientes', 'Base de ingredientes', Boxes],
  ['/copias-seguranca', 'Cópias de segurança', DatabaseBackup],
]

export default function Layout() {
  const [open, setOpen] = useState(false)

  const {
    cloudStatus,
    cloudError,
    refreshRecipesFromCloud,
  } = useApp()

  async function handleRefreshCloud() {
    if (
      cloudStatus === 'loading' ||
      cloudStatus === 'syncing'
    ) {
      return
    }

    try {
      await refreshRecipesFromCloud()
    } catch {
      // O erro já é tratado e apresentado pelo AppContext.
    }
  }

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
              <p className="font-bold">
                Fichas Técnicas
              </p>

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
        <header className="sticky top-0 z-20 border-b border-emerald-100 bg-white/90 px-4 py-3 backdrop-blur lg:px-8">
          <div className="flex items-center gap-4">
            <button
              type="button"
              aria-label="Abrir menu"
              className="btn-secondary lg:hidden"
              onClick={() => setOpen(true)}
            >
              <Menu size={20} />
            </button>

            <div className="min-w-0 flex-1">
              <p className="text-sm text-slate-500">
                Ferramenta simples de criação e impressão
              </p>

              <h1 className="truncate font-bold text-emerald-950">
                Fichas técnicas de confeção
              </h1>
            </div>

            <CloudStatus
              status={cloudStatus}
              error={cloudError}
              onRefresh={handleRefreshCloud}
            />
          </div>

          <div className="mt-3 md:hidden">
            <CloudStatus
              status={cloudStatus}
              error={cloudError}
              onRefresh={handleRefreshCloud}
              mobile
            />
          </div>
        </header>

        <main className="p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

function CloudStatus({
  status,
  error,
  onRefresh,
  mobile = false,
}) {
  const commonClasses = mobile
    ? 'flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold'
    : 'hidden items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold md:flex'

  if (status === 'synced') {
    return (
      <button
        type="button"
        onClick={onRefresh}
        title="Clique para atualizar as fichas a partir da cloud"
        className={`${commonClasses} bg-emerald-100 text-emerald-800 transition hover:bg-emerald-200`}
      >
        <Cloud size={16} />
        Sincronizado
      </button>
    )
  }

  if (status === 'syncing') {
    return (
      <div
        className={`${commonClasses} bg-amber-100 text-amber-800`}
      >
        <RefreshCw
          size={16}
          className="animate-spin"
        />
        A sincronizar…
      </div>
    )
  }

  if (status === 'loading') {
    return (
      <div
        className={`${commonClasses} bg-sky-100 text-sky-800`}
      >
        <RefreshCw
          size={16}
          className="animate-spin"
        />
        A carregar…
      </div>
    )
  }

  return (
    <button
      type="button"
      onClick={onRefresh}
      title={
        error ||
        'Sem ligação à cloud. Clique para tentar novamente.'
      }
      className={`${commonClasses} bg-red-100 text-red-800 transition hover:bg-red-200`}
    >
      <CloudOff size={16} />
      Sem ligação
    </button>
  )
}