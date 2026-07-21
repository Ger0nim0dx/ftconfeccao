import { Printer } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import { useApp } from '../context/AppContext'
import { euro, ingredientTotals, productionByValence, recipeTotals } from '../utils/calculations'

export default function Reports() {
  const { recipes, valences } = useApp()
  const recipe = recipes[0]
  if (!recipe) return <p>Crie primeiro uma ficha técnica.</p>
  const totals=recipeTotals(recipe)
  const plan=productionByValence(recipe,valences)
  return <>
    <PageHeader title="Relatórios" description="Ficha técnica e mapa de produção prontos para impressão." action={<button className="btn-primary no-print" onClick={()=>window.print()}><Printer size={18}/>Imprimir</button>} />
    <section className="card p-6"><div className="flex flex-col gap-2 border-b border-slate-200 pb-5 md:flex-row md:items-end md:justify-between"><div><p className="text-sm text-slate-500">{recipe.code}</p><h3 className="text-2xl font-bold text-emerald-950">{recipe.name}</h3><p className="text-slate-600">{recipe.category}</p></div><div className="text-sm"><p><b>Doses base:</b> {recipe.doses}</p><p><b>Peso/dose:</b> {recipe.weightPerDose} g</p><p><b>Custo/dose:</b> {euro(totals.costPerDose)}</p></div></div>
      <h4 className="mt-6 font-bold">Ingredientes</h4><div className="table-wrap mt-3"><table><thead><tr><th>Ingrediente</th><th>Capitação</th><th>Qtd. líquida</th><th>Qtd. bruta</th><th>Custo</th></tr></thead><tbody>{recipe.ingredients.map(i=>{const t=ingredientTotals(i,recipe.doses);return <tr key={i.id}><td>{i.name}</td><td>{i.capitation} {i.unit}</td><td>{t.liquidQuantity.toFixed(3)}</td><td>{t.grossQuantity.toFixed(3)}</td><td>{euro(t.cost)}</td></tr>})}</tbody></table></div>
      <h4 className="mt-6 font-bold">Produção por valência</h4><div className="table-wrap mt-3"><table><thead><tr><th>Valência</th><th>Utentes</th><th>Capitação</th><th>Produção</th><th>Custo</th></tr></thead><tbody>{plan.map(v=><tr key={v.id}><td>{v.name}</td><td>{v.users}</td><td>{v.percentage}%</td><td>{v.totalKg.toFixed(2)} kg</td><td>{euro(v.totalCost)}</td></tr>)}</tbody></table></div>
      <h4 className="mt-6 font-bold">Modo de preparação</h4><p className="mt-2 whitespace-pre-line text-slate-700">{recipe.method}</p>
    </section>
  </>
}
