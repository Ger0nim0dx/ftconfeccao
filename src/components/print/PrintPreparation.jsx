const availableDiets = [
    'Basal',
    'Hipossódica',
    'Diabética',
    'Hiperproteica',
    'Vegetariana',
    'Sem glúten',
    'Sem lactose',
  ]
  
  const availableTextures = [
    'Normal',
    'Mole',
    'Picada',
    'Triturada / Puré',
  ]
  
  function ChoiceItem({ selected, label }) {
    return (
      <div className="flex items-center gap-2 text-[10px] text-slate-800">
        <span className="flex h-4 w-4 shrink-0 items-center justify-center border border-slate-500 text-[10px] font-bold">
          {selected ? '✓' : ''}
        </span>
  
        <span className={selected ? 'font-bold' : ''}>
          {label}
        </span>
      </div>
    )
  }
  
  function formatPreparationText(value) {
    if (!value?.trim()) {
      return ['—']
    }
  
    return value
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean)
  }
  
  export default function PrintPreparation({ recipe }) {
    const selectedDiets = recipe.diets || []
  
    const preparationSteps = formatPreparationText(
      recipe.method,
    )
  
    return (
      <>
        <div className="mt-5 grid grid-cols-[1.1fr_0.9fr] gap-4">
          <section className="print-adequation-section rounded-lg border border-slate-300 p-4">
            <h2 className="text-sm font-extrabold uppercase tracking-wide text-slate-950">
              2. Adequação alimentar
            </h2>
  
            <div className="mt-4 grid grid-cols-2 gap-5">
              <div>
                <p className="mb-3 text-[9px] font-bold uppercase tracking-wide text-slate-500">
                  Dietas
                </p>
  
                <div className="grid grid-cols-2 gap-2">
                  {availableDiets.map((diet) => (
                    <ChoiceItem
                      key={diet}
                      label={diet}
                      selected={selectedDiets.includes(
                        diet,
                      )}
                    />
                  ))}
                </div>
              </div>
  
              <div>
                <p className="mb-3 text-[9px] font-bold uppercase tracking-wide text-slate-500">
                  Textura
                </p>
  
                <div className="space-y-2">
                  {availableTextures.map((texture) => (
                    <ChoiceItem
                      key={texture}
                      label={texture}
                      selected={
                        recipe.texture === texture
                      }
                    />
                  ))}
                </div>
              </div>
            </div>
          </section>
  
          <section className="print-observations-section rounded-lg border border-slate-300 p-4">
            <h2 className="text-sm font-extrabold uppercase tracking-wide text-slate-950">
              3. Observações
            </h2>
  
            <p className="mt-4 whitespace-pre-line text-[10px] leading-5 text-slate-800">
              {recipe.observations || '—'}
            </p>
          </section>
        </div>
  
        <section className="print-preparation-section mt-4 rounded-lg border border-slate-300 p-4">
          <h2 className="text-sm font-extrabold uppercase tracking-wide text-slate-950">
            4. Modo de preparação e confeção
          </h2>
  
          <div className="mt-4 space-y-3">
            {preparationSteps.map((step, index) => (
              <div
                key={`${step}-${index}`}
                className="print-preparation-step grid grid-cols-[24px_minmax(0,1fr)] gap-3"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full border border-slate-400 text-[10px] font-bold text-slate-800">
                  {index + 1}
                </span>
  
                <p className="pt-0.5 text-[10px] leading-5 text-slate-800">
                  {step}
                </p>
              </div>
            ))}
          </div>
        </section>
      </>
    )
  }