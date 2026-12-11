import './clue-revision.js'
import bank from '../data/clue-revision.json'

export const revision = window.SaiClueRevision.create({ slug: 'sai-physics-chapters', ...bank })
const mapped = new Map(bank.mappings.map(item => [item.stem, item]))

export function recordPhysicsChoice(question, pick) {
  const mapping = mapped.get(question.q)
  if (!mapping) return false
  const missClues = question.options.map(option => mapping.choices[option] ?? null)
  revision.record(mapping.id, pick, {
    stem: question.q, options: question.options, answer: question.answer, missClues,
    miss: missClues.map(clue => clue ? question.explanation : '')
  })
  return Boolean(missClues[pick]) && pick !== question.answer
}
