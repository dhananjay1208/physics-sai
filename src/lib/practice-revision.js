import './clue-revision.js'
import bank from '../data/clue-revision.json'
import modern from '../data/modern/revision.json'
import paperA from '../data/apma/revision-a.json'
import paperB from '../data/apma/revision-b.json'
import paperC from '../data/apma/revision-c.json'

const paperBanks = [paperA, paperB, paperC]
const paperDiagnostics = Object.assign({}, ...paperBanks.map(part => part.diagnostics))

export const revision = window.SaiClueRevision.create({
  slug: 'sai-physics-chapters',
  clues: [...bank.clues, ...modern.clues, ...paperBanks.flatMap(part => part.clues)],
  questions: [...bank.questions, ...modern.questions, ...paperBanks.flatMap(part => part.questions)]
})
const mapped = new Map(bank.mappings.map(item => [item.stem, item]))

export function recordPaperChoice(id, pick, question) {
  return Boolean(revision.record(id, pick, { ...question, missClues: paperDiagnostics[id] }))
}

export function recordPhysicsChoice(question, pick) {
  const mapping = mapped.get(question.q)
  if (!mapping) return false
  const missClues = question.options.map(option => mapping.choices[option] ?? null)
  return Boolean(revision.record(mapping.id, pick, {
    stem: question.q, options: question.options, answer: question.answer, missClues,
    miss: missClues.map(clue => clue ? question.explanation : '')
  }))
}
