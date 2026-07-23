import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  deleteCloudRecipe,
  fetchCloudRecipes,
  saveAllCloudRecipes,
} from '../lib/recipeCloud'
import defaultIngredients from '../data/defaultIngredients'

const STORAGE_KEYS = {
  ingredients: 'ipss-ingredients',
  recipes: 'ipss-recipes',
  valences: 'ipss-valences',
  production: 'ipss-production',
}

function normalizeIngredientName(value = '') {
  return value
    .toString()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
}

function prepareDefaultIngredients() {
  return defaultIngredients.map((ingredient) => ({
    subcategory: '',
    unit: 'kg',
    correctionFactor: 1,
    unitPrice: 0,
    vat: 6,
    supplier: '',
    favorite: false,
    active: true,
    notes: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...ingredient,
    system: true,
  }))
}

function mergeIngredientDatabase(initialIngredients, savedIngredients) {
  if (!Array.isArray(savedIngredients)) {
    return initialIngredients
  }

  const savedByName = new Map(
    savedIngredients.map((ingredient) => [
      normalizeIngredientName(ingredient.name),
      ingredient,
    ]),
  )

  const defaultNames = new Set(
    initialIngredients.map((ingredient) =>
      normalizeIngredientName(ingredient.name),
    ),
  )

  const mergedDefaults = initialIngredients.map((ingredient) => {
    const savedIngredient = savedByName.get(
      normalizeIngredientName(ingredient.name),
    )

    if (!savedIngredient) {
      return ingredient
    }

    return {
      ...ingredient,
      ...savedIngredient,
      id: savedIngredient.id || ingredient.id,
      system: true,
      active: savedIngredient.active !== false,
    }
  })

  const customIngredients = savedIngredients
    .filter(
      (ingredient) =>
        !defaultNames.has(normalizeIngredientName(ingredient.name)),
    )
    .map((ingredient) => ({
      subcategory: '',
      unit: 'kg',
      correctionFactor: 1,
      unitPrice: 0,
      vat: 6,
      supplier: '',
      favorite: false,
      active: true,
      notes: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...ingredient,
      system: false,
    }))

  return [...mergedDefaults, ...customIngredients]
}


const defaultValences = [
  {
    id: crypto.randomUUID(),
    name: 'Creche',
    active: false,
    users: 0,
    percentage: 70,
  },
  {
    id: crypto.randomUUID(),
    name: 'Jardim de Infância',
    active: true,
    users: 25,
    percentage: 80,
  },
  {
    id: crypto.randomUUID(),
    name: 'CATL',
    active: false,
    users: 0,
    percentage: 90,
  },
  {
    id: crypto.randomUUID(),
    name: 'Centro de Dia',
    active: true,
    users: 30,
    percentage: 100,
  },
  {
    id: crypto.randomUUID(),
    name: 'Lar / ERPI',
    active: true,
    users: 45,
    percentage: 100,
  },
  {
    id: crypto.randomUUID(),
    name: 'SAD',
    active: false,
    users: 0,
    percentage: 100,
  },
]

const sampleRecipe = {
  id: crypto.randomUUID(),
  code: 'PR-001',
  name: 'Pescada cozida com batata e legumes',
  category: 'Prato principal',
  valence: 'Várias valências',
  doses: 50,
  weightPerDose: 350,
  preparationTime: 25,
  cookingTime: 40,
  diets: ['Basal', 'Hipossódica'],
  texture: 'Normal',
  method:
    'Preparar e higienizar os ingredientes. Cozer a pescada e os hortícolas separadamente. Empratar segundo as capitações definidas e verificar a temperatura de serviço.',
  observations: '',
  ingredients: [
    {
      id: crypto.randomUUID(),
      name: 'Pescada',
      unit: 'kg',
      quantity: 0.12,
      correctionFactor: 1.15,
      unitPrice: 7.2,
    },
    {
      id: crypto.randomUUID(),
      name: 'Batata',
      unit: 'kg',
      quantity: 0.15,
      correctionFactor: 1.18,
      unitPrice: 1.2,
    },
    {
      id: crypto.randomUUID(),
      name: 'Cenoura',
      unit: 'kg',
      quantity: 0.06,
      correctionFactor: 1.12,
      unitPrice: 1.3,
    },
    {
      id: crypto.randomUUID(),
      name: 'Azeite',
      unit: 'L',
      quantity: 0.008,
      correctionFactor: 1,
      unitPrice: 7.5,
    },
  ],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
}

