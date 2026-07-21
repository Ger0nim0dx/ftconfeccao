export default function PrintRecipeInfo({ recipe }) {
    const preparationTime =
      Number(recipe.preparationTime) || 0
  
    const cookingTime = Number(recipe.cookingTime) || 0
  
    const totalTime = preparationTime + cookingTime
  
    const information = [
      {
        label: 'Número de doses',
        value: Number(recipe.doses) || 0,
      },
      {
        label: 'Peso por dose',
        value: `${Number(recipe.weightPerDose) || 0} g`,
      },
      {
        label: 'Preparação',
        value: `${preparationTime} min`,
      },
      {
        label: 'Confeção',
        value: `${cookingTime} min`,
      },
      {
        label: 'Tempo total',
        value: `${totalTime} min`,
      },
    ]
  
    return (
      <section className="mt-4 overflow-hidden rounded-lg border border-slate-300">
        <div className="grid grid-cols-5">
          {information.map((item, index) => (
            <div
              key={item.label}
              className={`p-3 text-center ${
                index < information.length - 1
                  ? 'border-r border-slate-300'
                  : ''
              }`}
            >
              <p className="text-[9px] font-bold uppercase tracking-wide text-slate-500">
                {item.label}
              </p>
  
              <p className="mt-1 text-base font-bold text-slate-950">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </section>
    )
  }