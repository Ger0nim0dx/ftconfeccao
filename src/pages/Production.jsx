import { Plus } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import { useApp } from '../context/AppContext'

export default function Production() {
  const { production, setProduction, recipes } = useApp()
  const add = () => setProduction([{ id:crypto.randomUUID(), date:new Date().toISOString().slice(0,10), recipeId:recipes[0]?.id || '', planned:0, produced:0, served:0, leftoverKg:0, notes:'' }, ...production])
  const update = (id,key,value) => setProduction(production.map(p=>p.id===id?{...p,[key]:value}:p))
  return <>
    <PageHeader title="Produção" description="Registo diário de doses produzidas, servidas e sobrantes." action={<button className="btn-primary" onClick={add}><Plus size={18}/>Novo registo</button>} />
    <div className="table-wrap"><table><thead><tr><th>Data</th><th>Receita</th><th>Previstas</th><th>Produzidas</th><th>Servidas</th><th>Sobrantes</th><th>Sobra (kg)</th><th>Observações</th></tr></thead><tbody>{production.map(p=>{const leftovers=Math.max(Number(p.produced||0)-Number(p.served||0),0);return <tr key={p.id}><td><input className="field" type="date" value={p.date} onChange={e=>update(p.id,'date',e.target.value)}/></td><td><select className="field" value={p.recipeId} onChange={e=>update(p.id,'recipeId',e.target.value)}>{recipes.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}</select></td><td><input className="field" type="number" value={p.planned} onChange={e=>update(p.id,'planned',e.target.value)}/></td><td><input className="field" type="number" value={p.produced} onChange={e=>update(p.id,'produced',e.target.value)}/></td><td><input className="field" type="number" value={p.served} onChange={e=>update(p.id,'served',e.target.value)}/></td><td className="font-bold">{leftovers}</td><td><input className="field" type="number" step="0.01" value={p.leftoverKg} onChange={e=>update(p.id,'leftoverKg',e.target.value)}/></td><td><input className="field" value={p.notes} onChange={e=>update(p.id,'notes',e.target.value)}/></td></tr>})}</tbody></table></div>
  </>
}