const AppContext = createContext(null)

function usePersistedState(key, initialValue, mergeSavedValue) {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(key)

      if (!saved) {
        return initialValue
      }

      const parsedSavedValue = JSON.parse(saved)

      return typeof mergeSavedValue === 'function'
        ? mergeSavedValue(initialValue, parsedSavedValue)
        : parsedSavedValue
    } catch (error) {
      console.error(
        `Não foi possível ler os dados guardados em ${key}:`,
        error,
      )

      return initialValue
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state))
    } catch (error) {
      console.error(
        `Não foi possível guardar os dados em ${key}:`,
        error,
      )
    }
  }, [key, state])

  return [state, setState]
}

function createBackupFilename() {
  const currentDate = new Date().toISOString().slice(0, 10)

  return `FTConfeção_Backup_${currentDate}.json`
}

function validateBackupData(data) {
  if (!data || typeof data !== 'object') {
    throw new Error(
      'O ficheiro selecionado não contém um backup válido.',
    )
  }

  const requiredCollections = [
    'ingredients',
    'recipes',
    'valences',
  ]

  requiredCollections.forEach((collection) => {
    if (!Array.isArray(data[collection])) {
      throw new Error(
        `O backup não contém dados válidos em "${collection}".`,
      )
    }
  })
}

export function AppProvider({ children }) {
  const [ingredients, setIngredients] = usePersistedState(
    STORAGE_KEYS.ingredients,
    prepareDefaultIngredients(),
    mergeIngredientDatabase,
  )

  const [recipes, setRecipes] = usePersistedState(
    STORAGE_KEYS.recipes,
    [sampleRecipe],
  )

  const [valences, setValences] = usePersistedState(
    STORAGE_KEYS.valences,
    defaultValences,
  )

  const [production, setProduction] = usePersistedState(
    STORAGE_KEYS.production,
    [],
  )

  const [cloudStatus, setCloudStatus] = useState('loading')
  const [cloudError, setCloudError] = useState('')

  const cloudInitializedRef = useRef(false)
  const cloudReadyRef = useRef(false)
  const previousRecipesRef = useRef(recipes)
  const skipNextCloudSyncRef = useRef(false)
  const syncTimerRef = useRef(null)

  const loadRecipesFromCloud = useCallback(async () => {
    setCloudStatus('loading')
    setCloudError('')

    try {
      const cloudRecipes = await fetchCloudRecipes()

      if (cloudRecipes.length > 0) {
        skipNextCloudSyncRef.current = true
        previousRecipesRef.current = cloudRecipes
        setRecipes(cloudRecipes)
      } else if (recipes.length > 0) {
        await saveAllCloudRecipes(recipes)
        previousRecipesRef.current = recipes
      }

      cloudReadyRef.current = true
      setCloudStatus('synced')
    } catch (error) {
      console.error(
        'Não foi possível iniciar a sincronização com a cloud:',
        error,
      )

      cloudReadyRef.current = false
      setCloudStatus('offline')
      setCloudError(
        error instanceof Error
          ? error.message
          : 'Não foi possível ligar ao Supabase.',
      )
    }
  }, [recipes, setRecipes])

  useEffect(() => {
    if (cloudInitializedRef.current) {
      return
    }

    cloudInitializedRef.current = true
    loadRecipesFromCloud()
  }, [loadRecipesFromCloud])

  useEffect(() => {
    if (!cloudReadyRef.current) {
      previousRecipesRef.current = recipes
      return
    }

    if (skipNextCloudSyncRef.current) {
      skipNextCloudSyncRef.current = false
      previousRecipesRef.current = recipes
      return
    }

    const previousRecipes = previousRecipesRef.current
    const currentRecipeIds = new Set(
      recipes.map((recipe) => recipe.id),
    )

    const deletedRecipes = previousRecipes.filter(
      (recipe) => !currentRecipeIds.has(recipe.id),
    )

    previousRecipesRef.current = recipes

    setCloudStatus('syncing')
    setCloudError('')

    if (syncTimerRef.current) {
      window.clearTimeout(syncTimerRef.current)
    }

    syncTimerRef.current = window.setTimeout(async () => {
      try {
        await Promise.all(
          deletedRecipes.map((recipe) =>
            deleteCloudRecipe(recipe.id),
          ),
        )

        await saveAllCloudRecipes(recipes)

        setCloudStatus('synced')
      } catch (error) {
        console.error(
          'Não foi possível sincronizar as fichas:',
          error,
        )

        setCloudStatus('offline')
        setCloudError(
          error instanceof Error
            ? error.message
            : 'Não foi possível sincronizar as fichas.',
        )
      }
    }, 1200)

    return () => {
      if (syncTimerRef.current) {
        window.clearTimeout(syncTimerRef.current)
      }
    }
  }, [recipes])

  async function refreshRecipesFromCloud() {
    setCloudStatus('loading')
    setCloudError('')

    try {
      const cloudRecipes = await fetchCloudRecipes()

      skipNextCloudSyncRef.current = true
      previousRecipesRef.current = cloudRecipes
      setRecipes(cloudRecipes)

      cloudReadyRef.current = true
      setCloudStatus('synced')

      return cloudRecipes
    } catch (error) {
      console.error(
        'Não foi possível atualizar as fichas da cloud:',
        error,
      )

      setCloudStatus('offline')
      setCloudError(
        error instanceof Error
          ? error.message
          : 'Não foi possível atualizar as fichas.',
      )

      throw error
    }
  }

  function restoreDefaultIngredients({
    preserveCustomIngredients = true,
  } = {}) {
    const freshDefaults = prepareDefaultIngredients()

    if (!preserveCustomIngredients) {
      setIngredients(freshDefaults)
      return {
        restored: freshDefaults.length,
        preserved: 0,
      }
    }

    const customIngredients = ingredients
      .filter((ingredient) => ingredient.system !== true)
      .map((ingredient) => ({
        ...ingredient,
        system: false,
      }))

    setIngredients([...freshDefaults, ...customIngredients])

    return {
      restored: freshDefaults.length,
      preserved: customIngredients.length,
    }
  }

  function exportData() {
    const backup = {
      application: 'FTConfeção',
      version: '2.0',
      exportedAt: new Date().toISOString(),
      ingredients,
      recipes,
      valences,
      production,
    }

    const fileContent = JSON.stringify(backup, null, 2)

    const blob = new Blob([fileContent], {
      type: 'application/json;charset=utf-8',
    })

    const fileUrl = URL.createObjectURL(blob)
    const downloadLink = document.createElement('a')

    downloadLink.href = fileUrl
    downloadLink.download = createBackupFilename()

    document.body.appendChild(downloadLink)
    downloadLink.click()
    downloadLink.remove()

    URL.revokeObjectURL(fileUrl)

    return {
      ingredients: ingredients.length,
      recipes: recipes.length,
      valences: valences.length,
      production: production.length,
    }
  }

  async function importData(file) {
    if (!file) {
      throw new Error(
        'Não foi selecionado nenhum ficheiro.',
      )
    }

    if (!file.name.toLowerCase().endsWith('.json')) {
      throw new Error(
        'Selecione um ficheiro de backup no formato JSON.',
      )
    }

    let parsedData

    try {
      const fileContent = await file.text()
      parsedData = JSON.parse(fileContent)
    } catch {
      throw new Error(
        'Não foi possível ler o ficheiro. Confirme se é um backup válido do FTConfeção.',
      )
    }

    validateBackupData(parsedData)

    const importedProduction = Array.isArray(
      parsedData.production,
    )
      ? parsedData.production
      : []

    setIngredients(parsedData.ingredients)
    setRecipes(parsedData.recipes)
    setValences(parsedData.valences)
    setProduction(importedProduction)

    return {
      ingredients: parsedData.ingredients.length,
      recipes: parsedData.recipes.length,
      valences: parsedData.valences.length,
      production: importedProduction.length,
      exportedAt: parsedData.exportedAt || null,
    }
  }

  const value = useMemo(
    () => ({
      ingredients,
      setIngredients,
      recipes,
      setRecipes,
      valences,
      setValences,
      production,
      setProduction,
      exportData,
      importData,
      restoreDefaultIngredients,
      cloudStatus,
      cloudError,
      refreshRecipesFromCloud,
    }),
    [
      ingredients,
      recipes,
      valences,
      production,
      cloudStatus,
      cloudError,
    ],
  )

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)

  if (!context) {
    throw new Error(
      'useApp deve ser usado dentro de AppProvider',
    )
  }

  return context
}