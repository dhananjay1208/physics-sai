import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react'
import { modernBank, modernChapters, modernLabs, modernReferences } from '../data/modern/index.js'
import { recordModernChoice } from '../lib/modern-revision.js'
import { useLocalProgress } from '../hooks/useLocalProgress.js'
import QuestionDiagram from '../components/modern/QuestionDiagram.jsx'
import DiagramExperiment from '../components/modern/DiagramExperiment.jsx'

const levels = ['All', 'NEET', 'JEE Main']
const letters = 'ABCD'
const storageKey = chapter => 'sai-physics-modern-chapter-v1:' + chapter

function freshPractice(questions) {
  return { currentId: questions[0].id, level: 'All', diagrams: false, answers: {} }
}

function readPractice(chapter, questions) {
  const fresh = freshPractice(questions)
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey(chapter)))
    if (!saved || typeof saved !== 'object') return fresh
    const answers = {}
    for (const q of questions) {
      const entry = saved.answers?.[q.id]
      if (Number.isInteger(entry?.pick) && entry.pick >= 0 && entry.pick < q.options.length) {
        answers[q.id] = { pick: entry.pick, hasClue: entry.hasClue === true }
      }
    }
    return {
      currentId: questions.some(q => q.id === saved.currentId) ? saved.currentId : fresh.currentId,
      level: levels.includes(saved.level) ? saved.level : 'All',
      diagrams: saved.diagrams === true,
      answers
    }
  } catch {
    return fresh
  }
}

function matches(q, level, diagrams) {
  return (level === 'All' || q.level === level) && (!diagrams || !!q.visual)
}

