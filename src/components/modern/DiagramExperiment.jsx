import { useId, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { DiagramFigure } from './QuestionDiagram.jsx'

const action = 'btn-primary text-sm'
const secondary = 'btn-ghost text-sm'
const linkStyle = 'inline-block py-2 text-sm font-semibold text-brand-700 underline'
const focusHeading = 'scroll-mt-24 font-bold'
const validPick = (pick, count) => Number.isInteger(pick) && pick >= 0 && pick < count
const labKey = id => 'sai_physics_diagram_lab_v1_' + id

function readProgress(id, lab) {
  const fresh = { active: null, runs: lab.cases.map(() => null), twist: null, clues: {} }
  try {
    const data = JSON.parse(localStorage.getItem(labKey(id)))
    if (!data) return fresh
    return {
      active: validPick(data.active, lab.cases.length) ? data.active : null,
      runs: lab.cases.map((c, i) => validPick(data.runs?.[i], c.options.length) ? data.runs[i] : null),
      twist: validPick(data.twist, lab.twist.options.length) ? data.twist : null,
      clues: Object.fromEntries([...lab.cases.keys(), 't'].filter(key => data.clues?.[key] === true)
        .map(key => [key, true]))
    }
  } catch {
    return fresh
  }
}

function Choices({ prompt, options, draft, setDraft, headingRef }) {
  const group = useId()
  return (
    <fieldset className="mb-3 min-w-0">
      <legend ref={headingRef} tabIndex={-1} className={focusHeading + ' mb-2 text-base'}>{prompt}</legend>
      <div className="grid gap-2">
        {options.map((option, i) => (
          <label key={i} className={'flex cursor-pointer items-start gap-3 rounded-xl border bg-white p-3 text-sm ' +
            (draft === i ? 'border-brand-600 ring-1 ring-brand-600' : 'border-slate-200')}>
            <input type="radio" className="mt-1 accent-brand-700" name={group}
              checked={draft === i} onChange={() => setDraft(i)} />
            <span>{option}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

const revisionLink = <Link to="/?practice=clues" className={linkStyle}>Open clue revision</Link>

function Experiment({ question, lab, onEvidence, reference, initiallyOpen }) {
  const [progress, setProgress] = useState(() => readProgress(question.id, lab))
  const [showTwist, setShowTwist] = useState(false)
  const [draft, setDraft] = useState(null)
  const [storageBlocked, setStorageBlocked] = useState(false)
  const [open, setOpen] = useState(initiallyOpen)
  const headingRef = useRef(null)
  const moveFocus = useRef(false)
  const { active, runs, twist, clues } = progress
  const variant = lab.cases[active]
  const prediction = runs[active]
  const tested = !!variant && validPick(prediction, variant.options.length)
  const follow = lab.twist
  const answered = validPick(twist, follow.options.length)

  useLayoutEffect(() => {
    if (moveFocus.current && headingRef.current) {
      headingRef.current.focus({ preventScroll: true })
      headingRef.current.scrollIntoView({ block: 'nearest' })
    }
    moveFocus.current = false
  }, [progress, showTwist])

  function update(change) {
    const latest = storageBlocked ? progress : readProgress(question.id, lab)
    const next = change(latest)
    try { localStorage.setItem(labKey(question.id), JSON.stringify(next)) }
    catch { setStorageBlocked(true) }
    setDraft(null)
    moveFocus.current = true
    setProgress(next)
  }

  function selectSetting(i) {
    if (i !== active) update(last => ({ ...last, active: i }))
  }

  function commitPrediction() {
    if (tested || !validPick(draft, variant.options.length)) return
    const flagged = onEvidence?.(question.id + '.' + active, draft)
    update(last => ({
      ...last, active, runs: last.runs.map((pick, i) => i === active ? draft : pick),
      clues: { ...last.clues, [active]: Boolean(flagged) }
    }))
  }

  function retryPrediction() {
    update(last => ({ ...last, active, runs: last.runs.map((pick, i) => i === active ? null : pick) }))
  }

  function commitFollowUp() {
    if (answered || !validPick(draft, follow.options.length)) return
    const flagged = onEvidence?.(question.id + '.t', draft)
    update(last => ({ ...last, active, twist: draft, clues: { ...last.clues, t: Boolean(flagged) } }))
  }

  function switchPage(nextIsTwist) {
    setDraft(null)
    moveFocus.current = true
    setShowTwist(nextIsTwist)
  }

  const original = <DiagramFigure title="Starting diagram" art={question.visual.plain} description={question.visual.alt} />
  const solved = answered && twist === follow.answer
  const worked = answered && (
    <div className="mt-3 space-y-2">
      <p><strong>Correct answer</strong> · {follow.options[follow.answer]}</p>
      <ol className="list-decimal space-y-1 pl-6">{follow.steps.map(step => <li key={step}>{step}</li>)}</ol>
      <h4 className="font-bold">Spot it next time</h4>
      <p>{follow.transfer}</p>
      {reference && <a className={linkStyle} href={reference.url} target="_blank" rel="noopener noreferrer">{reference.title}</a>}
    </div>
  )

  return (
    <section data-experiment={question.id} className="my-4 min-w-0 rounded-xl border border-brand-200 bg-brand-50/40 px-3 sm:px-4">
      <details open={open} onToggle={e => setOpen(e.currentTarget.open)}>
        <summary className="cursor-pointer py-3 font-semibold text-brand-800">Experiment with this diagram</summary>
        {open && <div className="min-w-0 space-y-3 border-t border-brand-100 py-4">
          {storageBlocked && <p role="status" className="text-sm text-amber-800">Your browser can keep this experiment for this visit only.</p>}
          {showTwist ? <>
            <button type="button" className={linkStyle} onClick={() => switchPage(false)}>← Back to experiment</button>
            <h3 className="text-sm font-bold text-brand-800">{follow.level} · One small twist</h3>
            {answered ? <>
              <p className="font-semibold">{follow.stem}</p>
              <h4 ref={headingRef} tabIndex={-1} className={focusHeading}>{solved ? 'Correct' : 'Look again'}</h4>
              <p><strong>Your choice</strong> · {follow.options[twist]}</p>
              {solved ? worked : <>
                <h4 className="font-bold">The clue you missed</h4>
                <p>{follow.miss[twist]}</p>
                <details><summary className={linkStyle + ' cursor-pointer'}>See the worked answer</summary>{worked}</details>
              </>}
              <div className="flex flex-wrap items-center gap-3">
                <button type="button" className={secondary} onClick={() => update(last => ({ ...last, twist: null }))}>
                  {solved ? 'Try the question again' : 'Try again'}
                </button>
                {clues.t && revisionLink}
              </div>
            </> : <>
              <Choices prompt={follow.stem} options={follow.options} draft={draft} setDraft={setDraft} headingRef={headingRef} />
              <button type="button" className={action} disabled={draft === null} onClick={commitFollowUp}>Check my answer</button>
            </>}
          </> : <>
            <p>{lab.baseline}</p>
            {!tested && original}
            <fieldset className="min-w-0">
              <legend className="mb-2 font-semibold">Change one thing · {lab.variable}</legend>
              <div className="flex flex-wrap gap-2">{lab.cases.map((c, i) => (
                <button type="button" data-setting={i} key={c.setting} aria-pressed={i === active}
                  className={i === active ? action : secondary} onClick={() => selectSetting(i)}>{c.setting}</button>
              ))}</div>
            </fieldset>
            {variant && (tested ? <>
              <h3 ref={headingRef} tabIndex={-1} className={focusHeading}>{prediction === variant.answer ? 'Your prediction fits' : 'Check your prediction'}</h3>
              <p>{variant.prompt}</p>
              <p><strong>Your prediction</strong> · {variant.options[prediction]}</p>
              <DiagramFigure key={active} title={'After the change · ' + variant.setting} art={variant.art} description={variant.alt} />
              <details><summary className="cursor-pointer text-sm font-semibold text-brand-700 underline">Compare with the starting diagram</summary>{original}</details>
              {prediction !== variant.answer && <><h4 className="font-bold">The clue you missed</h4><p>{variant.miss[prediction]}</p></>}
              <h4 className="font-bold">What happened</h4>
              <p><strong>{variant.options[variant.answer]}</strong></p><p>{variant.why}</p>
              <div className="flex flex-wrap items-center gap-3">
                <button type="button" className={action} onClick={() => switchPage(true)}>{answered ? 'Revisit' : 'Try'} the {follow.level} twist →</button>
                <button type="button" className={linkStyle} onClick={retryPrediction}>Predict again</button>
                {clues[active] && revisionLink}
              </div>
            </> : <>
              <Choices prompt={variant.prompt} options={variant.options} draft={draft} setDraft={setDraft} headingRef={headingRef} />
              <button type="button" className={action} disabled={draft === null} onClick={commitPrediction}>Test my prediction</button>
            </>)}
          </>}
        </div>}
      </details>
    </section>
  )
}

export default function DiagramExperiment({ question, lab, onEvidence, reference, initiallyOpen = false }) {
  if (!lab || !question.visual) return null
  return <Experiment key={question.id} {...{ question, lab, onEvidence, reference, initiallyOpen }} />
}
