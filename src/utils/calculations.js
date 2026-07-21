export const toNumber = (value) => Number.parseFloat(value) || 0

export function ingredientTotals(item, doses) {
  const capitation = toNumber(item.capitation)
  const correctionFactor = toNumber(item.correctionFactor) || 1
  const unitPrice = toNumber(item.unitPrice)
  const liquidQuantity = capitation * toNumber(doses)
  const grossQuantity = liquidQuantity * correctionFactor
  const cost = grossQuantity * unitPrice
  return { liquidQuantity, grossQuantity, cost }
}

export function recipeTotals(recipe) {
  const ingredients = recipe.ingredients ?? []
  const totalCost = ingredients.reduce(
    (sum, item) => sum + ingredientTotals(item, recipe.doses).cost,
    0,
  )
  return {
    totalCost,
    costPerDose: recipe.doses ? totalCost / recipe.doses : 0,
  }
}

export function productionByValence(recipe, valences) {
  return valences
    .filter((v) => v.active && toNumber(v.users) > 0)
    .map((v) => {
      const factor = toNumber(v.percentage) / 100
      const equivalentDoses = toNumber(v.users) * factor
      const weightPerDose = toNumber(recipe.weightPerDose) * factor
      const totalKg = (toNumber(v.users) * weightPerDose) / 1000
      const { costPerDose } = recipeTotals(recipe)
      return {
        ...v,
        equivalentDoses,
        weightPerDose,
        totalKg,
        costPerDose: costPerDose * factor,
        totalCost: costPerDose * factor * toNumber(v.users),
      }
    })
}

export const euro = (value) =>
  new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(toNumber(value))

export const number = (value, digits = 2) =>
  new Intl.NumberFormat('pt-PT', { maximumFractionDigits: digits }).format(toNumber(value))
