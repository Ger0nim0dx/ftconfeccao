import { useMemo, useState } from 'react'
import {
  Copy,
  FilePlus2,
  Pencil,
  Printer,
  Search,
  Trash2,
  UtensilsCrossed,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import { useApp } from '../context/AppContext'
import { euro, recipeTotals } from '../utils/calculations'

function getNextRecipeCode(recipes) {
  const numbers = recipes
    .map((recipe) => {
      const match = String(recipe.code || '').match(/FT-(\d+)/i)
      return match ? Number(match[1]) : 0
    })
    .filter((number) => Number.isFinite(number))

  const nextNumber = Math.max(0, ...numbers) + 1

  return `FT-${String(nextNumber).padStart(4, '0')}`
}

function createEmptyRecipe(recipes) {
  return {
    id: crypto.randomUUID(),
    code: getNextRecipeCode(recipes),
    name: 'Nova ficha técnica',
    category: 'Prato principal',
    valence: 'Várias valências',
    doses: 50,
    weightPerDose: 300,
    preparationTime: 0,
    cookingTime: 0,
    diets: [],
    texture: 'Normal',
    method: '',
    observations: '',
    ingredients: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
}

export default function RecipeList() {
  const { recipes, setRecipes } = useApp()
  const navigate = useNavigate()

  const [search, setSearch] = useState('')

  const filteredRecipes = useMemo(() => {
    const term = search.trim().toLowerCase()

    if (!term) {
      return recipes
    }

    return recipes.filter((recipe) => {
      const searchableText = [
        recipe.name,
        recipe.code,
        recipe.category,
        recipe.valence,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      return searchableText.includes(term)
    })
  }, [recipes, search])

  function createRecipe() {
    const recipe = createEmptyRecipe(recipes)

    setRecipes((currentRecipes) => [...currentRecipes, recipe])

    navigate(`/fichas-tecnicas/${recipe.id}`)
  }

  function duplicateRecipe(recipe) {
    const duplicatedRecipe = {
      ...recipe,
      id: crypto.randomUUID(),
      code: getNextRecipeCode(recipes),
      name: `${recipe.name} — cópia`,
      ingredients: (recipe.ingredients || []).map((ingredient) => ({
        ...ingredient,
        id: crypto.randomUUID(),
      })),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    setRecipes((currentRecipes) => [
      ...currentRecipes,
      duplicatedRecipe,
    ])
  }

  function removeRecipe(recipe) {
    const confirmed = window.confirm(
      `Tem a certeza de que pretende eliminar a ficha “${recipe.name}”?`,
    )

    if (!confirmed) return

    setRecipes((currentRecipes) =>
      currentRecipes.filter((item) => item.id !== recipe.id),
    )
  }

  return (
    <>
      <PageHeader
        title="Fichas técnicas"
        description="Crie, consulte, edite, duplique e imprima as suas fichas técnicas."
        action={
          <button
            type="button"
            className="btn-primary"
            onClick={createRecipe}
          >
            <FilePlus2 size={18} />
            Nova ficha
          </button>
        }
      />

      {recipes.length > 0 && (
        <section className="mb-6 grid gap-4 sm:grid-cols-3">
          <div className="card p-5">
            <p className="text-sm font-medium text-slate-500">
              Total de fichas
            </p>

            <p className="mt-1 text-3xl font-bold text-emerald-950">
              {recipes.length}
            </p>
          </div>

          <div className="card p-5">
            <p className="text-sm font-medium text-slate-500">
              Resultados apresentados
            </p>

            <p className="mt-1 text-3xl font-bold text-emerald-950">
              {filteredRecipes.length}
            </p>
          </div>

          <div className="card p-5">
            <p className="text-sm font-medium text-slate-500">
              Total de ingredientes usados
            </p>

            <p className="mt-1 text-3xl font-bold text-emerald-950">
              {recipes.reduce(
                (total, recipe) =>
                  total + (recipe.ingredients?.length || 0),
                0,
              )}
            </p>
          </div>
        </section>
      )}

      {recipes.length > 0 && (
        <section className="card mb-6 p-4">
          <div className="relative">
            <Search
              size={19}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Pesquisar por nome, código, categoria ou valência..."
              className="field w-full pl-10"
            />
          </div>
        </section>
      )}

      {recipes.length === 0 ? (
        <section className="card p-10 text-center">
          <UtensilsCrossed
            size={44}
            className="mx-auto text-emerald-600"
          />

          <h3 className="mt-4 text-xl font-bold text-emerald-950">
            Ainda não existem fichas técnicas
          </h3>

          <p className="mt-2 text-slate-600">
            Comece por criar a primeira receita.
          </p>

          <button
            type="button"
            className="btn-primary mt-5"
            onClick={createRecipe}
          >
            <FilePlus2 size={18} />
            Criar primeira ficha
          </button>
        </section>
      ) : filteredRecipes.length === 0 ? (
        <section className="card p-10 text-center">
          <Search
            size={42}
            className="mx-auto text-slate-400"
          />

          <h3 className="mt-4 text-xl font-bold text-emerald-950">
            Nenhuma ficha encontrada
          </h3>

          <p className="mt-2 text-slate-600">
            Experimente alterar o termo de pesquisa.
          </p>

          <button
            type="button"
            className="btn-secondary mt-5"
            onClick={() => setSearch('')}
          >
            Limpar pesquisa
          </button>
        </section>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
          {filteredRecipes.map((recipe) => {
            const totals = recipeTotals(recipe)
            const ingredientCount =
              recipe.ingredients?.length || 0

            return (
              <article
                key={recipe.id}
                className="card flex flex-col p-5 transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">
                        {recipe.code || 'Sem código'}
                      </p>

                      <h3 className="mt-1 truncate text-lg font-bold text-emerald-950">
                        {recipe.name || 'Ficha sem nome'}
                      </h3>
                    </div>

                    <span className="shrink-0 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                      {recipe.category || 'Sem categoria'}
                    </span>
                  </div>

                  <div className="mt-4 rounded-xl bg-slate-50 p-3 text-sm">
                    <p className="font-semibold text-slate-800">
                      {recipe.valence || 'Valência não definida'}
                    </p>

                    <p className="mt-1 text-slate-500">
                      {Number(recipe.doses || 0)} doses
                      {' · '}
                      {ingredientCount}{' '}
                      {ingredientCount === 1
                        ? 'ingrediente'
                        : 'ingredientes'}
                    </p>
                  </div>

                  <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-xl border border-slate-100 p-3">
                      <dt className="text-slate-500">
                        Custo total
                      </dt>

                      <dd className="mt-1 font-bold text-slate-800">
                        {euro(totals.totalCost)}
                      </dd>
                    </div>

                    <div className="rounded-xl border border-slate-100 p-3">
                      <dt className="text-slate-500">
                        Custo por dose
                      </dt>

                      <dd className="mt-1 font-bold text-slate-800">
                        {euro(totals.costPerDose)}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                  <Link
                    className="btn-primary"
                    to={`/fichas-tecnicas/${recipe.id}`}
                  >
                    <Pencil size={16} />
                    Editar
                  </Link>

                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => duplicateRecipe(recipe)}
                  >
                    <Copy size={16} />
                    Duplicar
                  </button>

                  <Link
                    className="btn-secondary"
                    to={`/fichas-tecnicas/${recipe.id}/imprimir`}
                  >
                    <Printer size={16} />
                    Imprimir
                  </Link>

                  <button
                    type="button"
                    className="btn-danger"
                    onClick={() => removeRecipe(recipe)}
                  >
                    <Trash2 size={16} />
                    Eliminar
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </>
  )
}