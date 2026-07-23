import { useMemo, useState } from 'react'
import {
  ArrowLeft,
  CheckCircle2,
  Plus,
  Printer,
  Save,
  Search,
  Trash2,
  TriangleAlert,
} from 'lucide-react'
import {
  Link,
  useNavigate,
  useParams,
} from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import RecipeSummary from '../components/RecipeSummary'
import { useApp } from '../context/AppContext'
import {
  euro,
  ingredientTotals,
  recipeTotals,
} from '../utils/calculations'

const valences = [
  'Creche',
  'Jardim de Infância',
  'CATL',
  'Centro de Dia',
  'Lar / ERPI',
  'SAD',
  'Várias valências',
  'Outra',
]

const categories = [
  'Sopa',
  'Prato principal',
  'Acompanhamento',
  'Sobremesa',
  'Pequeno-almoço',
  'Lanche',
  'Ceia',
  'Outro',
]

const textures = [
  'Normal',
  'Mole',
  'Picada',
  'Triturada / Puré',
]

const diets = [
  'Basal',
  'Hipossódica',
  'Diabética',
  'Hiperproteica',
  'Vegetariana',
  'Sem glúten',
  'Sem lactose',
]

const units = [
  'kg',
  'g',
  'mg',
  'L',
  'ml',
  'un',
  'embalagem',
  'lata',
  'frasco',
  'pacote',
  'dente',
  'folha',
  'ramo',
  'pitada',
  'colher de chá',
  'colher de sopa',
  'chávena',
]

function toNumber(value) {
  if (value === '') return ''

  const number = Number(value)

  return Number.isFinite(number) ? number : 0
}

function normalizeText(value) {
  return String(value || '')
    .trim()
    .toLocaleLowerCase('pt-PT')
}

