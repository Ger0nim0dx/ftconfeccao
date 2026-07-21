import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'

const STORAGE_KEYS = {
  ingredients: 'ipss-ingredients',
  recipes: 'ipss-recipes',
  valences: 'ipss-valences',
  production: 'ipss-production',
}

const seedIngredients = [
  {
    id: crypto.randomUUID(),
    name: 'Batata',
    category: 'Hortícolas',
    unit: 'kg',
    unitPrice: 1.2,
    correctionFactor: 1.18,
  },
  {
    id: crypto.randomUUID(),
    name: 'Cenoura',
    category: 'Hortícolas',
    unit: 'kg',
    unitPrice: 1.3,
    correctionFactor: 1.12,
  },
  {
    id: crypto.randomUUID(),
    name: 'Cebola',
    category: 'Hortícolas',
    unit: 'kg',
    unitPrice: 1.1,
    correctionFactor: 1.1,
  },
  {
    id: crypto.randomUUID(),
    name: 'Pescada',
    category: 'Peixe',
    unit: 'kg',
    unitPrice: 7.2,
    correctionFactor: 1.15,
  },
  {
    id: crypto.randomUUID(),
    name: 'Azeite',
    category: 'Gorduras',
    unit: 'L',
    unitPrice: 7.5,
    correctionFactor: 1,
  },
]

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
  doses: 50,
  weightPerDose: 350,
  preparationTime: 25,
  cookingTime: 40,
  diets: ['Basal', 'Hipossódica'],
  texture: 'Normal',
  method:
    'Preparar e higienizar os ingredientes. Cozer a pescada e os hortícolas separadamente. Empratar segundo as capitações definidas e verificar a temperatura de serviço.',
  ingredients: [
    {
      id: crypto.randomUUID(),
      name: 'Pescada',
      unit: 'kg',
      capitation: 0.12,
      correctionFactor: 1.15,
      unitPrice: 7.2,
    },
    {
      id: crypto.randomUUID(),
      name: 'Batata',
      unit: 'kg',
      capitation: 0.15,
      correctionFactor: 1.18,
      unitPrice: 1.2,
    },
    {
      id: crypto.randomUUID(),
      name: 'Cenoura',
      unit: 'kg',
      capitation: 0.06,
      correctionFactor: 1.12,
      unitPrice: 1.3,
    },
    {
      id: crypto.randomUUID(),
      name: 'Azeite',
      unit: 'L',
      capitation: 0.008,
      correctionFactor: 1,
      unitPrice: 7.5,
    },
  ],
}

const AppContext = createContext(null)

function usePersistedState(key, initialValue) {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(key)

      return saved ? JSON.parse(saved) : initialValue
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
  const currentDate = new Date()
    .toISOString()
    .slice(0, 10)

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
  const [ingredients, setIngredients] =
    usePersistedState(
      STORAGE_KEYS.ingredients,
      seedIngredients,
    )

  const [recipes, setRecipes] = usePersistedState(
    STORAGE_KEYS.recipes,
    [sampleRecipe],
  )

  const [valences, setValences] =
    usePersistedState(
      STORAGE_KEYS.valences,
      defaultValences,
    )

  const [production, setProduction] =
    usePersistedState(
      STORAGE_KEYS.production,
      [],
    )

  function exportData() {
    const backup = {
      application: 'FTConfeção',
      version: '1.1',
      exportedAt: new Date().toISOString(),
      ingredients,
      recipes,
      valences,
      production,
    }

    const fileContent = JSON.stringify(
      backup,
      null,
      2,
    )

    const blob = new Blob([fileContent], {
      type: 'application/json;charset=utf-8',
    })

    const fileUrl = URL.createObjectURL(blob)
    const downloadLink =
      document.createElement('a')

    downloadLink.href = fileUrl
    downloadLink.download =
      createBackupFilename()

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

    if (
      !file.name
        .toLowerCase()
        .endsWith('.json')
    ) {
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
      ingredients:
        parsedData.ingredients.length,
      recipes: parsedData.recipes.length,
      valences: parsedData.valences.length,
      production:
        importedProduction.length,
      exportedAt:
        parsedData.exportedAt || null,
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
    }),
    [
      ingredients,
      recipes,
      valences,
      production,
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