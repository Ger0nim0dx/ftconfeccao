import PageHeader from '../components/PageHeader'
import { useApp } from '../context/AppContext'
import { euro, productionByValence } from '../utils/calculations'

export default function Valences() {
  const { valences, setValences, recipes } = useApp()
  const update = (id,key,value) => setValences(valences.map(v=>v.id===id?{...v,[key]:value}:v))
  const recipe = recipes[0]
  const plan = recipe ? productionByValence(recipe,valences) : []
  return <>
    <PageHeader title="Valências" description="Definição do número de utentes e das capitações por resposta social." />
    <div className="table-wrap"><table><thead><tr><th>Valência</th><th>Ativa</th><th>N.º utentes</th><th>Capitação base (%)</th><th>Peso/dose</th><th>Produção</th><th>Custo total</th></tr></thead><tbody>{valences.map(v=>{const p=plan.find(x=>x.id===v.id);return <tr key={v.id}><td><input className="field" value={v.name} onChange={e=>update(v.id,'name',e.target.value)}/></td><td><input type="checkbox" checked={v.active} onChange={e=>update(v.id,'active',e.target.checked)}/></td><td><input className="field" type="number" value={v.users} onChange={e=>update(v.id,'users',e.target.value)}/></td><td><input className="field" type="number" value={v.percentage} onChange={e=>update(v.id,'percentage',e.target.value)}/></td><td>{p ? `${p.weightPerDose.toFixed(0)} g` : '—'}</td><td>{p ? `${p.totalKg.toFixed(2)} kg` : '—'}</td><td>{p ? euro(p.totalCost) : '—'}</td></tr>})}</tbody></table></div>
  </>
}
