import { BookOpen, CookingPot, Euro, Users } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import { useApp } from '../context/AppContext'
import { euro, productionByValence, recipeTotals } from '../utils/calculations'

export default function Dashboard() {
  const { recipes, ingredients, valences, production } = useApp()
  const activeUsers = valences.filter(v => v.active).reduce((s, v) => s + Number(v.users || 0), 0)
  const averageCost = recipes.length ? recipes.reduce((s, r) => s + recipeTotals(r).costPerDose, 0) / recipes.length : 0
  const referenceRecipe = recipes[0]
  const planned = referenceRecipe ? productionByValence(referenceRecipe, valences) : []
  const plannedKg = planned.reduce((s, v) => s + v.totalKg, 0)

  const cards = [
    ['Ingredientes', ingredients.length, BookOpen],
    ['Fichas técnicas', recipes.length, CookingPot],
    ['Utentes ativos', activeUsers, Users],
    ['Custo médio/dose', euro(averageCost), Euro],
  ]

  return <>
    <PageHeader title="Dashboard" description="Visão rápida da atividade e do planeamento da cozinha." />
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(([label, value, Icon]) => <div key={label} className="card p-5"><div className="mb-4 inline-flex rounded-xl bg-emerald-50 p-2 text-emerald-700"><Icon size={22}/></div><p className="text-sm text-slate-500">{label}</p><p className="mt-1 text-2xl font-bold text-slate-900">{value}</p></div>)}
    </div>
    <div className="mt-6 grid gap-6 xl:grid-cols-2">
      <section className="card p-6"><h3 className="font-bold text-emerald-950">Planeamento atual</h3><p className="mt-2 text-sm text-slate-600">Com base na primeira ficha técnica e nas valências ativas.</p><div className="mt-5 grid grid-cols-2 gap-4"><div className="rounded-xl bg-emerald-50 p-4"><p className="text-sm text-slate-500">Produção prevista</p><p className="text-xl font-bold">{plannedKg.toFixed(2)} kg</p></div><div className="rounded-xl bg-emerald-50 p-4"><p className="text-sm text-slate-500">Registos de produção</p><p className="text-xl font-bold">{production.length}</p></div></div></section>
      <section className="card p-6"><h3 className="font-bold text-emerald-950">Próximos passos</h3><ol className="mt-4 space-y-3 text-sm text-slate-700"><li>1. Atualizar preços e fatores de correção dos ingredientes.</li><li>2. Criar as fichas técnicas mais utilizadas.</li><li>3. Confirmar utentes e capitações de cada valência.</li><li>4. Registar diariamente produção, sobras e desperdício.</li></ol></section>
    </div>
  </>
}
