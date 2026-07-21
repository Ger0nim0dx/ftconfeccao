import {
  ArrowLeft,
  Printer,
} from 'lucide-react'
import {
  Link,
  useParams,
} from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import PrintFooter from '../components/print/PrintFooter'
import PrintHeader from '../components/print/PrintHeader'
import PrintIngredients from '../components/print/PrintIngredients'
import PrintPreparation from '../components/print/PrintPreparation'
import PrintRecipeInfo from '../components/print/PrintRecipeInfo'
import { useApp } from '../context/AppContext'

export default function RecipePrint() {
  const { id } = useParams()
  const { recipes } = useApp()

  const recipe = recipes.find(
    (currentRecipe) => currentRecipe.id === id,
  )

  if (!recipe) {
    return (
      <section className="card p-8">
        <p className="font-semibold text-slate-800">
          Ficha técnica não encontrada.
        </p>

        <Link
          className="btn-primary mt-4"
          to="/fichas-tecnicas"
        >
          Voltar à lista
        </Link>
      </section>
    )
  }

  return (
    <>
      <div className="no-print">
        <PageHeader
          title="Ficha pronta para impressão"
          description="Confirme os dados e utilize o botão Imprimir para guardar ou imprimir o documento em A4."
          action={
            <div className="flex flex-wrap gap-2">
              <Link
                className="btn-secondary"
                to={`/fichas-tecnicas/${id}`}
              >
                <ArrowLeft size={18} />
                Editar
              </Link>

              <button
                type="button"
                className="btn-primary"
                onClick={() => window.print()}
              >
                <Printer size={18} />
                Imprimir
              </button>
            </div>
          }
        />
      </div>

      <article className="print-sheet mx-auto max-w-[210mm] bg-white p-8 text-slate-900 shadow-sm">
        <PrintHeader recipe={recipe} />

        <PrintRecipeInfo recipe={recipe} />

        <PrintIngredients recipe={recipe} />

        <PrintPreparation recipe={recipe} />

        <PrintFooter recipe={recipe} />
      </article>
    </>
  )
}