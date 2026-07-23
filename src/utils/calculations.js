export const toNumber = (value) => {
  const parsedValue = Number.parseFloat(value)

  return Number.isFinite(parsedValue) ? parsedValue : 0
}

function ingredientQuantity(item) {
  if (item.quantity !== undefined && item.quantity !== null) {
    return toNumber(item.quantity)
  }

  // Compatibilidade com fichas criadas antes da versão 1.1
  return toNumber(item.capitation)
}

export function ingredientTotals(item) {
  const isQuantityAsNeeded =
    item.isQuantityAsNeeded === true ||
    item.quantityAsNeeded === true ||
    item.qb === true

  if (isQuantityAsNeeded) {
    return {
      liquidQuantity: 0,
      grossQuantity: 0,
      cost: 0,
      isQuantityAsNeeded: true,
    }
  }

  const liquidQuantity = ingredientQuantity(item)
  const correctionFactor =
    toNumber(item.correctionFactor) || 1
  const unitPrice = toNumber(item.unitPrice)

  const grossQuantity =
    liquidQuantity * correctionFactor

  const cost = grossQuantity * unitPrice

  return {
    liquidQuantity,
    grossQuantity,
    cost,
    isQuantityAsNeeded: false,
  }
}

export function recipeTotals(recipe) {
  const ingredients = recipe.ingredients ?? []

  const totalCost = ingredients.reduce(
    (sum, item) =>
      sum + ingredientTotals(item).cost,
    0,
  )

  const doses = toNumber(recipe.doses)

  return {
    totalCost,
    costPerDose:
      doses > 0 ? totalCost / doses : 0,
  }
}

export function productionByValence(
  recipe,
  valences,
) {
  return valences
    .filter(
      (valence) =>
        valence.active &&
        toNumber(valence.users) > 0,
    )
    .map((valence) => {
      const factor =
        toNumber(valence.percentage) / 100

      const users = toNumber(valence.users)

      const equivalentDoses =
        users * factor

      const weightPerDose =
        toNumber(recipe.weightPerDose) * factor

      const totalKg =
        (users * weightPerDose) / 1000

      const { costPerDose } =
        recipeTotals(recipe)

      return {
        ...valence,
        equivalentDoses,
        weightPerDose,
        totalKg,
        costPerDose:
          costPerDose * factor,
        totalCost:
          costPerDose * factor * users,
      }
    })
}

export const euro = (value) =>
  new Intl.NumberFormat('pt-PT', {
    style: 'currency',
    currency: 'EUR',
  }).format(toNumber(value))

export const number = (
  value,
  digits = 2,
) =>
  new Intl.NumberFormat('pt-PT', {
    maximumFractionDigits: digits,
  }).format(toNumber(value))