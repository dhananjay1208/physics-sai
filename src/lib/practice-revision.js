import './clue-revision.js'
import bank from '../data/clue-revision.json'
import modern from '../data/modern/revision.json'

export const revision = window.SaiClueRevision.create({
  slug: 'sai-physics-chapters',
  clues: [...bank.clues, ...modern.clues],
  questions: [...bank.questions, ...modern.questions]
})
const mapped = new Map(bank.mappings.map(item => [item.stem, item]))

export function recordPhysicsChoice(question, pick) {
  const mapping = mapped.get(question.q)
  if (!mapping) return false
  const missClues = question.options.map(option => mapping.choices[option] ?? null)
  return Boolean(revision.record(mapping.id, pick, {
    stem: question.q, options: question.options, answer: question.answer, missClues,
    miss: missClues.map(clue => clue ? question.explanation : '')
  }))
}