export default function RecipeEditor() {
  const { id } = useParams()
  const navigate = useNavigate()

  const {
    recipes,
    setRecipes,
    ingredients: ingredientBase,
  } = useApp()

  const [ingredientSearch, setIngredientSearch] =
    useState('')

  const recipe = recipes.find(
    (item) => item.id === id,
  )

  const filteredIngredientBase = useMemo(() => {
    const term = normalizeText(ingredientSearch)

    if (!term) return ingredientBase

    return ingredientBase.filter((ingredient) =>
      [
        ingredient.name,
        ingredient.category,
        ingredient.supplier,
      ]
        .filter(Boolean)
        .some((value) =>
          normalizeText(value).includes(term),
        ),
    )
  }, [ingredientBase, ingredientSearch])

  if (!recipe) {
    return (
      <section className="card p-8">
        <p className="font-semibold text-slate-800">
          Ficha técnica não encontrada.
        </p>

        <Link
          className="btn-primary mt-4"
          to="/fichas-tecnicas"
        >
          Voltar à lista
        </Link>
      </section>
    )
  }

  const recipeIngredients = recipe.ingredients || []

  function updateRecipe(key, value) {
    setRecipes((currentRecipes) =>
      currentRecipes.map((currentRecipe) =>
        currentRecipe.id === id
          ? {
              ...currentRecipe,
              [key]: value,
              updatedAt: new Date().toISOString(),
            }
          : currentRecipe,
      ),
    )
  }

  function updateIngredient(lineId, key, value) {
    const updatedIngredients = recipeIngredients.map(
      (ingredient) =>
        ingredient.id === lineId
          ? {
              ...ingredient,
              [key]: value,
            }
          : ingredient,
    )

    updateRecipe('ingredients', updatedIngredients)
  }

  function addEmptyIngredient() {
    updateRecipe('ingredients', [
      ...recipeIngredients,
      {
        id: crypto.randomUUID(),
        ingredientId: '',
        name: '',
        unit: 'kg',
        quantity: 0,
        isQuantityAsNeeded: false,
        correctionFactor: 1,
        unitPrice: 0,
      },
    ])
  }

  function addIngredientFromBase(baseIngredient) {
    const alreadyExists = recipeIngredients.some(
      (ingredient) =>
        ingredient.ingredientId === baseIngredient.id,
    )

    if (alreadyExists) {
      window.alert(
        `${baseIngredient.name} já está incluído nesta ficha técnica.`,
      )

      return
    }

    updateRecipe('ingredients', [
      ...recipeIngredients,
      {
        id: crypto.randomUUID(),
        ingredientId: baseIngredient.id,
        name: baseIngredient.name,
        unit: baseIngredient.unit || 'kg',
        quantity: 0,
        isQuantityAsNeeded: false,
        correctionFactor:
          Number(baseIngredient.correctionFactor) || 1,
        unitPrice:
          Number(baseIngredient.unitPrice) || 0,
      },
    ])

    setIngredientSearch('')
  }

  function selectFromBase(lineId, ingredientName) {
    const baseIngredient = ingredientBase.find(
      (ingredient) =>
        normalizeText(ingredient.name) ===
        normalizeText(ingredientName),
    )

    if (!baseIngredient) {
      updateIngredient(lineId, 'name', ingredientName)
      return
    }

    const alreadyExists = recipeIngredients.some(
      (ingredient) =>
        ingredient.id !== lineId &&
        ingredient.ingredientId ===
          baseIngredient.id,
    )

    if (alreadyExists) {
      window.alert(
        `${baseIngredient.name} já está incluído nesta ficha técnica.`,
      )

      return
    }

    const updatedIngredients = recipeIngredients.map(
      (ingredient) =>
        ingredient.id === lineId
          ? {
              ...ingredient,
              ingredientId: baseIngredient.id,
              name: baseIngredient.name,
              unit: baseIngredient.unit || 'kg',
              correctionFactor:
                Number(
                  baseIngredient.correctionFactor,
                ) || 1,
              unitPrice:
                Number(baseIngredient.unitPrice) || 0,
            }
          : ingredient,
    )

    updateRecipe('ingredients', updatedIngredients)
  }

  function toggleQuantityAsNeeded(lineId) {
    const updatedIngredients = recipeIngredients.map(
      (ingredient) =>
        ingredient.id === lineId
          ? {
              ...ingredient,
              isQuantityAsNeeded:
                !ingredient.isQuantityAsNeeded,
            }
          : ingredient,
    )

    updateRecipe('ingredients', updatedIngredients)
  }

  function removeIngredient(lineId) {
    const ingredient = recipeIngredients.find(
      (item) => item.id === lineId,
    )

    const confirmed = window.confirm(
      `Eliminar o ingrediente “${
        ingredient?.name || 'sem designação'
      }”?`,
    )

    if (!confirmed) return

    updateRecipe(
      'ingredients',
      recipeIngredients.filter(
        (ingredientItem) =>
          ingredientItem.id !== lineId,
      ),
    )
  }

  function toggleDiet(diet) {
    const currentDiets = recipe.diets || []

    const updatedDiets = currentDiets.includes(diet)
      ? currentDiets.filter(
          (currentDiet) => currentDiet !== diet,
        )
      : [...currentDiets, diet]

    updateRecipe('diets', updatedDiets)
  }

  function finishEditing() {
    navigate('/fichas-tecnicas')
  }

  const totals = recipeTotals(recipe)

  const completedIngredients =
    recipeIngredients.filter(
      (ingredient) =>
        ingredient.name &&
        (ingredient.isQuantityAsNeeded ||
          Number(
            ingredient.quantity ??
              ingredient.capitation,
          ) > 0),
    ).length

  return (
    <>
      <PageHeader
        title="Editar ficha técnica"
        description="As alterações são guardadas automaticamente neste navegador."
        action={
          <div className="flex flex-wrap gap-2">
            <Link
              className="btn-secondary"
              to="/fichas-tecnicas"
            >
              <ArrowLeft size={18} />
              Lista
            </Link>

            <Link
              className="btn-secondary"
              to={`/fichas-tecnicas/${id}/imprimir`}
            >
              <Printer size={18} />
              Imprimir
            </Link>

            <button
              type="button"
              className="btn-primary"
              onClick={finishEditing}
            >
              <Save size={18} />
              Concluir
            </button>
          </div>
        }
      />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <main className="min-w-0">
          <section className="card p-6">
            <h3 className="section-title">
              Identificação
            </h3>

            <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <label>
                Designação

                <input
                  className="field mt-1"
                  value={recipe.name || ''}
                  onChange={(event) =>
                    updateRecipe(
                      'name',
                      event.target.value,
                    )
                  }
                />
              </label>

              <label>
                Código

                <input
                  className="field mt-1"
                  value={recipe.code || ''}
                  onChange={(event) =>
                    updateRecipe(
                      'code',
                      event.target.value,
                    )
                  }
                />
              </label>

              <label>
                Categoria

                <select
                  className="field mt-1"
                  value={recipe.category || ''}
                  onChange={(event) =>
                    updateRecipe(
                      'category',
                      event.target.value,
                    )
                  }
                >
                  {categories.map((category) => (
                    <option key={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Valência

                <select
                  className="field mt-1"
                  value={
                    recipe.valence ||
                    'Várias valências'
                  }
                  onChange={(event) =>
                    updateRecipe(
                      'valence',
                      event.target.value,
                    )
                  }
                >
                  {valences.map((valence) => (
                    <option key={valence}>
                      {valence}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                N.º de doses

                <input
                  className="field mt-1"
                  type="number"
                  min="1"
                  value={recipe.doses ?? ''}
                  onChange={(event) =>
                    updateRecipe(
                      'doses',
                      toNumber(event.target.value),
                    )
                  }
                />
              </label>

              <label>
                Peso por dose (g)

                <input
                  className="field mt-1"
                  type="number"
                  min="0"
                  value={recipe.weightPerDose ?? ''}
                  onChange={(event) =>
                    updateRecipe(
                      'weightPerDose',
                      toNumber(event.target.value),
                    )
                  }
                />
              </label>

              <label>
                Preparação (min)

                <input
                  className="field mt-1"
                  type="number"
                  min="0"
                  value={
                    recipe.preparationTime ?? ''
                  }
                  onChange={(event) =>
                    updateRecipe(
                      'preparationTime',
                      toNumber(event.target.value),
                    )
                  }
                />
              </label>

              <label>
                Confeção (min)

                <input
                  className="field mt-1"
                  type="number"
                  min="0"
                  value={recipe.cookingTime ?? ''}
                  onChange={(event) =>
                    updateRecipe(
                      'cookingTime',
                      toNumber(event.target.value),
                    )
                  }
                />
              </label>
            </div>
          </section>

          <section className="card mt-6 p-6">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
              <div>
                <h3 className="section-title">
                  Adicionar ingrediente
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Selecione um ingrediente da base para
                  preencher automaticamente a unidade,
                  o fator de correção e o preço.
                </p>
              </div>

              <button
                type="button"
                className="btn-secondary"
                onClick={addEmptyIngredient}
              >
                <Plus size={18} />
                Linha manual
              </button>
            </div>

            {ingredientBase.length === 0 ? (
              <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                <TriangleAlert
                  size={20}
                  className="mt-0.5 shrink-0 text-amber-700"
                />

                <div>
                  <p className="font-semibold text-amber-900">
                    Ainda não existem ingredientes na
                    base.
                  </p>

                  <p className="mt-1 text-sm text-amber-800">
                    Pode adicionar uma linha manual ou
                    criar primeiro os ingredientes na
                    página Ingredientes.
                  </p>
                </div>
              </div>
            ) : (
              <>
                <div className="relative mt-5">
                  <Search
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="search"
                    className="field w-full pl-10"
                    value={ingredientSearch}
                    onChange={(event) =>
                      setIngredientSearch(
                        event.target.value,
                      )
                    }
                    placeholder="Pesquisar ingrediente..."
                  />
                </div>

                {ingredientSearch && (
                  <div className="mt-3 max-h-64 overflow-y-auto rounded-xl border border-slate-200 bg-white">
                    {filteredIngredientBase.length ===
                    0 ? (
                      <p className="p-4 text-sm text-slate-500">
                        Nenhum ingrediente encontrado.
                      </p>
                    ) : (
                      filteredIngredientBase.map(
                        (ingredient) => {
                          const alreadyAdded =
                            recipeIngredients.some(
                              (
                                recipeIngredient,
                              ) =>
                                recipeIngredient.ingredientId ===
                                ingredient.id,
                            )

                          return (
                            <button
                              key={ingredient.id}
                              type="button"
                              disabled={alreadyAdded}
                              onClick={() =>
                                addIngredientFromBase(
                                  ingredient,
                                )
                              }
                              className="flex w-full items-center justify-between gap-4 border-b border-slate-100 px-4 py-3 text-left last:border-b-0 hover:bg-emerald-50 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-60"
                            >
                              <div>
                                <p className="font-semibold text-slate-800">
                                  {ingredient.name}
                                </p>

                                <p className="mt-1 text-xs text-slate-500">
                                  {ingredient.unit ||
                                    'kg'}
                                  {' · '}
                                  FC{' '}
                                  {Number(
                                    ingredient.correctionFactor ||
                                      1,
                                  ).toFixed(2)}
                                  {' · '}
                                  {euro(
                                    ingredient.unitPrice ||
                                      0,
                                  )}
                                </p>
                              </div>

                              {alreadyAdded ? (
                                <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700">
                                  <CheckCircle2
                                    size={16}
                                  />
                                  Adicionado
                                </span>
                              ) : (
                                <Plus
                                  size={18}
                                  className="text-emerald-700"
                                />
                              )}
                            </button>
                          )
                        },
                      )
                    )}
                  </div>
                )}
              </>
            )}
          </section>

          <section className="mt-6">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <h3 className="section-title">
                  Ingredientes e custos
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {recipeIngredients.length}{' '}
                  {recipeIngredients.length === 1
                    ? 'ingrediente'
                    : 'ingredientes'}{' '}
                  na ficha. As quantidades correspondem ao total da receita.
                </p>
              </div>

              <button
                type="button"
                className="btn-primary"
                onClick={addEmptyIngredient}
              >
                <Plus size={18} />
                Adicionar linha
              </button>
            </div>

            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Ingrediente</th>
                    <th>Un.</th>
                    <th>Quantidade</th>
                    <th>q.b.</th>
                    <th>Qtd. líquida</th>
                    <th title="Fator de correção: quantidade bruta = quantidade líquida × FC">
                      FC
                    </th>
                    <th>Qtd. bruta</th>
                    <th>Preço</th>
                    <th>Custo</th>
                    <th aria-label="Ações" />
                  </tr>
                </thead>

                <tbody>
                  {recipeIngredients.map(
                    (ingredient) => {
                      const calculation =
                        ingredientTotals(ingredient)

                      const existsInBase =
                        !ingredient.name ||
                        ingredientBase.some(
                          (baseIngredient) =>
                            normalizeText(
                              baseIngredient.name,
                            ) ===
                            normalizeText(
                              ingredient.name,
                            ),
                        )

                      return (
                        <tr key={ingredient.id}>
                          <td>
                            <input
                              className="field min-w-48"
                              list="ingredient-options"
                              value={
                                ingredient.name || ''
                              }
                              onChange={(event) =>
                                selectFromBase(
                                  ingredient.id,
                                  event.target.value,
                                )
                              }
                              placeholder="Ingrediente"
                            />

                            {!existsInBase && (
                              <p className="mt-1 text-xs font-medium text-amber-700">
                                Ingrediente manual
                              </p>
                            )}
                          </td>

                          <td>
                            <select
                              className="field min-w-20"
                              value={
                                ingredient.unit || 'kg'
                              }
                              onChange={(event) =>
                                updateIngredient(
                                  ingredient.id,
                                  'unit',
                                  event.target.value,
                                )
                              }
                            >
                              {units.map((unit) => (
                                <option key={unit}>
                                  {unit}
                                </option>
                              ))}
                            </select>
                          </td>

                          <td>
                            <input
                              className="field min-w-28"
                              type="number"
                              min="0"
                              step="0.001"
                              disabled={
                                ingredient.isQuantityAsNeeded
                              }
                              value={
                                ingredient.quantity ??
                                ingredient.capitation ??
                                ''
                              }
                              onChange={(event) =>
                                updateIngredient(
                                  ingredient.id,
                                  'quantity',
                                  toNumber(
                                    event.target.value,
                                  ),
                                )
                              }
                            />
                          </td>

                          <td className="text-center">
                            <label className="inline-flex cursor-pointer items-center justify-center">
                              <input
                                type="checkbox"
                                className="h-5 w-5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                                checked={
                                  ingredient.isQuantityAsNeeded ===
                                  true
                                }
                                onChange={() =>
                                  toggleQuantityAsNeeded(
                                    ingredient.id,
                                  )
                                }
                                aria-label={`Marcar ${
                                  ingredient.name ||
                                  'ingrediente'
                                } como quantidade quanto baste`}
                              />
                            </label>
                          </td>

                          <td className="whitespace-nowrap font-semibold">
                            {ingredient.isQuantityAsNeeded
                              ? 'q.b.'
                              : calculation.liquidQuantity.toFixed(
                                  3,
                                )}
                          </td>

                          <td>
                            <input
                              className="field min-w-24"
                              type="number"
                              min="0"
                              step="0.01"
                              disabled={
                                ingredient.isQuantityAsNeeded
                              }
                              value={
                                ingredient.correctionFactor ??
                                ''
                              }
                              onChange={(event) =>
                                updateIngredient(
                                  ingredient.id,
                                  'correctionFactor',
                                  toNumber(
                                    event.target.value,
                                  ),
                                )
                              }
                            />
                          </td>

                          <td className="whitespace-nowrap font-semibold">
                            {ingredient.isQuantityAsNeeded
                              ? '—'
                              : calculation.grossQuantity.toFixed(
                                  3,
                                )}
                          </td>

                          <td>
                            <input
                              className="field min-w-28"
                              type="number"
                              min="0"
                              step="0.01"
                              disabled={
                                ingredient.isQuantityAsNeeded
                              }
                              value={
                                ingredient.unitPrice ??
                                ''
                              }
                              onChange={(event) =>
                                updateIngredient(
                                  ingredient.id,
                                  'unitPrice',
                                  toNumber(
                                    event.target.value,
                                  ),
                                )
                              }
                            />
                          </td>

                          <td className="whitespace-nowrap font-bold">
                            {ingredient.isQuantityAsNeeded
                              ? '—'
                              : euro(calculation.cost)}
                          </td>

                          <td>
                            <button
                              type="button"
                              className="icon-danger"
                              title="Eliminar ingrediente"
                              onClick={() =>
                                removeIngredient(
                                  ingredient.id,
                                )
                              }
                            >
                              <Trash2 size={18} />
                            </button>
                          </td>
                        </tr>
                      )
                    },
                  )}

                  {recipeIngredients.length === 0 && (
                    <tr>
                      <td
                        colSpan="10"
                        className="py-10 text-center text-slate-500"
                      >
                        Adicione o primeiro ingrediente
                        à ficha técnica.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <datalist id="ingredient-options">
              {ingredientBase.map((ingredient) => (
                <option
                  key={ingredient.id}
                  value={ingredient.name}
                />
              ))}
            </datalist>
          </section>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="summary-card">
              <p>Ingredientes preenchidos</p>

              <strong>
                {completedIngredients} /{' '}
                {recipeIngredients.length}
              </strong>
            </div>

            <div className="summary-card">
              <p>Custo total</p>

              <strong>
                {euro(totals.totalCost)}
              </strong>
            </div>

            <div className="summary-card">
              <p>Custo por dose</p>

              <strong>
                {euro(totals.costPerDose)}
              </strong>
            </div>
          </div>

          <section className="card mt-6 p-6">
            <h3 className="section-title">
              Adequação e preparação
            </h3>

            <div className="mt-4 grid gap-5 lg:grid-cols-2">
              <div>
                <p className="mb-2 font-semibold">
                  Dietas
                </p>

                <div className="flex flex-wrap gap-2">
                  {diets.map((diet) => (
                    <label
                      key={diet}
                      className={`choice-chip ${
                        (
                          recipe.diets || []
                        ).includes(diet)
                          ? 'choice-chip-active'
                          : ''
                      }`}
                    >
                      <input
                        className="sr-only"
                        type="checkbox"
                        checked={(
                          recipe.diets || []
                        ).includes(diet)}
                        onChange={() =>
                          toggleDiet(diet)
                        }
                      />

                      {diet}
                    </label>
                  ))}
                </div>
              </div>

              <label>
                Textura

                <select
                  className="field mt-1"
                  value={
                    recipe.texture || 'Normal'
                  }
                  onChange={(event) =>
                    updateRecipe(
                      'texture',
                      event.target.value,
                    )
                  }
                >
                  {textures.map((texture) => (
                    <option key={texture}>
                      {texture}
                    </option>
                  ))}
                </select>
              </label>

              <label className="lg:col-span-2">
                Modo de preparação

                <textarea
                  className="field mt-1 min-h-36"
                  value={recipe.method || ''}
                  onChange={(event) =>
                    updateRecipe(
                      'method',
                      event.target.value,
                    )
                  }
                  placeholder="Descreva as etapas de preparação e confeção..."
                />
              </label>

              <label className="lg:col-span-2">
                Observações

                <textarea
                  className="field mt-1 min-h-24"
                  value={
                    recipe.observations || ''
                  }
                  onChange={(event) =>
                    updateRecipe(
                      'observations',
                      event.target.value,
                    )
                  }
                  placeholder="Alergénios, temperaturas, adaptações ou outras notas..."
                />
              </label>
            </div>
          </section>
        </main>

        <aside className="min-w-0">
          <RecipeSummary recipe={recipe} />
        </aside>
      </div>
    </>
  )
}