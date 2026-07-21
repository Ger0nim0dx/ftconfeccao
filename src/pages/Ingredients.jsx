import { useMemo, useState } from 'react'
import {
  Edit3,
  PackagePlus,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import PageHeader from '../components/PageHeader'
import { useApp } from '../context/AppContext'
import { euro } from '../utils/calculations'

const categories = [
  'Hortícolas',
  'Fruta',
  'Carne',
  'Peixe',
  'Ovos',
  'Laticínios',
  'Cereais',
  'Massas',
  'Leguminosas',
  'Temperos',
  'Gorduras',
  'Bebidas',
  'Outros',
]

const units = ['kg', 'g', 'L', 'mL', 'un', 'embalagem']

const emptyIngredient = {
  name: '',
  category: 'Hortícolas',
  unit: 'kg',
  correctionFactor: '1',
  unitPrice: '0',
  supplier: '',
  notes: '',
}

function parseNumber(value) {
  const normalized = String(value).replace(',', '.')
  const number = Number(normalized)

  return Number.isFinite(number) ? number : 0
}

export default function Ingredients() {
  const { ingredients, setIngredients } = useApp()

  const [search, setSearch] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyIngredient)
  const [errors, setErrors] = useState({})

  const filteredIngredients = useMemo(() => {
    const term = search.trim().toLowerCase()

    if (!term) return ingredients

    return ingredients.filter((ingredient) => {
      return (
        ingredient.name?.toLowerCase().includes(term) ||
        ingredient.category?.toLowerCase().includes(term) ||
        ingredient.supplier?.toLowerCase().includes(term)
      )
    })
  }, [ingredients, search])

  function openNewIngredient() {
    setEditingId(null)
    setForm(emptyIngredient)
    setErrors({})
    setIsModalOpen(true)
  }

  function openEditIngredient(ingredient) {
    setEditingId(ingredient.id)

    setForm({
      name: ingredient.name ?? '',
      category: ingredient.category ?? 'Hortícolas',
      unit: ingredient.unit ?? 'kg',
      correctionFactor: String(ingredient.correctionFactor ?? 1),
      unitPrice: String(ingredient.unitPrice ?? 0),
      supplier: ingredient.supplier ?? '',
      notes: ingredient.notes ?? '',
    })

    setErrors({})
    setIsModalOpen(true)
  }

  function closeModal() {
    setIsModalOpen(false)
    setEditingId(null)
    setForm(emptyIngredient)
    setErrors({})
  }

  function updateForm(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }))

    if (errors[field]) {
      setErrors((current) => ({
        ...current,
        [field]: '',
      }))
    }
  }

  function validateForm() {
    const newErrors = {}

    if (!form.name.trim()) {
      newErrors.name = 'Indique o nome do ingrediente.'
    }

    if (!form.unit) {
      newErrors.unit = 'Selecione uma unidade.'
    }

    const correctionFactor = parseNumber(form.correctionFactor)
    const unitPrice = parseNumber(form.unitPrice)

    if (correctionFactor <= 0) {
      newErrors.correctionFactor =
        'O fator de correção deve ser superior a zero.'
    }

    if (unitPrice < 0) {
      newErrors.unitPrice = 'O preço não pode ser negativo.'
    }

    setErrors(newErrors)

    return Object.keys(newErrors).length === 0
  }

  function saveIngredient(event) {
    event.preventDefault()

    if (!validateForm()) return

    const ingredientData = {
      name: form.name.trim(),
      category: form.category,
      unit: form.unit,
      correctionFactor: parseNumber(form.correctionFactor),
      unitPrice: parseNumber(form.unitPrice),
      supplier: form.supplier.trim(),
      notes: form.notes.trim(),
    }

    if (editingId) {
      setIngredients((current) =>
        current.map((ingredient) =>
          ingredient.id === editingId
            ? {
                ...ingredient,
                ...ingredientData,
              }
            : ingredient,
        ),
      )
    } else {
      setIngredients((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          ...ingredientData,
        },
      ])
    }

    closeModal()
  }

  function removeIngredient(ingredient) {
    const confirmed = window.confirm(
      `Tem a certeza de que pretende eliminar “${ingredient.name}”?`,
    )

    if (!confirmed) return

    setIngredients((current) =>
      current.filter((item) => item.id !== ingredient.id),
    )
  }

  return (
    <>
      <PageHeader
        title="Ingredientes"
        description="Base de ingredientes, preços, unidades e fatores de correção."
        action={
          <button className="btn-primary" onClick={openNewIngredient}>
            <Plus size={18} />
            Novo ingrediente
          </button>
        }
      />

      <section className="space-y-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="relative">
            <Search
              size={19}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Pesquisar por nome, categoria ou fornecedor..."
              className="field w-full pl-10"
            />
          </div>
        </div>

        {filteredIngredients.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <PackagePlus
              size={42}
              className="mx-auto mb-4 text-slate-400"
            />

            <h2 className="text-lg font-semibold text-slate-800">
              Nenhum ingrediente encontrado
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Crie o primeiro ingrediente ou altere o termo de pesquisa.
            </p>

            <button
              className="btn-primary mt-5"
              onClick={openNewIngredient}
            >
              <Plus size={18} />
              Novo ingrediente
            </button>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Ingrediente</th>
                  <th>Categoria</th>
                  <th>Unidade</th>
                  <th>Preço unitário</th>
                  <th>Fator de correção</th>
                  <th>Fornecedor</th>
                  <th className="text-right">Ações</th>
                </tr>
              </thead>

              <tbody>
                {filteredIngredients.map((ingredient) => (
                  <tr key={ingredient.id}>
                    <td>
                      <div className="font-semibold text-slate-800">
                        {ingredient.name}
                      </div>

                      {ingredient.notes && (
                        <div className="mt-1 max-w-xs truncate text-xs text-slate-500">
                          {ingredient.notes}
                        </div>
                      )}
                    </td>

                    <td>{ingredient.category || '—'}</td>

                    <td>
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                        {ingredient.unit}
                      </span>
                    </td>

                    <td className="font-medium text-slate-800">
                      {euro(Number(ingredient.unitPrice || 0))}
                    </td>

                    <td>
                      {Number(
                        ingredient.correctionFactor || 1,
                      ).toFixed(2)}
                    </td>

                    <td>{ingredient.supplier || '—'}</td>

                    <td>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            openEditIngredient(ingredient)
                          }
                          className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                          title="Editar ingrediente"
                        >
                          <Edit3 size={18} />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            removeIngredient(ingredient)
                          }
                          className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"
                          title="Eliminar ingrediente"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {editingId
                    ? 'Editar ingrediente'
                    : 'Novo ingrediente'}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Preencha os dados essenciais do ingrediente.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                title="Fechar"
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={saveIngredient}>
              <div className="grid gap-5 p-6 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Nome do ingrediente
                  </label>

                  <input
                    type="text"
                    value={form.name}
                    onChange={(event) =>
                      updateForm('name', event.target.value)
                    }
                    className="field w-full"
                    placeholder="Ex.: Batata"
                    autoFocus
                  />

                  {errors.name && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Categoria
                  </label>

                  <select
                    value={form.category}
                    onChange={(event) =>
                      updateForm('category', event.target.value)
                    }
                    className="field w-full"
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Unidade
                  </label>

                  <select
                    value={form.unit}
                    onChange={(event) =>
                      updateForm('unit', event.target.value)
                    }
                    className="field w-full"
                  >
                    {units.map((unit) => (
                      <option key={unit} value={unit}>
                        {unit}
                      </option>
                    ))}
                  </select>

                  {errors.unit && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.unit}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Fator de correção
                  </label>

                  <input
                    type="text"
                    inputMode="decimal"
                    value={form.correctionFactor}
                    onChange={(event) =>
                      updateForm(
                        'correctionFactor',
                        event.target.value,
                      )
                    }
                    className="field w-full"
                    placeholder="Ex.: 1,18"
                  />

                  {errors.correctionFactor && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.correctionFactor}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Preço unitário (€)
                  </label>

                  <input
                    type="text"
                    inputMode="decimal"
                    value={form.unitPrice}
                    onChange={(event) =>
                      updateForm('unitPrice', event.target.value)
                    }
                    className="field w-full"
                    placeholder="Ex.: 1,25"
                  />

                  {errors.unitPrice && (
                    <p className="mt-1 text-sm text-red-600">
                      {errors.unitPrice}
                    </p>
                  )}
                </div>

                <div className="md:col-span-2">
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Fornecedor
                  </label>

                  <input
                    type="text"
                    value={form.supplier}
                    onChange={(event) =>
                      updateForm('supplier', event.target.value)
                    }
                    className="field w-full"
                    placeholder="Campo opcional"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Observações
                  </label>

                  <textarea
                    rows="3"
                    value={form.notes}
                    onChange={(event) =>
                      updateForm('notes', event.target.value)
                    }
                    className="field w-full resize-y"
                    placeholder="Informações adicionais..."
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-200 px-6 py-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-xl border border-slate-300 px-4 py-2.5 font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Cancelar
                </button>

                <button type="submit" className="btn-primary">
                  {editingId
                    ? 'Guardar alterações'
                    : 'Guardar ingrediente'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}