import { Plus, Trash2 } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import { useApp } from '../context/AppContext'
import { euro, ingredientTotals, recipeTotals } from '../utils/calculations'

export default function Recipes() {
  const { recipes, setRecipes } = useApp()
  const recipe = recipes[0]
  if (!recipe) return <button className="btn-primary" onClick={()=>setRecipes([{ id: crypto.randomUUID(), name:'Nova receita', code:'', category:'Prato principal', doses:50, weightPerDose:300, ingredients:[]}])}>Criar primeira ficha</button>
  const updateRecipe = (key, value) => setRecipes(recipes.map((r,i)=>i===0?{...r,[key]:value}:r))
  const updateIngredient = (id,key,value) => updateRecipe('ingredients', recipe.ingredients.map(i=>i.id===id?{...i,[key]:value}:i))
  const addIngredient = () => updateRecipe('ingredients',[...recipe.ingredients,{id:crypto.randomUUID(),name:'',unit:'kg',capitation:0,correctionFactor:1,unitPrice:0}])
  const totals = recipeTotals(recipe)
  return <>
    <PageHeader title="Ficha técnica" description="Primeira versão editável da ficha técnica de confeção." action={<button className="btn-primary" onClick={addIngredient}><Plus size={18}/>Adicionar ingrediente</button>} />
    <section className="card p-6"><div className="grid gap-4 md:grid-cols-4"><label>Designação<input className="field mt-1" value={recipe.name} onChange={e=>updateRecipe('name',e.target.value)}/></label><label>Código<input className="field mt-1" value={recipe.code} onChange={e=>updateRecipe('code',e.target.value)}/></label><label>N.º de doses<input className="field mt-1" type="number" value={recipe.doses} onChange={e=>updateRecipe('doses',e.target.value)}/></label><label>Peso por dose (g)<input className="field mt-1" type="number" value={recipe.weightPerDose} onChange={e=>updateRecipe('weightPerDose',e.target.value)}/></label></div></section>
    <div className="table-wrap mt-6"><table><thead><tr><th>Ingrediente</th><th>Un.</th><th>Capitação/dose</th><th>Qtd. líquida</th><th>FC</th><th>Qtd. bruta</th><th>Preço</th><th>Custo</th><th></th></tr></thead><tbody>
      {recipe.ingredients.map(i=>{const t=ingredientTotals(i,recipe.doses);return <tr key={i.id}><td><input className="field" value={i.name} onChange={e=>updateIngredient(i.id,'name',e.target.value)}/></td><td><select className="field" value={i.unit} onChange={e=>updateIngredient(i.id,'unit',e.target.value)}><option>kg</option><option>L</option><option>un</option></select></td><td><input className="field" type="number" step="0.001" value={i.capitation} onChange={e=>updateIngredient(i.id,'capitation',e.target.value)}/></td><td>{t.liquidQuantity.toFixed(3)}</td><td><input className="field" type="number" step="0.01" value={i.correctionFactor} onChange={e=>updateIngredient(i.id,'correctionFactor',e.target.value)}/></td><td>{t.grossQuantity.toFixed(3)}</td><td><input className="field" type="number" step="0.01" value={i.unitPrice} onChange={e=>updateIngredient(i.id,'unitPrice',e.target.value)}/></td><td>{euro(t.cost)}</td><td><button className="rounded-lg p-2 text-red-600 hover:bg-red-50" onClick={()=>updateRecipe('ingredients',recipe.ingredients.filter(x=>x.id!==i.id))}><Trash2 size={18}/></button></td></tr>})}
    </tbody></table></div>
    <div className="mt-6 grid gap-4 sm:grid-cols-2"><div className="card p-5"><p className="text-sm text-slate-500">Custo total</p><p className="text-2xl font-bold">{euro(totals.totalCost)}</p></div><div className="card p-5"><p className="text-sm text-slate-500">Custo por dose</p><p className="text-2xl font-bold">{euro(totals.costPerDose)}</p></div></div>
  </>
}
