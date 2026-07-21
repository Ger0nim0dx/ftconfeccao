import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const seedIngredients = [
  { id: crypto.randomUUID(), name: 'Batata', category: 'Hortícolas', unit: 'kg', unitPrice: 1.2, correctionFactor: 1.18 },
  { id: crypto.randomUUID(), name: 'Cenoura', category: 'Hortícolas', unit: 'kg', unitPrice: 1.3, correctionFactor: 1.12 },
  { id: crypto.randomUUID(), name: 'Cebola', category: 'Hortícolas', unit: 'kg', unitPrice: 1.1, correctionFactor: 1.1 },
  { id: crypto.randomUUID(), name: 'Pescada', category: 'Peixe', unit: 'kg', unitPrice: 7.2, correctionFactor: 1.15 },
  { id: crypto.randomUUID(), name: 'Azeite', category: 'Gorduras', unit: 'L', unitPrice: 7.5, correctionFactor: 1 },
]

const defaultValences = [
  { id: crypto.randomUUID(), name: 'Creche', active: false, users: 0, percentage: 70 },
  { id: crypto.randomUUID(), name: 'Jardim de Infância', active: true, users: 25, percentage: 80 },
  { id: crypto.randomUUID(), name: 'CATL', active: false, users: 0, percentage: 90 },
  { id: crypto.randomUUID(), name: 'Centro de Dia', active: true, users: 30, percentage: 100 },
  { id: crypto.randomUUID(), name: 'Lar / ERPI', active: true, users: 45, percentage: 100 },
  { id: crypto.randomUUID(), name: 'SAD', active: false, users: 0, percentage: 100 },
]

const sampleRecipe = {
  id: crypto.randomUUID(),
  code: 'PR-001',
  name: 'Pescada cozida com batata e legumes',
  category: 'Prato principal',
  doses: 50,
  weightPerDose: 350,
  preparationTime: 25,
  cookingTime: 40,
  diets: ['Basal', 'Hipossódica'],
  texture: 'Normal',
  method: 'Preparar e higienizar os ingredientes. Cozer a pescada e os hortícolas separadamente. Empratar segundo as capitações definidas e verificar a temperatura de serviço.',
  ingredients: [
    { id: crypto.randomUUID(), name: 'Pescada', unit: 'kg', capitation: 0.12, correctionFactor: 1.15, unitPrice: 7.2 },
    { id: crypto.randomUUID(), name: 'Batata', unit: 'kg', capitation: 0.15, correctionFactor: 1.18, unitPrice: 1.2 },
    { id: crypto.randomUUID(), name: 'Cenoura', unit: 'kg', capitation: 0.06, correctionFactor: 1.12, unitPrice: 1.3 },
    { id: crypto.randomUUID(), name: 'Azeite', unit: 'L', capitation: 0.008, correctionFactor: 1, unitPrice: 7.5 },
  ],
}

const AppContext = createContext(null)

function usePersistedState(key, initialValue) {
  const [state, setState] = useState(() => {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) : initialValue
  })
  useEffect(() => localStorage.setItem(key, JSON.stringify(state)), [key, state])
  return [state, setState]
}

export function AppProvider({ children }) {
  const [ingredients, setIngredients] = usePersistedState('ipss-ingredients', seedIngredients)
  const [recipes, setRecipes] = usePersistedState('ipss-recipes', [sampleRecipe])
  const [valences, setValences] = usePersistedState('ipss-valences', defaultValences)
  const [production, setProduction] = usePersistedState('ipss-production', [])

  const value = useMemo(() => ({
    ingredients, setIngredients,
    recipes, setRecipes,
    valences, setValences,
    production, setProduction,
  }), [ingredients, recipes, valences, production])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp deve ser usado dentro de AppProvider')
  return context
}