function Practice({ info, questions }) {
  const [practice, setPractice] = useState(() => readPractice(info.code, questions))
  const [draft, setDraft] = useState(null)
  const [restartOpen, setRestartOpen] = useState(false)
  const [saveFailed, setSaveFailed] = useState(false)
  const [labLaunch, setLabLaunch] = useState({ id: null, count: 0 })
  const { recordAttempt } = useLocalProgress()
  const questionBox = useRef(null)
  const experimentBox = useRef(null)
  const filtered = questions.filter(q => matches(q, practice.level, practice.diagrams))
  const q = filtered.find(item => item.id === practice.currentId) || filtered[0]
  const currentIndex = filtered.indexOf(q)
  const entry = practice.answers[q?.id]
  const answered = !!entry
  const attempted = Object.keys(practice.answers).length
  const diagramQuestions = questions.filter(item => modernLabs[item.id])
  const source = q && modernReferences[q.source]
  const reference = source && { title: source.title + ' · ' + q.section, url: source.url + (q.page ? '#page=' + q.page : '') }

  useEffect(() => { window.scrollTo(0, 0) }, [info.code])

  function save(next) {
    setPractice(next)
    try {
      localStorage.setItem(storageKey(info.code), JSON.stringify(next))
      setSaveFailed(false)
    } catch {
      setSaveFailed(true)
    }
  }

  function selectQuestion(id, moveFocus = false) {
    setDraft(null)
    setLabLaunch({ id: null, count: 0 })
    save({ ...practice, currentId: id })
    if (moveFocus) requestAnimationFrame(() => questionBox.current?.focus())
  }

  function filter(level, diagrams) {
    const candidates = questions.filter(item => matches(item, level, diagrams))
    const currentId = candidates.some(item => item.id === practice.currentId)
      ? practice.currentId : candidates[0]?.id || practice.currentId
    setDraft(null)
    setLabLaunch({ id: null, count: 0 })
    save({ ...practice, currentId, level, diagrams })
  }

  function openExperiment(item) {
    const level = practice.level === item.level ? item.level : 'All'
    setDraft(null)
    setLabLaunch(last => ({ id: item.id, count: last.count + 1 }))
    save({ ...practice, currentId: item.id, level, diagrams: true })
    requestAnimationFrame(() => {
      experimentBox.current?.scrollIntoView({ block: 'start' })
      experimentBox.current?.querySelector('summary')?.focus({ preventScroll: true })
    })
  }

  function checkAnswer(event) {
    event.preventDefault()
    if (answered || draft === null) return
    const hasClue = recordModernChoice(q.id, draft)
    const answers = { ...practice.answers, [q.id]: { pick: draft, hasClue } }
    save({ ...practice, answers })
    recordAttempt('modern-' + info.code, draft === q.answer)
  }

  function retry() {
    const answers = { ...practice.answers }
    delete answers[q.id]
    setDraft(null)
    save({ ...practice, answers })
    requestAnimationFrame(() => questionBox.current?.focus())
  }

  function restart() {
    setDraft(null)
    setRestartOpen(false)
    setLabLaunch({ id: null, count: 0 })
    save(freshPractice(questions))
    requestAnimationFrame(() => questionBox.current?.focus())
  }

  return (
    <div className="container-page max-w-4xl">
      <Link to="/?browse=chapters" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700">
        <ArrowLeft size={16} aria-hidden="true" /> All chapters
      </Link>
      <header className="card mb-5 border-0 bg-gradient-to-br from-brand-600 to-brand-800 p-5 text-white sm:p-7">
        <h1 className="text-3xl font-extrabold text-white">{info.name}</h1>
        <p className="mt-2 text-brand-50">{info.blurb}</p>
        <p className="mt-4 text-sm font-semibold">{questions.length} original NEET and JEE Main questions</p>
        <details className="mt-3">
          <summary className="cursor-pointer font-semibold underline underline-offset-4">Explore {diagramQuestions.length} diagram experiments</summary>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {diagramQuestions.map(item => (
              <button key={item.id} type="button" data-open-lab={item.id} onClick={() => openExperiment(item)}
                className="rounded-xl border border-white/50 bg-white/10 px-3 py-2 text-left text-sm font-semibold hover:bg-white/20">
                {item.topic} <span className="ml-1 text-xs font-normal">{item.id} · {item.level}</span>
              </button>
            ))}
          </div>
        </details>
      </header>

      <section aria-label="Choose chapter practice" className="card mb-5 p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="block text-sm font-semibold">
            Exam level
            <select value={practice.level} onChange={e => filter(e.target.value, practice.diagrams)}
              className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-2 py-2">
              {levels.map(level => <option key={level} value={level}>{level === 'All' ? 'Both exams' : level}</option>)}
            </select>
          </label>
          <label className="block text-sm font-semibold">
            Question type
            <select value={practice.diagrams ? 'diagrams' : 'all'} onChange={e => filter(practice.level, e.target.value === 'diagrams')}
              className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-2 py-2">
              <option value="all">All questions</option>
              <option value="diagrams">Diagram questions</option>
            </select>
          </label>
          <label className="block min-w-0 text-sm font-semibold">
            Question
            <select value={q?.id || ''} disabled={!q} onChange={e => selectQuestion(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-2 py-2">
              {!q && <option value="">No matching questions</option>}
              {filtered.map(item => (
                <option key={item.id} value={item.id}>{item.id} · {item.level}{item.visual ? ' · Diagram' : ''}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
          <span>{attempted} of {questions.length} answered this pass</span>
          {attempted > 0 && <button type="button" className="font-semibold text-brand-700 underline" onClick={() => setRestartOpen(!restartOpen)} aria-expanded={restartOpen}>Restart chapter practice</button>}
        </div>
        {restartOpen && <div className="mt-3 rounded-lg bg-slate-50 p-3 text-sm">
          <p>Start a new pass with blank answers? Your overall scores and clue history carry forward.</p>
          <div className="mt-2 flex gap-2">
            <button type="button" className="btn-ghost" onClick={() => setRestartOpen(false)}>Keep practising</button>
            <button type="button" className="btn-primary" onClick={restart}>Start a new pass</button>
          </div>
        </div>}
        {saveFailed && <p role="status" className="mt-2 text-sm text-amber-800">This browser can keep your chapter answers only until you leave the page.</p>}
      </section>

      {!q ? <p role="status" className="card p-5">Select both exams or all questions to see more practice.</p> :
        <article key={q.id} className="card p-4 sm:p-6" aria-label={'Question ' + q.id} data-question-id={q.id}>
          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600">
            <span className="chip">{q.level}</span>
            <span>{q.id} · Question {currentIndex + 1} of {filtered.length}</span>
          </div>
          <h2 id="modern-question" ref={questionBox} tabIndex={-1} className="scroll-mt-20 whitespace-pre-line text-lg font-bold leading-relaxed">{q.stem}</h2>
          {q.visual && <QuestionDiagram question={q} answered={answered} />}
          <form onSubmit={checkAnswer} className="mt-4">
            {!answered && <details className="mb-3 rounded-lg bg-amber-50 p-3 text-sm">
              <summary className="cursor-pointer font-semibold text-amber-900">Give me a hint</summary>
              <p className="mt-2">{q.hint}</p>
            </details>}
            <fieldset aria-labelledby="modern-question" className="space-y-2" disabled={answered}>
              {q.options.map((option, i) => {
                const highlight = answered && i === q.answer ? 'border-green-600 bg-green-50' :
                  answered && i === entry.pick ? 'border-amber-600 bg-amber-50' :
                  draft === i ? 'border-brand-500 bg-brand-50' : 'border-slate-200 bg-white'
                return (
                  <label key={i} className={'flex items-start gap-3 rounded-xl border p-3 ' + highlight + (answered ? '' : ' cursor-pointer')}>
                    <input name="modern-answer" type="radio" value={i} checked={(answered ? entry.pick : draft) === i}
                      onChange={() => setDraft(i)} className="mt-1 accent-brand-700" />
                    <span><b>{letters[i]}.</b> {option}
                      {answered && i === q.answer && <small className="ml-2 font-bold text-green-800">Correct answer</small>}
                      {answered && i === entry.pick && i !== q.answer && <small className="ml-2 font-bold text-amber-900">Your choice</small>}
                    </span>
                  </label>
                )
              })}
            </fieldset>
            {!answered && <button type="submit" disabled={draft === null} className="btn-primary mt-4">Check answer</button>}
          </form>
          {answered && <section aria-label="Worked answer" className="mt-5 space-y-4 border-t border-slate-200 pt-4">
            <p role="status" className="font-bold">{entry.pick === q.answer ? 'Correct.' : 'Review your answer.'} Answer {letters[q.answer]} · {q.options[q.answer]}</p>
            {entry.pick !== q.answer && <div><h3 className="font-bold">What your choice missed</h3><p>{q.miss[entry.pick]}</p></div>}
            <div>
              <h3 className="font-bold">Worked solution · {q.topic}</h3>
              <ol className="mt-2 list-decimal space-y-2 pl-5">{q.steps.map((step, i) => <li key={i}>{step}</li>)}</ol>
            </div>
            <div className="rounded-lg bg-brand-50 p-3"><h3 className="font-bold">Spot it next time</h3><p>{q.transfer}</p></div>
            {reference && <a href={reference.url} target="_blank" rel="noopener noreferrer" className="block text-sm font-semibold text-brand-700 underline">{reference.title}</a>}
            <div className="flex flex-wrap gap-3">
              {entry.hasClue && <Link to="/?practice=clues" className="btn-primary">Open clue revision</Link>}
              <button type="button" onClick={retry} className="btn-ghost"><RotateCcw size={15} aria-hidden="true" /> Try this question again</button>
            </div>
          </section>}
          {modernLabs[q.id] && <div ref={experimentBox} className="scroll-mt-20">
            <DiagramExperiment key={labLaunch.count} initiallyOpen={labLaunch.id === q.id}
              question={q} lab={modernLabs[q.id]} reference={reference} onEvidence={recordModernChoice} />
          </div>}
          <nav aria-label="Chapter questions" className="mt-5 flex flex-wrap justify-between gap-2 border-t border-slate-200 pt-4">
            <button type="button" className="btn-ghost" disabled={currentIndex === 0} onClick={() => selectQuestion(filtered[currentIndex-1].id, true)}>
              <ArrowLeft size={15} aria-hidden="true" /> Previous question
            </button>
            {currentIndex < filtered.length - 1 ?
              <button type="button" className="btn-ghost" onClick={() => selectQuestion(filtered[currentIndex+1].id, true)}>Next question <ArrowRight size={15} aria-hidden="true" /></button> :
              <Link to="/?browse=chapters" className="btn-ghost">All chapters <ArrowRight size={15} aria-hidden="true" /></Link>}
          </nav>
        </article>}
    </div>
  )
}

export default function ModernPhysicsChapter({ chapter }) {
  const info = modernChapters.find(item => item.code === chapter)
  if (!info) return null
  return <Practice key={chapter} info={info} questions={modernBank.filter(q => q.chapter === chapter)} />
}
