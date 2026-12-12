import template from './notebook.html?raw'
import runtime from './paper.js?raw'
import questions from './questions.json?raw'
import followups from './followups.json?raw'

function jsonScript(id, json) {
  return '<script type="application/json" id="' + id + '">' + json.replace(/</g, '\\u003c') + '</script>'
}

// Keep the paper's own diagram and notation styles inside its reading pane.
export const paperDocument = template.replace('<!-- notebook scripts -->', () => [
  jsonScript('solo-bank', followups),
  jsonScript('question-bank', questions),
  '<script>' + runtime.replace(/<\/script/gi, '<\\/script') + '</script>'
].join('\n'))
