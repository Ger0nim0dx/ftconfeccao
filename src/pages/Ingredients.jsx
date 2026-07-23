import { useEffect, useMemo, useState } from 'react'
import {
  ArchiveRestore,
  ChevronLeft,
  ChevronRight,
  Copy,
  Edit3,
  Eye,
  EyeOff,
  Filter,
  PackagePlus,
  Plus,
  RotateCcw,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react'
import PageHeader from '../components/PageHeader'
import { useApp } from '../context/AppContext'
import { euro } from '../utils/calculations'
import {
  fetchCloudIngredients,
  saveCloudIngredient,
  saveAllCloudIngredients,
  deleteCloudIngredient,
} from '../lib/ingredientCloud'

const categories = [
  'Todas',
  'Hortícolas',
  'Frutas',
  'Carnes',
  'Peixes',
  'Mariscos',
  'Laticínios',
  'Ovos',
  'Cereais',
  'Massas',
  'Leguminosas',
  'Padaria',
  'Pastelaria',
  'Temperos',
  'Ervas Aromáticas',
  'Gorduras',
  'Conservas',
  'Congelados',
  'Bebidas',
  'Outros',
]

const formCategories = categories.filter((category) => category !== 'Todas')

const units = [
  'kg',
  'g',
  'L',
  'mL',
  'un',
  'dúzia',
  'embalagem',
  'lata',
  'frasco',
  'molho',
  'saqueta',
]

const vatRates = [0, 6, 13, 23]

const pageSizes = [25, 50, 100]

const emptyIngredient = {
  name: '',
  category: 'Hortícolas',
  subcategory: '',
  unit: 'kg',
  correctionFactor: '1',
  unitPrice: '0',
  vat: '6',
  supplier: '',
  favorite: false,
  active: true,
  notes: '',
}

function parseNumber(value) {
  const normalized = String(value ?? '')
    .trim()
    .replace(/\s/g, '')
    .replace(',', '.')

  const number = Number(normalized)

  return Number.isFinite(number) ? number : 0
}

function normalizeText(value = '') {
  return value
    .toString()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
}

function formatDate(value) {
  if (!value) return '—'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return '—'

  return new Intl.DateTimeFormat('pt-PT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date)
}

function buildIngredientForm(ingredient) {
  return {
    name: ingredient.name ?? '',
    category: ingredient.category ?? 'Hortícolas',
    subcategory: ingredient.subcategory ?? '',
    unit: ingredient.unit ?? 'kg',
    correctionFactor: String(ingredient.correctionFactor ?? 1),
    unitPrice: String(ingredient.unitPrice ?? 0),
    vat: String(ingredient.vat ?? 6),
    supplier: ingredient.supplier ?? '',
    favorite: Boolean(ingredient.favorite),
    active: ingredient.active !== false,
    notes: ingredient.notes ?? '',
  }
}

export default function Ingredients() {
  const {
    ingredients,
    setIngredients,
    restoreDefaultIngredients,
  } = useApp()

  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('Todas')
  const [statusFilter, setStatusFilter] = useState('active')
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [sortBy, setSortBy] = useState('name')
  const [sortDirection, setSortDirection] = useState('asc')
  const [pageSize, setPageSize] = useState(50)
  const [currentPage, setCurrentPage] = useState(1)

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyIngredient)
  const [errors, setErrors] = useState({})
  useEffect(() => {
    let cancelled = false
  
    async function loadIngredients() {
      try {
        const cloudIngredients = await fetchCloudIngredients()
  
        if (cancelled) return
  
        if (cloudIngredients.length > 0) {
          setIngredients(cloudIngredients)
        } else if (ingredients.length > 0) {
          await saveAllCloudIngredients(ingredients)
        }
      } catch (err) {
        console.error('Erro ao sincronizar ingredientes:', err)
      }
    }
  
    loadIngredients()
  
    return () => {
      cancelled = true
    }
  }, [])

  const stats = useMemo(() => {
    const total = ingredients.length
    const active = ingredients.filter(
      (ingredient) => ingredient.active !== false,
    ).length
    const favorites = ingredients.filter(
      (ingredient) => ingredient.favorite,
    ).length
    const custom = ingredients.filter(
      (ingredient) => ingredient.system !== true,
    ).length

    return { total, active, favorites, custom }
  }, [ingredients])

  const filteredIngredients = useMemo(() => {
    const term = normalizeText(search)

    const filtered = ingredients.filter((ingredient) => {
      const matchesSearch =
        !term ||
        [
          ingredient.name,
          ingredient.category,
          ingredient.subcategory,
          ingredient.supplier,
          ingredient.notes,
        ].some((value) => normalizeText(value).includes(term))

      const matchesCategory =
        categoryFilter === 'Todas' ||
        ingredient.category === categoryFilter

      const isActive = ingredient.active !== false

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && isActive) ||
        (statusFilter === 'inactive' && !isActive)

      const matchesFavorite =
        !favoritesOnly || Boolean(ingredient.favorite)

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStatus &&
        matchesFavorite
      )
    })

    return [...filtered].sort((first, second) => {
      let firstValue = first[sortBy]
      let secondValue = second[sortBy]

      if (sortBy === 'unitPrice' || sortBy === 'correctionFactor') {
        firstValue = Number(firstValue || 0)
        secondValue = Number(secondValue || 0)
      } else {
        firstValue = normalizeText(firstValue)
        secondValue = normalizeText(secondValue)
      }

      if (firstValue < secondValue) {
        return sortDirection === 'asc' ? -1 : 1
      }

      if (firstValue > secondValue) {
        return sortDirection === 'asc' ? 1 : -1
      }

      return 0
    })
  }, [
    ingredients,
    search,
    categoryFilter,
    statusFilter,
    favoritesOnly,
    sortBy,
    sortDirection,
  ])

  const totalPages = Math.max(
    1,
    Math.ceil(filteredIngredients.length / pageSize),
  )

  const safeCurrentPage = Math.min(currentPage, totalPages)

  const visibleIngredients = useMemo(() => {
    const start = (safeCurrentPage - 1) * pageSize

    return filteredIngredients.slice(start, start + pageSize)
  }, [filteredIngredients, pageSize, safeCurrentPage])

  function resetPage() {
    setCurrentPage(1)
  }

  function openNewIngredient() {
    setEditingId(null)
    setForm(emptyIngredient)
    setErrors({})
    setIsModalOpen(true)
  }

  function openEditIngredient(ingredient) {
    setEditingId(ingredient.id)
    setForm(buildIngredientForm(ingredient))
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
    const normalizedName = normalizeText(form.name)

    if (!form.name.trim()) {
      newErrors.name = 'Indique o nome do ingrediente.'
    }

    const duplicate = ingredients.some(
      (ingredient) =>
        ingredient.id !== editingId &&
        normalizeText(ingredient.name) === normalizedName,
    )

    if (duplicate) {
      newErrors.name = 'Já existe um ingrediente com este nome.'
    }

    if (!form.category) {
      newErrors.category = 'Selecione uma categoria.'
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

  async function saveIngredient(event) {
    event.preventDefault()
  
    if (!validateForm()) return
  
    const now = new Date().toISOString()
  
    const ingredientData = {
      name: form.name.trim(),
      category: form.category,
      subcategory: form.subcategory.trim(),
      unit: form.unit,
      correctionFactor: parseNumber(form.correctionFactor),
      unitPrice: parseNumber(form.unitPrice),
      vat: parseNumber(form.vat),
      supplier: form.supplier.trim(),
      favorite: Boolean(form.favorite),
      active: Boolean(form.active),
      notes: form.notes.trim(),
      updatedAt: now,
    }
  
    let ingredientToSave
  
    if (editingId) {
      const existingIngredient = ingredients.find(
        (ingredient) => ingredient.id === editingId,
      )
  
      ingredientToSave = {
        ...existingIngredient,
        ...ingredientData,
      }
    } else {
      ingredientToSave = {
        id: crypto.randomUUID(),
        ...ingredientData,
        system: false,
        createdAt: now,
      }
    }
  
    try {
      await saveCloudIngredient(ingredientToSave)
  
      setIngredients((current) =>
        editingId
          ? current.map((ingredient) =>
              ingredient.id === editingId
                ? ingredientToSave
                : ingredient,
            )
          : [...current, ingredientToSave],
      )
  
      closeModal()
    } catch (error) {
      console.error('Erro ao guardar ingrediente:', error)
  
      window.alert(
        'Não foi possível guardar o ingrediente. Verifique a ligação e tente novamente.',
      )
    }
  }


  function duplicateIngredient(ingredient) {
    const baseName = `${ingredient.name} (cópia)`
    let name = baseName
    let counter = 2

    while (
      ingredients.some(
        (item) => normalizeText(item.name) === normalizeText(name),
      )
    ) {
      name = `${baseName} ${counter}`
      counter += 1
    }

    const now = new Date().toISOString()

    setIngredients((current) => [
      ...current,
      {
        ...ingredient,
        id: crypto.randomUUID(),
        name,
        system: false,
        favorite: false,
        active: true,
        createdAt: now,
        updatedAt: now,
      },
    ])
  }

  function toggleFavorite(ingredient) {
    setIngredients((current) =>
      current.map((item) =>
        item.id === ingredient.id
          ? {
              ...item,
              favorite: !item.favorite,
              updatedAt: new Date().toISOString(),
            }
          : item,
      ),
    )
  }

  function toggleActive(ingredient) {
    setIngredients((current) =>
      current.map((item) =>
        item.id === ingredient.id
          ? {
              ...item,
              active: item.active === false,
              updatedAt: new Date().toISOString(),
            }
          : item,
      ),
    )
  }

  function removeIngredient(ingredient) {
    if (ingredient.system === true) {
      const confirmed = window.confirm(
        `“${ingredient.name}” pertence à base do sistema e não pode ser eliminado. Pretende desativá-lo?`,
      )

      if (!confirmed) return

      setIngredients((current) =>
        current.map((item) =>
          item.id === ingredient.id
            ? {
                ...item,
                active: false,
                updatedAt: new Date().toISOString(),
              }
            : item,
        ),
      )

      return
    }

    const confirmed = window.confirm(
      `Tem a certeza de que pretende eliminar “${ingredient.name}”?`,
    )

    if (!confirmed) return

    setIngredients((current) =>
      current.filter((item) => item.id !== ingredient.id),
    )
  }

  function handleRestoreDefaults() {
    const confirmed = window.confirm(
      'Pretende repor todos os ingredientes da base inicial? Os ingredientes personalizados serão mantidos.',
    )

    if (!confirmed) return

    restoreDefaultIngredients({
      preserveCustomIngredients: true,
    })

    resetPage()
  }

  function changeSort(field) {
    if (sortBy === field) {
      setSortDirection((current) =>
        current === 'asc' ? 'desc' : 'asc',
      )
    } else {
      setSortBy(field)
      setSortDirection('asc')
    }

    resetPage()
  }

  function clearFilters() {
    setSearch('')
    setCategoryFilter('Todas')
    setStatusFilter('active')
    setFavoritesOnly(false)
    setSortBy('name')
    setSortDirection('asc')
    resetPage()
  }

  const firstVisible =
    filteredIngredients.length === 0
      ? 0
      : (safeCurrentPage - 1) * pageSize + 1

  const lastVisible = Math.min(
    safeCurrentPage * pageSize,
    filteredIngredients.length,
  )

  return (
    <>
      <PageHeader
        title="Ingredientes"
        description="Base profissional de ingredientes, preços, unidades e fatores de correção."
        action={
          <button className="btn-primary" onClick={openNewIngredient}>
            <Plus size={18} />
            Novo ingrediente
          </button>
        }
      />

      <section className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total"
            value={stats.total}
            description="ingredientes registados"
          />
          <StatCard
            label="Ativos"
            value={stats.active}
            description="disponíveis para utilização"
          />
          <StatCard
            label="Favoritos"
            value={stats.favorites}
            description="acesso rápido"
          />
          <StatCard
            label="Personalizados"
            value={stats.custom}
            description="criados pelo utilizador"
          />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="grid gap-3 xl:grid-cols-[minmax(260px,1fr)_220px_170px_auto_auto]">
            <div className="relative">
              <Search
                size={19}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value)
                  resetPage()
                }}
                placeholder="Pesquisar por nome, categoria, subcategoria ou fornecedor..."
                className="field w-full pl-10"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(event) => {
                setCategoryFilter(event.target.value)
                resetPage()
              }}
              className="field w-full"
              aria-label="Filtrar por categoria"
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category === 'Todas'
                    ? 'Todas as categorias'
                    : category}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value)
                resetPage()
              }}
              className="field w-full"
              aria-label="Filtrar por estado"
            >
              <option value="active">Apenas ativos</option>
              <option value="inactive">Apenas inativos</option>
              <option value="all">Todos os estados</option>
            </select>

            <button
              type="button"
              onClick={() => {
                setFavoritesOnly((current) => !current)
                resetPage()
              }}
              className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 font-semibold transition ${
                favoritesOnly
                  ? 'border-amber-300 bg-amber-50 text-amber-700'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Star
                size={18}
                fill={favoritesOnly ? 'currentColor' : 'none'}
              />
              Favoritos
            </button>

            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <Filter size={18} />
              Limpar
            </button>
          </div>

          <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-500">
              {filteredIngredients.length}{' '}
              {filteredIngredients.length === 1
                ? 'ingrediente encontrado'
                : 'ingredientes encontrados'}
            </p>

            <button
              type="button"
              onClick={handleRestoreDefaults}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <RotateCcw size={17} />
              Repor base inicial
            </button>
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
              Altere os filtros ou crie um novo ingrediente.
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
          <>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <SortableHeader
                      label="Ingrediente"
                      field="name"
                      sortBy={sortBy}
                      sortDirection={sortDirection}
                      onSort={changeSort}
                    />
                    <SortableHeader
                      label="Categoria"
                      field="category"
                      sortBy={sortBy}
                      sortDirection={sortDirection}
                      onSort={changeSort}
                    />
                    <th>Unidade</th>
                    <SortableHeader
                      label="Preço"
                      field="unitPrice"
                      sortBy={sortBy}
                      sortDirection={sortDirection}
                      onSort={changeSort}
                    />
                    <SortableHeader
                      label="FC"
                      field="correctionFactor"
                      sortBy={sortBy}
                      sortDirection={sortDirection}
                      onSort={changeSort}
                    />
                    <th>Fornecedor</th>
                    <th>Estado</th>
                    <th className="text-right">Ações</th>
                  </tr>
                </thead>

                <tbody>
                  {visibleIngredients.map((ingredient) => (
                    <tr
                      key={ingredient.id}
                      className={
                        ingredient.active === false
                          ? 'opacity-60'
                          : undefined
                      }
                    >
                      <td>
                        <div className="flex items-start gap-3">
                          <button
                            type="button"
                            onClick={() => toggleFavorite(ingredient)}
                            className={`mt-0.5 rounded-lg p-1 transition ${
                              ingredient.favorite
                                ? 'text-amber-500 hover:bg-amber-50'
                                : 'text-slate-300 hover:bg-slate-100 hover:text-amber-500'
                            }`}
                            title={
                              ingredient.favorite
                                ? 'Remover dos favoritos'
                                : 'Adicionar aos favoritos'
                            }
                          >
                            <Star
                              size={18}
                              fill={
                                ingredient.favorite
                                  ? 'currentColor'
                                  : 'none'
                              }
                            />
                          </button>

                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-semibold text-slate-800">
                                {ingredient.name}
                              </span>

                              {ingredient.system === true && (
                                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                                  Base
                                </span>
                              )}
                            </div>

                            {(ingredient.subcategory ||
                              ingredient.notes) && (
                              <div className="mt-1 max-w-xs truncate text-xs text-slate-500">
                                {ingredient.subcategory ||
                                  ingredient.notes}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      <td>{ingredient.category || '—'}</td>

                      <td>
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                          {ingredient.unit || '—'}
                        </span>
                      </td>

                      <td>
                        <div className="font-medium text-slate-800">
                          {euro(Number(ingredient.unitPrice || 0))}
                        </div>
                        <div className="mt-1 text-xs text-slate-400">
                          IVA {Number(ingredient.vat ?? 6)}%
                        </div>
                      </td>

                      <td>
                        {Number(
                          ingredient.correctionFactor || 1,
                        ).toFixed(2)}
                      </td>

                      <td>{ingredient.supplier || '—'}</td>

                      <td>
                        <button
                          type="button"
                          onClick={() => toggleActive(ingredient)}
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                            ingredient.active === false
                              ? 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                              : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          }`}
                        >
                          {ingredient.active === false ? (
                            <EyeOff size={14} />
                          ) : (
                            <Eye size={14} />
                          )}
                          {ingredient.active === false
                            ? 'Inativo'
                            : 'Ativo'}
                        </button>
                      </td>

                      <td>
                        <div className="flex justify-end gap-1">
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
                              duplicateIngredient(ingredient)
                            }
                            className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                            title="Duplicar ingrediente"
                          >
                            <Copy size={18} />
                          </button>

                          <button
                            type="button"
                            onClick={() => removeIngredient(ingredient)}
                            className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"
                            title={
                              ingredient.system === true
                                ? 'Desativar ingrediente'
                                : 'Eliminar ingrediente'
                            }
                          >
                            {ingredient.system === true ? (
                              <ArchiveRestore size={18} />
                            ) : (
                              <Trash2 size={18} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
              <div className="text-sm text-slate-500">
                A mostrar {firstVisible}–{lastVisible} de{' '}
                {filteredIngredients.length}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-2 text-sm text-slate-600">
                  Por página
                  <select
                    value={pageSize}
                    onChange={(event) => {
                      setPageSize(Number(event.target.value))
                      resetPage()
                    }}
                    className="rounded-lg border border-slate-300 bg-white px-2 py-1.5"
                  >
                    {pageSizes.map((size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>
                </label>

                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((page) => Math.max(1, page - 1))
                  }
                  disabled={safeCurrentPage <= 1}
                  className="rounded-lg border border-slate-300 p-2 text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  title="Página anterior"
                >
                  <ChevronLeft size={18} />
                </button>

                <span className="min-w-24 text-center text-sm font-semibold text-slate-700">
                  {safeCurrentPage} de {totalPages}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((page) =>
                      Math.min(totalPages, page + 1),
                    )
                  }
                  disabled={safeCurrentPage >= totalPages}
                  className="rounded-lg border border-slate-300 p-2 text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  title="Página seguinte"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-5">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {editingId
                    ? 'Editar ingrediente'
                    : 'Novo ingrediente'}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Preencha os dados de identificação e custo.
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
                <Field
                  label="Nome do ingrediente"
                  error={errors.name}
                  className="md:col-span-2"
                >
                  <input
                    type="text"
                    value={form.name}
                    onChange={(event) =>
                      updateForm('name', event.target.value)
                    }
                    className="field w-full"
                    placeholder="Ex.: Batata para cozer"
                    autoFocus
                  />
                </Field>

                <Field label="Categoria" error={errors.category}>
                  <select
                    value={form.category}
                    onChange={(event) =>
                      updateForm('category', event.target.value)
                    }
                    className="field w-full"
                  >
                    {formCategories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Subcategoria">
                  <input
                    type="text"
                    value={form.subcategory}
                    onChange={(event) =>
                      updateForm('subcategory', event.target.value)
                    }
                    className="field w-full"
                    placeholder="Ex.: Tubérculos"
                  />
                </Field>

                <Field label="Unidade" error={errors.unit}>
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
                </Field>

                <Field
                  label="Fator de correção"
                  error={errors.correctionFactor}
                >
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
                </Field>

                <Field
                  label="Preço unitário (€)"
                  error={errors.unitPrice}
                >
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
                </Field>

                <Field label="IVA">
                  <select
                    value={form.vat}
                    onChange={(event) =>
                      updateForm('vat', event.target.value)
                    }
                    className="field w-full"
                  >
                    {vatRates.map((rate) => (
                      <option key={rate} value={rate}>
                        {rate}%
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Fornecedor" className="md:col-span-2">
                  <input
                    type="text"
                    value={form.supplier}
                    onChange={(event) =>
                      updateForm('supplier', event.target.value)
                    }
                    className="field w-full"
                    placeholder="Campo opcional"
                  />
                </Field>

                <Field label="Observações" className="md:col-span-2">
                  <textarea
                    rows="3"
                    value={form.notes}
                    onChange={(event) =>
                      updateForm('notes', event.target.value)
                    }
                    className="field w-full resize-y"
                    placeholder="Informações adicionais..."
                  />
                </Field>

                <div className="md:col-span-2 grid gap-3 sm:grid-cols-2">
                  <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-4">
                    <input
                      type="checkbox"
                      checked={form.favorite}
                      onChange={(event) =>
                        updateForm('favorite', event.target.checked)
                      }
                      className="h-4 w-4 rounded border-slate-300"
                    />

                    <div>
                      <div className="font-semibold text-slate-800">
                        Favorito
                      </div>
                      <div className="text-xs text-slate-500">
                        Destacar para acesso rápido
                      </div>
                    </div>
                  </label>

                  <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-4">
                    <input
                      type="checkbox"
                      checked={form.active}
                      onChange={(event) =>
                        updateForm('active', event.target.checked)
                      }
                      className="h-4 w-4 rounded border-slate-300"
                    />

                    <div>
                      <div className="font-semibold text-slate-800">
                        Ingrediente ativo
                      </div>
                      <div className="text-xs text-slate-500">
                        Disponível nas fichas técnicas
                      </div>
                    </div>
                  </label>
                </div>

                {editingId && (
                  <div className="md:col-span-2 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                    Última atualização:{' '}
                    <strong className="text-slate-700">
                      {formatDate(
                        ingredients.find(
                          (ingredient) =>
                            ingredient.id === editingId,
                        )?.updatedAt,
                      )}
                    </strong>
                  </div>
                )}
              </div>

              <div className="sticky bottom-0 flex flex-col-reverse gap-3 border-t border-slate-200 bg-white px-6 py-5 sm:flex-row sm:justify-end">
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

function StatCard({ label, value, description }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="text-sm font-semibold text-slate-500">
        {label}
      </div>
      <div className="mt-2 text-3xl font-bold text-slate-900">
        {value}
      </div>
      <div className="mt-1 text-xs text-slate-400">
        {description}
      </div>
    </div>
  )
}

function SortableHeader({
  label,
  field,
  sortBy,
  sortDirection,
  onSort,
}) {
  const active = sortBy === field

  return (
    <th>
      <button
        type="button"
        onClick={() => onSort(field)}
        className="inline-flex items-center gap-1 font-semibold"
      >
        {label}
        <span
          className={
            active ? 'text-slate-700' : 'text-slate-300'
          }
        >
          {active && sortDirection === 'desc' ? '↓' : '↑'}
        </span>
      </button>
    </th>
  )
}

function Field({ label, error, className = '', children }) {
  return (
    <div className={className}>
      <label className="mb-1.5 block text-sm font-semibold text-slate-700">
        {label}
      </label>

      {children}

      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
    </div>
  )
}
