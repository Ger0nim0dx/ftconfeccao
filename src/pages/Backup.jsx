import { useRef, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Download,
  FileJson,
  Upload,
} from 'lucide-react'
import { useApp } from '../context/AppContext'

export default function Backup() {
  const {
    ingredients,
    recipes,
    valences,
    production,
    exportData,
    importData,
  } = useApp()

  const fileInputRef = useRef(null)

  const [message, setMessage] = useState(null)
  const [isImporting, setIsImporting] = useState(false)

  function handleExport() {
    try {
      const totals = exportData()

      setMessage({
        type: 'success',
        text: `Cópia de segurança criada com sucesso: ${totals.recipes} fichas técnicas e ${totals.ingredients} ingredientes.`,
      })
    } catch (error) {
      console.error(error)

      setMessage({
        type: 'error',
        text: 'Não foi possível exportar os dados.',
      })
    }
  }

  function handleImportButton() {
    setMessage(null)
    fileInputRef.current?.click()
  }

  async function handleImport(event) {
    const file = event.target.files?.[0]

    event.target.value = ''

    if (!file) {
      return
    }

    const confirmed = window.confirm(
      'A importação irá substituir todos os dados atualmente guardados nesta aplicação.\n\nRecomenda-se exportar primeiro uma cópia de segurança.\n\nPretende continuar?',
    )

    if (!confirmed) {
      return
    }

    setIsImporting(true)
    setMessage(null)

    try {
      const totals = await importData(file)

      setMessage({
        type: 'success',
        text: `Dados importados com sucesso: ${totals.recipes} fichas técnicas, ${totals.ingredients} ingredientes, ${totals.valences} valências e ${totals.production} registos de produção.`,
      })
    } catch (error) {
      console.error(error)

      setMessage({
        type: 'error',
        text:
          error instanceof Error
            ? error.message
            : 'Não foi possível importar o ficheiro.',
      })
    } finally {
      setIsImporting(false)
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
          Administração
        </p>

        <h2 className="mt-1 text-2xl font-bold text-emerald-950">
          Cópias de segurança
        </h2>

        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
          Exporte todos os dados da aplicação para um ficheiro ou importe uma
          cópia de segurança criada anteriormente.
        </p>
      </div>

      {message && (
        <div
          className={`flex items-start gap-3 rounded-2xl border p-4 ${
            message.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-red-200 bg-red-50 text-red-900'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle2 className="mt-0.5 shrink-0" size={20} />
          ) : (
            <AlertTriangle className="mt-0.5 shrink-0" size={20} />
          )}

          <p className="text-sm font-medium">{message.text}</p>
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <DataCard
          label="Fichas técnicas"
          value={recipes.length}
        />

        <DataCard
          label="Ingredientes"
          value={ingredients.length}
        />

        <DataCard
          label="Valências"
          value={valences.length}
        />

        <DataCard
          label="Produções"
          value={production.length}
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <article className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
            <Download size={24} />
          </div>

          <h3 className="mt-5 text-lg font-bold text-emerald-950">
            Exportar dados
          </h3>

          <p className="mt-2 text-sm leading-6 text-slate-600">
            Cria um ficheiro no formato JSON com todas as fichas técnicas,
            ingredientes, valências e registos de produção.
          </p>

          <div className="mt-5 rounded-2xl bg-slate-50 p-4">
            <div className="flex items-center gap-3">
              <FileJson className="text-slate-500" size={22} />

              <div>
                <p className="text-sm font-semibold text-slate-800">
                  FTConfeção_Backup_DATA.json
                </p>

                <p className="text-xs text-slate-500">
                  Pode guardar ou enviar este ficheiro para outra instituição.
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleExport}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-900"
          >
            <Download size={18} />
            Exportar dados
          </button>
        </article>

        <article className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
            <Upload size={24} />
          </div>

          <h3 className="mt-5 text-lg font-bold text-emerald-950">
            Importar dados
          </h3>

          <p className="mt-2 text-sm leading-6 text-slate-600">
            Restaura os dados através de um ficheiro de cópia de segurança
            criado pelo FTConfeção.
          </p>

          <div className="mt-5 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-900">
            <AlertTriangle className="mt-0.5 shrink-0" size={20} />

            <p className="text-sm leading-5">
              A importação substitui todos os dados que estejam atualmente
              guardados neste dispositivo.
            </p>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImport}
            className="hidden"
          />

          <button
            type="button"
            onClick={handleImportButton}
            disabled={isImporting}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-800 bg-white px-4 py-3 text-sm font-bold text-emerald-900 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Upload size={18} />
            {isImporting ? 'A importar…' : 'Selecionar backup'}
          </button>
        </article>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-slate-600 shadow-sm">
            <Database size={22} />
          </div>

          <div>
            <h3 className="font-bold text-slate-900">
              Funcionamento sem Internet
            </h3>

            <p className="mt-1 text-sm leading-6 text-slate-600">
              Os dados permanecem guardados localmente no dispositivo. Para
              transferir as fichas para outro computador, exporte o backup neste
              dispositivo e importe-o na aplicação instalada no outro
              computador.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}

function DataCard({ label, value }) {
  return (
    <article className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
      <p className="text-sm text-slate-500">{label}</p>

      <p className="mt-1 text-2xl font-bold text-emerald-950">
        {value}
      </p>
    </article>
  )
}