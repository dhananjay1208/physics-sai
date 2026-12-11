import { modernBank, modernLabs } from '../data/modern/index.js'
import modernRevision from '../data/modern/revision.json'
import { revision } from './practice-revision.js'

const items = new Map(modernBank.map(question => [question.id, question]))
for (const [id, lab] of Object.entries(modernLabs)) {
  lab.cases.forEach((setting, index) => {
    items.set(id + '.' + index, {
      ...setting,
      stem: lab.baseline + ' ' + setting.setting + '. ' + setting.prompt
    })
  })
  items.set(id + '.t', lab.twist)
}

export function recordModernChoice(id, pick) {
  const question = items.get(id)
  if (!question) return false
  return Boolean(revision.record(id, pick, { ...question, missClues: modernRevision.diagnostics[id] }))
}
