function formatDate(value) {
  const date = value ? new Date(value) : new Date()

  if (Number.isNaN(date.getTime())) {
    return new Intl.DateTimeFormat('pt-PT').format(
      new Date(),
    )
  }

  return new Intl.DateTimeFormat('pt-PT').format(date)
}

function SignatureField({ label }) {
  return (
    <div>
      <div className="h-10 border-b border-slate-700" />

      <p className="mt-2 text-center text-[9px] font-bold uppercase tracking-wide text-slate-500">
        {label}
      </p>
    </div>
  )
}

export default function PrintFooter({ recipe }) {
  const emissionDate = formatDate(
    recipe.updatedAt || recipe.createdAt,
  )

  return (
    <footer className="mt-6">
      <section className="grid grid-cols-3 gap-8 border-t border-slate-300 pt-4">
        <SignatureField label="Elaborado por" />
        <SignatureField label="Verificado por" />
        <SignatureField label="Aprovado por" />
      </section>

      <div className="mt-5 grid grid-cols-3 border-y border-slate-300 text-[9px]">
        <div className="border-r border-slate-300 p-2">
          <span className="font-bold uppercase text-slate-500">
            Código:
          </span>{' '}
          {recipe.code || '—'}
        </div>

        <div className="border-r border-slate-300 p-2 text-center">
          <span className="font-bold uppercase text-slate-500">
            Revisão:
          </span>{' '}
          01
        </div>

        <div className="p-2 text-right">
          <span className="font-bold uppercase text-slate-500">
            Data:
          </span>{' '}
          {emissionDate}
        </div>
      </div>

      <div className="mt-3 text-center">
        <p className="text-[10px] font-semibold text-slate-600">
          FTConfeção v1.0
        </p>

        <p className="mt-1 text-[8px] text-slate-500">
          Sistema de Gestão de Fichas Técnicas de Confeção
        </p>

        <p className="mt-1 text-[8px] text-slate-400">
          © 2026 Desenvolvido por <strong>Frederico Pinto</strong>
        </p>
      </div>
    </footer>
  )
}