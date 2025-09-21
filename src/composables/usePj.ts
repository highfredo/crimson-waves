import {evaluate} from 'mathjs'

const counters = {
  vida: "resistencia + 10",
  aguante: "fuerza + 10",
}


// Las habilidades si pueden tener formulas
// Indican lo bueno que eres en algo
const skills = {
  atletismo: "atletismo + resistencia",
  supervivencia: "supervivencia + percepcion",
}

// const replace = (formula: string, context: any) => {
//   return formula.replace(/\$(\w+)/g, (_, attr) => context[attr] ?? 0)
// }

const getModifiers = (statName: string, modifiers) => {
  const relevantModifiers = []
  for(const mod of modifiers) {
    if(mod.effects[statName]) {
      relevantModifiers.push(mod.effects[statName])
    }
  }

  return relevantModifiers.join()
}

export const usePj = (stats, modifiers) => {

  const evaluated_counters = Object.fromEntries(
    Object.entries(counters).map(([key, _formula]) => {
      const mod = getModifiers(key, modifiers)
      const formula = mod ? `(${_formula})+(${mod})` : _formula
      // const max = evaluate(replace(formula, stats))
      const max = evaluate(formula, stats)
      const current = stats[`${key}_actual`] ?? max
      return [key, {max, current}]
    })
  )

  const evaluated_skills = Object.fromEntries(
    Object.entries(skills).map(([key, _formula]) => {
      const mod = getModifiers(key, modifiers)
      const formula = mod ? `(${_formula})+(${mod})` : _formula
      // return [key, evaluate(replace(formula, stats))]
      return [key, evaluate(formula, stats)]
    })
  )

  return {
    counters: evaluated_counters,
    skills: evaluated_skills,
  }
}
