import {
    AlertTriangle,
    CheckCircle2,
    Clock3,
    Euro,
    FileCheck2,
    Scale,
    Users,
    UtensilsCrossed,
    XCircle,
  } from 'lucide-react'
  import {
    euro,
    ingredientTotals,
    recipeTotals,
  } from '../utils/calculations'
  
  function normalizeQuantity(quantity, unit) {
    const value = Number(quantity) || 0
  
    if (unit === 'g' || unit === 'ml') {
      return value / 1000
    }
  
    if (unit === 'un') {
      return 0
    }
  
    return value
  }
  
  function SummaryLine({ label, value, icon: Icon }) {
    return (
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 py-2.5 last:border-b-0">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <Icon
            size={16}
            className="shrink-0 text-emerald-700"
          />
  
          <span>{label}</span>
        </div>
  
        <strong className="text-right text-sm text-slate-900">
          {value}
        </strong>
      </div>
    )
  }
  
  export default function RecipeSummary({ recipe }) {
    const ingredients = recipe.ingredients || []
    const totals = recipeTotals(recipe)
  
    const ingredientCalculations = ingredients.map(
      (ingredient) => ({
        ingredient,
        totals: ingredientTotals(
          ingredient,
          recipe.doses,
        ),
      }),
    )
  
    const liquidQuantity = ingredientCalculations.reduce(
      (total, item) =>
        total +
        normalizeQuantity(
          item.totals.liquidQuantity,
          item.ingredient.unit,
        ),
      0,
    )
  
    const grossQuantity = ingredientCalculations.reduce(
      (total, item) =>
        total +
        normalizeQuantity(
          item.totals.grossQuantity,
          item.ingredient.unit,
        ),
      0,
    )
  
    const totalTime =
      (Number(recipe.preparationTime) || 0) +
      (Number(recipe.cookingTime) || 0)
  
    const validationChecks = [
      {
        label: 'Designação preenchida',
        valid: Boolean(recipe.name?.trim()),
      },
      {
        label: 'Código preenchido',
        valid: Boolean(recipe.code?.trim()),
      },
      {
        label: 'Categoria definida',
        valid: Boolean(recipe.category),
      },
      {
        label: 'Valência definida',
        valid: Boolean(recipe.valence),
      },
      {
        label: 'Número de doses válido',
        valid: Number(recipe.doses) > 0,
      },
      {
        label: 'Ingredientes adicionados',
        valid: ingredients.length > 0,
      },
      {
        label: 'Ingredientes identificados',
        valid:
          ingredients.length > 0 &&
          ingredients.every((ingredient) =>
            Boolean(ingredient.name?.trim()),
          ),
      },
      {
        label: 'Capitações preenchidas',
        valid:
          ingredients.length > 0 &&
          ingredients.every(
            (ingredient) =>
              Number(ingredient.capitation) > 0,
          ),
      },
      {
        label: 'Preços preenchidos',
        valid:
          ingredients.length > 0 &&
          ingredients.every(
            (ingredient) =>
              Number(ingredient.unitPrice) > 0,
          ),
      },
      {
        label: 'Modo de preparação',
        valid: Boolean(recipe.method?.trim()),
      },
    ]
  
    const validChecks = validationChecks.filter(
      (check) => check.valid,
    ).length
  
    const quality = Math.round(
      (validChecks / validationChecks.length) * 100,
    )
  
    const alerts = []
  
    if (ingredients.length === 0) {
      alerts.push(
        'A ficha ainda não possui ingredientes.',
      )
    }
  
    if (
      ingredients.some(
        (ingredient) => !ingredient.name?.trim(),
      )
    ) {
      alerts.push('Existem linhas sem ingrediente.')
    }
  
    if (
      ingredients.some(
        (ingredient) =>
          Number(ingredient.capitation) <= 0,
      )
    ) {
      alerts.push(
        'Existem ingredientes sem capitação.',
      )
    }
  
    if (
      ingredients.some(
        (ingredient) =>
          Number(ingredient.unitPrice) <= 0,
      )
    ) {
      alerts.push('Existem ingredientes sem preço.')
    }
  
    if (
      ingredients.some(
        (ingredient) =>
          Number(ingredient.correctionFactor) < 1,
      )
    ) {
      alerts.push(
        'Existem fatores de correção inferiores a 1.',
      )
    }
  
    if (!recipe.method?.trim()) {
      alerts.push(
        'Falta descrever o modo de preparação.',
      )
    }
  
    if (Number(recipe.doses) <= 0) {
      alerts.push(
        'O número de doses deve ser superior a zero.',
      )
    }
  
    let status = {
      label: 'Ficha pronta para impressão',
      description:
        'Os campos essenciais estão preenchidos.',
      icon: CheckCircle2,
      containerClass:
        'border-emerald-200 bg-emerald-50',
      iconClass: 'text-emerald-700',
      textClass: 'text-emerald-950',
    }
  
    if (ingredients.length === 0) {
      status = {
        label: 'Ficha vazia',
        description:
          'Adicione ingredientes para completar a ficha.',
        icon: XCircle,
        containerClass:
          'border-red-200 bg-red-50',
        iconClass: 'text-red-700',
        textClass: 'text-red-950',
      }
    } else if (quality < 100) {
      status = {
        label: 'Ficha incompleta',
        description:
          'Existem campos que devem ser revistos.',
        icon: AlertTriangle,
        containerClass:
          'border-amber-200 bg-amber-50',
        iconClass: 'text-amber-700',
        textClass: 'text-amber-950',
      }
    }
  
    const StatusIcon = status.icon
  
    return (
      <div className="space-y-4 xl:sticky xl:top-6">
        <section
          className={`rounded-2xl border p-5 ${status.containerClass}`}
        >
          <div className="flex items-start gap-3">
            <StatusIcon
              size={23}
              className={`mt-0.5 shrink-0 ${status.iconClass}`}
            />
  
            <div>
              <h3
                className={`font-bold ${status.textClass}`}
              >
                {status.label}
              </h3>
  
              <p
                className={`mt-1 text-sm ${status.textClass}`}
              >
                {status.description}
              </p>
            </div>
          </div>
        </section>
  
        <section className="card p-5">
          <div className="flex items-center gap-2">
            <FileCheck2
              size={20}
              className="text-emerald-700"
            />
  
            <h3 className="font-bold text-emerald-950">
              Qualidade da ficha
            </h3>
          </div>
  
          <div className="mt-4 flex items-end justify-between">
            <strong className="text-3xl text-emerald-950">
              {quality}%
            </strong>
  
            <span className="text-xs text-slate-500">
              {validChecks} de {validationChecks.length}
            </span>
          </div>
  
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-emerald-600 transition-all duration-300"
              style={{ width: `${quality}%` }}
            />
          </div>
        </section>
  
        <section className="card p-5">
          <h3 className="font-bold text-emerald-950">
            Resumo
          </h3>
  
          <div className="mt-3">
            <SummaryLine
              icon={UtensilsCrossed}
              label="Ingredientes"
              value={ingredients.length}
            />
  
            <SummaryLine
              icon={Users}
              label="Número de doses"
              value={Number(recipe.doses) || 0}
            />
  
            <SummaryLine
              icon={Scale}
              label="Quantidade líquida"
              value={`${liquidQuantity.toFixed(3)} kg/L`}
            />
  
            <SummaryLine
              icon={Scale}
              label="Quantidade bruta"
              value={`${grossQuantity.toFixed(3)} kg/L`}
            />
  
            <SummaryLine
              icon={Clock3}
              label="Tempo total"
              value={`${totalTime} min`}
            />
  
            <SummaryLine
              icon={Euro}
              label="Custo total"
              value={euro(totals.totalCost)}
            />
  
            <SummaryLine
              icon={Euro}
              label="Custo por dose"
              value={euro(totals.costPerDose)}
            />
          </div>
  
          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            As unidades “un” não são incluídas no total de
            massa ou volume.
          </p>
        </section>
  
        <section className="card p-5">
          <h3 className="font-bold text-emerald-950">
            Validação
          </h3>
  
          <div className="mt-3 space-y-2.5">
            {validationChecks.map((check) => (
              <div
                key={check.label}
                className="flex items-start gap-2 text-sm"
              >
                {check.valid ? (
                  <CheckCircle2
                    size={17}
                    className="mt-0.5 shrink-0 text-emerald-600"
                  />
                ) : (
                  <XCircle
                    size={17}
                    className="mt-0.5 shrink-0 text-slate-300"
                  />
                )}
  
                <span
                  className={
                    check.valid
                      ? 'text-slate-700'
                      : 'text-slate-400'
                  }
                >
                  {check.label}
                </span>
              </div>
            ))}
          </div>
        </section>
  
        {alerts.length > 0 && (
          <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
            <div className="flex items-center gap-2">
              <AlertTriangle
                size={19}
                className="text-amber-700"
              />
  
              <h3 className="font-bold text-amber-950">
                Alertas
              </h3>
            </div>
  
            <div className="mt-3 space-y-2">
              {alerts.map((alert) => (
                <p
                  key={alert}
                  className="text-sm leading-relaxed text-amber-900"
                >
                  • {alert}
                </p>
              ))}
            </div>
          </section>
        )}
      </div>
    )
  }