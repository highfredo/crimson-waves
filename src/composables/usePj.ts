import {create, all} from 'mathjs'

const counters = {
  vida: "resistencia + 10",
  aguante: "fuerza + 10",
}
// Las habilidades si pueden tener formulas
// Indican lo bueno que eres en algo
const skills = {
  atletismo: "atletismo",
  supervivencia: "supervivencia + percepcion",
}

const math = create(all);

// Preprocesa: reemplaza "XdY" por un símbolo temporal que mathjs no intente evaluar
function preprocess(expr) {
  return expr.replace(/(\d+)d(\d+)/g, (_, n, faces) => `dice(${n},${faces})`);
}

// Evalúa solo la parte matemática
function evaluate(expr, scope = {}) {
  const pre = preprocess(expr);
  const node = math.parse(pre);

  const transformed = node.transform(n => {
    if (n.isFunctionNode && n.fn.name === 'dice') return n;

    // si es símbolo definido en scope
    if (n.isSymbolNode && scope[n.name] !== undefined) {
      return math.parse(preprocess(scope[n.name].toString()));
    }

    try {
      const val = n.evaluate(scope);
      if (typeof val === 'number') return new math.ConstantNode(val);
    } catch {
      return n;
    }

    return n;
  });

  const simplified = math.simplify(transformed);

  // Recorrer el árbol para separar numéricos y dados
  let numericSum = 0;
  const diceCounts = {};

  function collect(n) {
    if (n.isOperatorNode && n.op === '+') {
      n.args.forEach(collect);
    } else if (n.isFunctionNode && n.fn.name === 'dice') {
      const [count, faces] = n.args.map(a => a.value);
      diceCounts[faces] = (diceCounts[faces] || 0) + count;
    } else if (n.isConstantNode) {
      numericSum += n.value;
    } /*else {
      // por si queda algo raro, lo sumamos tal cual al numérico
      try {
      numericSum += n.evaluate(scope);
      } catch {
        console.error('No se pudo evaluar:', n.toString());
        // ignoramos
      }
    }*/
  }

  collect(simplified);

  // reconstruir la expresión
  const parts = [];
  if (numericSum !== 0) parts.push(numericSum.toString());
  for (const [faces, count] of Object.entries(diceCounts)) {
    parts.push(`${count}d${faces}`);
  }

  return parts.join('+');
}


console.log(evaluate("3+4+2d4"));   // "7+2d4"
console.log(evaluate("10-3+1d20")); // "7+1d20"
console.log(evaluate("2*(3+1d6)")); // "2*(3+1d6)"



const getModifiers = (statName: string, modifiers) => {
  const relevantModifiers = []
  for(const mod of modifiers) {
    if(mod.effects[statName]) {
      relevantModifiers.push(mod.effects[statName])
    }
  }

  return relevantModifiers.join('')
}

export const usePj = (stats, modifiers) => {

  const evaluated_counters = Object.fromEntries(
    Object.entries(counters).map(([key, _formula]) => {
      const mod = getModifiers(key, modifiers)
      const formula = mod ? `(${_formula})+(${mod})` : _formula
      const max = evaluate(formula, stats)
      const current = stats[`${key}_actual`] ?? max
      return [key, {max, current}]
    })
  )

  const evaluated_skills = Object.fromEntries(
    Object.entries(skills).map(([key, _formula]) => {
      const mod = getModifiers(key, modifiers)
      const formula = mod ? `(${_formula})+(${mod})` : _formula
      console.log(formula)
      return [key, evaluate(formula, stats)]
    })
  )

  return {
    counters: evaluated_counters,
    skills: evaluated_skills,
  }
}
