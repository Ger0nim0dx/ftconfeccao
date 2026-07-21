import {
    euro,
    ingredientTotals,
    recipeTotals,
  } from '../../utils/calculations'
  
  function formatQuantity(value) {
    return new Intl.NumberFormat('pt-PT', {
      minimumFractionDigits: 3,
      maximumFractionDigits: 3,
    }).format(Number(value) || 0)
  }
  
  function formatCorrectionFactor(value) {
    return new Intl.NumberFormat('pt-PT', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(value) || 0)
  }
  
  function buildQuantitySummary(items, key) {
    const quantities = items.reduce((summary, item) => {
      const unit = item.ingredient.unit || 'un'
      const value = Number(item.calculation[key]) || 0
  
      summary[unit] = (summary[unit] || 0) + value
  
      return summary
    }, {})
  
    const preferredOrder = ['kg', 'g', 'L', 'ml', 'un']
  
    return Object.entries(quantities)
      .sort(
        ([firstUnit], [secondUnit]) =>
          preferredOrder.indexOf(firstUnit) -
          preferredOrder.indexOf(secondUnit),
      )
      .map(
        ([unit, value]) =>
          `${formatQuantity(value)} ${unit}`,
      )
      .join(' · ')
  }
  
  export default function PrintIngredients({ recipe }) {
    const ingredients = recipe.ingredients || []
    const totals = recipeTotals(recipe)
  
    const calculatedIngredients = ingredients.map(
      (ingredient) => ({
        ingredient,
        calculation: ingredientTotals(
          ingredient,
          recipe.doses,
        ),
      }),
    )
  
    const totalLiquidQuantity = buildQuantitySummary(
      calculatedIngredients,
      'liquidQuantity',
    )
  
    const totalGrossQuantity = buildQuantitySummary(
      calculatedIngredients,
      'grossQuantity',
    )
  
    return (
      <section className="mt-5">
        <div className="mb-2 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-base font-extrabold uppercase tracking-wide text-slate-950">
              1. Ingredientes
            </h2>
  
            <p className="mt-1 text-[10px] text-slate-500">
              Quantidades calculadas para{' '}
              {Number(recipe.doses) || 0} doses.
            </p>
          </div>
  
          <p className="text-xs font-semibold text-slate-700">
            {ingredients.length}{' '}
            {ingredients.length === 1
              ? 'ingrediente'
              : 'ingredientes'}
          </p>
        </div>
  
        <div className="overflow-hidden rounded-lg border border-slate-300">
          <table className="w-full border-collapse text-[10px]">
            <thead>
              <tr className="bg-slate-100 text-slate-800">
                <th className="border-b border-r border-slate-300 px-2 py-2 text-left font-bold uppercase">
                  Ingrediente
                </th>
  
                <th className="border-b border-r border-slate-300 px-2 py-2 text-center font-bold uppercase">
                  Un.
                </th>
  
                <th className="border-b border-r border-slate-300 px-2 py-2 text-right font-bold uppercase">
                  Capitação
                </th>
  
                <th className="border-b border-r border-slate-300 px-2 py-2 text-right font-bold uppercase">
                  Qtd. líquida
                </th>
  
                <th className="border-b border-r border-slate-300 px-2 py-2 text-right font-bold uppercase">
                  FC
                </th>
  
                <th className="border-b border-r border-slate-300 px-2 py-2 text-right font-bold uppercase">
                  Qtd. bruta
                </th>
  
                <th className="border-b border-r border-slate-300 px-2 py-2 text-right font-bold uppercase">
                  Preço
                </th>
  
                <th className="border-b border-slate-300 px-2 py-2 text-right font-bold uppercase">
                  Custo
                </th>
              </tr>
            </thead>
  
            <tbody>
              {calculatedIngredients.map(
                ({ ingredient, calculation }, index) => (
                  <tr
                    key={ingredient.id}
                    className={
                      index % 2 === 1
                        ? 'bg-slate-50'
                        : 'bg-white'
                    }
                  >
                    <td className="border-b border-r border-slate-200 px-2 py-2 font-semibold text-slate-900">
                      {ingredient.name || '—'}
                    </td>
  
                    <td className="border-b border-r border-slate-200 px-2 py-2 text-center">
                      {ingredient.unit || '—'}
                    </td>
  
                    <td className="border-b border-r border-slate-200 px-2 py-2 text-right tabular-nums">
                      {formatQuantity(
                        ingredient.capitation,
                      )}
                    </td>
  
                    <td className="border-b border-r border-slate-200 px-2 py-2 text-right tabular-nums">
                      {formatQuantity(
                        calculation.liquidQuantity,
                      )}
                    </td>
  
                    <td className="border-b border-r border-slate-200 px-2 py-2 text-right tabular-nums">
                      {formatCorrectionFactor(
                        ingredient.correctionFactor,
                      )}
                    </td>
  
                    <td className="border-b border-r border-slate-200 px-2 py-2 text-right tabular-nums">
                      {formatQuantity(
                        calculation.grossQuantity,
                      )}
                    </td>
  
                    <td className="border-b border-r border-slate-200 px-2 py-2 text-right tabular-nums">
                      {euro(ingredient.unitPrice)}
                    </td>
  
                    <td className="border-b border-slate-200 px-2 py-2 text-right font-bold tabular-nums">
                      {euro(calculation.cost)}
                    </td>
                  </tr>
                ),
              )}
  
              {ingredients.length === 0 && (
                <tr>
                  <td
                    colSpan="8"
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    Não existem ingredientes registados.
                  </td>
                </tr>
              )}
            </tbody>
  
            {ingredients.length > 0 && (
              <tfoot>
                <tr className="bg-slate-100">
                  <td
                    colSpan="7"
                    className="border-r border-slate-300 px-2 py-2 text-right font-extrabold uppercase text-slate-900"
                  >
                    Custo total
                  </td>
  
                  <td className="px-2 py-2 text-right text-xs font-extrabold text-slate-950">
                    {euro(totals.totalCost)}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
  
        <div className="mt-3 grid grid-cols-5 overflow-hidden rounded-lg border border-slate-300">
          <div className="border-r border-slate-300 p-3">
            <p className="text-[8px] font-bold uppercase tracking-wide text-slate-500">
              Ingredientes
            </p>
  
            <p className="mt-1 text-sm font-bold text-slate-950">
              {ingredients.length}
            </p>
          </div>
  
          <div className="border-r border-slate-300 p-3">
            <p className="text-[8px] font-bold uppercase tracking-wide text-slate-500">
              Quantidade líquida
            </p>
  
            <p className="mt-1 text-xs font-bold text-slate-950">
              {totalLiquidQuantity || '—'}
            </p>
          </div>
  
          <div className="border-r border-slate-300 p-3">
            <p className="text-[8px] font-bold uppercase tracking-wide text-slate-500">
              Quantidade bruta
            </p>
  
            <p className="mt-1 text-xs font-bold text-slate-950">
              {totalGrossQuantity || '—'}
            </p>
          </div>
  
          <div className="border-r border-slate-300 p-3">
            <p className="text-[8px] font-bold uppercase tracking-wide text-slate-500">
              Custo total
            </p>
  
            <p className="mt-1 text-sm font-bold text-slate-950">
              {euro(totals.totalCost)}
            </p>
          </div>
  
          <div className="p-3">
            <p className="text-[8px] font-bold uppercase tracking-wide text-slate-500">
              Custo por dose
            </p>
  
            <p className="mt-1 text-sm font-bold text-slate-950">
              {euro(totals.costPerDose)}
            </p>
          </div>
        </div>
      </section>
    )
  }