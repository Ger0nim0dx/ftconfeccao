import { supabase } from './supabase'

const TABLE_NAME = 'recipes'

export async function fetchCloudRecipes() {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('id, data, created_at')
    .order('created_at', { ascending: true })

  if (error) {
    throw new Error(
      `Não foi possível carregar as fichas da cloud: ${error.message}`,
    )
  }

  return (data || [])
    .map((row) => {
      if (!row.data || typeof row.data !== 'object') {
        return null
      }

      return {
        ...row.data,
        id: row.id,
      }
    })
    .filter(Boolean)
}

export async function saveCloudRecipe(recipe) {
  if (!recipe?.id) {
    throw new Error(
      'Não é possível guardar uma ficha sem identificador.',
    )
  }

  const recipeData = {
    ...recipe,
    id: recipe.id,
    updatedAt:
      recipe.updatedAt || new Date().toISOString(),
  }

  const { error } = await supabase
    .from(TABLE_NAME)
    .upsert(
      {
        id: recipe.id,
        data: recipeData,
      },
      {
        onConflict: 'id',
      },
    )

  if (error) {
    throw new Error(
      `Não foi possível guardar a ficha na cloud: ${error.message}`,
    )
  }

  return recipeData
}

export async function saveAllCloudRecipes(recipes) {
  if (!Array.isArray(recipes)) {
    throw new Error(
      'A lista de fichas técnicas não é válida.',
    )
  }

  if (recipes.length === 0) {
    return []
  }

  const rows = recipes.map((recipe) => ({
    id: recipe.id,
    data: {
      ...recipe,
      id: recipe.id,
    },
  }))

  const { error } = await supabase
    .from(TABLE_NAME)
    .upsert(rows, {
      onConflict: 'id',
    })

  if (error) {
    throw new Error(
      `Não foi possível enviar as fichas para a cloud: ${error.message}`,
    )
  }

  return recipes
}

export async function deleteCloudRecipe(recipeId) {
  if (!recipeId) {
    throw new Error(
      'Não foi indicado o identificador da ficha.',
    )
  }

  const { error } = await supabase
    .from(TABLE_NAME)
    .delete()
    .eq('id', recipeId)

  if (error) {
    throw new Error(
      `Não foi possível eliminar a ficha da cloud: ${error.message}`,
    )
  }
}