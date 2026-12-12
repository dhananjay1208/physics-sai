import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { paperDocument } from '../data/apma/document.js'
import { recordPaperChoice, revision } from '../lib/practice-revision.js'
import { useLocalProgress } from '../hooks/useLocalProgress.js'

export default function ApmaPaper() {
  const [view, setView] = useState('paper')
  const panel = useRef(null)
  const frame = useRef(null)
  const { recordAttempt } = useLocalProgress()
  const connect = useCallback(element => {
    frame.current = element
    if (!element) return
    element.apma = {
      record(id, pick, question) {
        if (id.endsWith('.paper')) recordAttempt('apma-2026-12-06', pick === question.answer)
        return recordPaperChoice(id, pick, question)
      },
      hasMiss: revision.hasMiss,
      openRevision: () => setView('revision')
    }
  }, [recordAttempt])

  useEffect(() => {
    if (view === 'revision') {
      revision.mount(panel.current)
      const firstButton = panel.current.querySelector('button:not(:disabled)')
      if (firstButton) firstButton.focus()
      else panel.current.focus()
    }
  }, [view])

  function backToPaper() {
    setView('paper')
    requestAnimationFrame(() => frame.current?.contentWindow?.focus())
  }

  return (
    <main className="flex h-screen h-[100dvh] flex-col bg-slate-50">
      <nav aria-label="Paper navigation" className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-brand-700 sm:px-6">
        <Link to="/" className="flex items-center gap-1 py-1"><ArrowLeft size={16} /> Sai Physics</Link>
        {view === 'paper'
          ? <button type="button" className="btn-ghost text-sm" onClick={() => setView('revision')}>Clue revision</button>
          : <button type="button" className="btn-ghost text-sm" onClick={backToPaper}>Return to paper</button>}
      </nav>
      <iframe ref={connect} srcDoc={paperDocument} title="APMA Physics paper, 6 December 2026"
        className={view === 'paper' ? 'min-h-0 w-full flex-1 border-0' : 'hidden'} />
      {view === 'revision' && <section className="min-h-0 flex-1 overflow-auto">
        <div ref={panel} tabIndex={-1} aria-label="Physics clue revision" className="mx-auto max-w-3xl px-4" />
      </section>}
    </main>
  )
}
