import { supabase } from './supabase'

const TABLE_NAME = 'ingredients'

function normalizeIngredient(ingredient) {
  if (!ingredient || typeof ingredient !== 'object') {
    return null
  }

  if (!ingredient.id) {
    return null
  }

  return {
    ...ingredient,
    id: String(ingredient.id),
    updatedAt:
      ingredient.updatedAt || new Date().toISOString(),
  }
}

export async function fetchCloudIngredients() {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('id, data, created_at, updated_at')
    .order('created_at', { ascending: true })

  if (error) {
    throw new Error(
      `Não foi possível carregar os ingredientes da cloud: ${error.message}`,
    )
  }

  return (data || [])
    .map((row) => {
      if (!row.data || typeof row.data !== 'object') {
        return null
      }

      return normalizeIngredient({
        ...row.data,
        id: row.id,
      })
    })
    .filter(Boolean)
}

export async function saveCloudIngredient(ingredient) {
  const ingredientData = normalizeIngredient(ingredient)

  if (!ingredientData) {
    throw new Error(
      'Não é possível guardar um ingrediente sem identificador.',
    )
  }

  const now = new Date().toISOString()

  const { error } = await supabase
    .from(TABLE_NAME)
    .upsert(
      {
        id: ingredientData.id,
        data: {
          ...ingredientData,
          updatedAt: now,
        },
        updated_at: now,
      },
      {
        onConflict: 'id',
      },
    )

  if (error) {
    throw new Error(
      `Não foi possível guardar o ingrediente na cloud: ${error.message}`,
    )
  }

  return {
    ...ingredientData,
    updatedAt: now,
  }
}

export async function saveAllCloudIngredients(ingredients) {
  if (!Array.isArray(ingredients)) {
    throw new Error(
      'A lista de ingredientes não é válida.',
    )
  }

  if (ingredients.length === 0) {
    return []
  }

  const now = new Date().toISOString()

  const rows = ingredients
    .map(normalizeIngredient)
    .filter(Boolean)
    .map((ingredient) => ({
      id: ingredient.id,
      data: {
        ...ingredient,
        updatedAt: ingredient.updatedAt || now,
      },
      updated_at: ingredient.updatedAt || now,
    }))

  if (rows.length === 0) {
    return []
  }

  const { error } = await supabase
    .from(TABLE_NAME)
    .upsert(rows, {
      onConflict: 'id',
    })

  if (error) {
    throw new Error(
      `Não foi possível enviar os ingredientes para a cloud: ${error.message}`,
    )
  }

  return ingredients
}

export async function deleteCloudIngredient(ingredientId) {
  if (!ingredientId) {
    throw new Error(
      'Não foi indicado o identificador do ingrediente.',
    )
  }

  const { error } = await supabase
    .from(TABLE_NAME)
    .delete()
    .eq('id', String(ingredientId))

  if (error) {
    throw new Error(
      `Não foi possível eliminar o ingrediente da cloud: ${error.message}`,
    )
  }
}