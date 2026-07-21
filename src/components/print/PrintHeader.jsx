import { CalendarDays } from 'lucide-react'
import logo from '../../assets/ftconfeccao-logo.png'

function formatDate(value) {
  const date = value ? new Date(value) : new Date()

  if (Number.isNaN(date.getTime())) {
    return new Intl.DateTimeFormat('pt-PT').format(
      new Date(),
    )
  }

  return new Intl.DateTimeFormat('pt-PT').format(date)
}

export default function PrintHeader({ recipe }) {
  const emissionDate = formatDate(
    recipe.updatedAt || recipe.createdAt,
  )

  return (
    <header className="overflow-hidden rounded-xl border border-slate-300">
      <div className="grid grid-cols-[150px_minmax(0,1fr)_170px]">
        <div className="flex min-h-28 items-center justify-center border-r border-slate-300 bg-white p-4">
          <img
            src={logo}
            alt="FTConfeção"
            className="max-h-24 w-auto object-contain"
          />
        </div>

        <div className="flex flex-col justify-center p-5 text-center">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-700">
            FTConfeção
          </p>

          <h1 className="mt-2 text-2xl font-extrabold uppercase tracking-wide text-slate-950">
            Ficha Técnica de Confeção
          </h1>

          <p className="mt-2 text-xs text-slate-500">
            Gestão de Fichas Técnicas de Confeção
          </p>
        </div>

        <div className="border-l border-slate-300">
          <div className="border-b border-slate-300 p-3">
            <p className="text-[9px] font-bold uppercase tracking-wide text-slate-500">
              Código
            </p>

            <p className="mt-1 text-base font-bold text-slate-950">
              {recipe.code || '—'}
            </p>
          </div>

          <div className="border-b border-slate-300 p-3">
            <p className="text-[9px] font-bold uppercase tracking-wide text-slate-500">
              Revisão
            </p>

            <p className="mt-1 text-sm font-semibold text-slate-900">
              01
            </p>
          </div>

          <div className="p-3">
            <p className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-wide text-slate-500">
              <CalendarDays size={12} />
              Emissão
            </p>

            <p className="mt-1 text-sm font-semibold text-slate-900">
              {emissionDate}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 border-t border-slate-300">
        <div className="border-r border-slate-300 p-4">
          <p className="text-[9px] font-bold uppercase tracking-wide text-slate-500">
            Designação da preparação
          </p>

          <h2 className="mt-1 text-xl font-bold text-slate-950">
            {recipe.name || 'Receita sem designação'}
          </h2>
        </div>

        <div className="grid grid-cols-2">
          <div className="border-r border-slate-300 p-4">
            <p className="text-[9px] font-bold uppercase tracking-wide text-slate-500">
              Categoria
            </p>

            <p className="mt-1 text-sm font-semibold text-slate-900">
              {recipe.category || '—'}
            </p>
          </div>

          <div className="p-4">
            <p className="text-[9px] font-bold uppercase tracking-wide text-slate-500">
              Valência
            </p>

            <p className="mt-1 text-sm font-semibold text-slate-900">
              {recipe.valence || '—'}
            </p>
          </div>
        </div>
      </div>
    </header>
  )
}