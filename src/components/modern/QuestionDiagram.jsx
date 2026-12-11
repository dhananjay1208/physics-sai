import { useState } from 'react'

export function DiagramFigure({ title, art, description, cue, controls }) {
  const [enlarged, setEnlarged] = useState(false)
  return (
    <figure className="my-3 min-w-0 rounded-xl border border-slate-200 bg-white p-3">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <strong className="text-sm">{title}</strong>
        <div className="flex flex-wrap gap-x-4">
          {controls}
          <button type="button" className="py-2 text-sm font-semibold text-brand-700 underline"
            aria-pressed={enlarged} onClick={() => setEnlarged(!enlarged)}>
            {enlarged ? 'Fit diagram' : 'Enlarge'}
          </button>
        </div>
      </div>
      <div className="max-w-full overflow-x-auto rounded-lg bg-[#fffefb] focus-visible:outline-brand-600"
        tabIndex={enlarged ? 0 : undefined} role={enlarged ? 'region' : undefined}
        aria-label={enlarged ? 'Enlarged diagram, scroll horizontally if needed' : undefined}>
        {/* These original vector drawings and their text are bundled with the chapter bank. */}
        <svg viewBox="0 0 440 230" role="img" aria-label={description}
          className={enlarged ? 'mx-auto block h-auto w-full min-w-[740px]' : 'mx-auto block h-auto w-full max-w-[520px]'}
          dangerouslySetInnerHTML={{ __html: art }} />
      </div>
      <figcaption className="mt-2 text-sm">
        {cue && <p className="mb-2 font-medium text-brand-800">{cue}</p>}
        <details><summary className="cursor-pointer text-slate-600 underline">Read the diagram in words</summary>
          <p className="mt-1 text-slate-700">{description}</p>
        </details>
      </figcaption>
    </figure>
  )
}

function QuestionFigure({ visual, answered }) {
  const [showHighlight, setShowHighlight] = useState(true)
  const marked = answered && showHighlight
  return (
    <DiagramFigure title={answered ? 'The visual clue' : 'Question diagram'}
      art={marked ? visual.marked : visual.plain}
      description={marked ? visual.alt + ' ' + visual.cue : visual.alt} cue={answered ? visual.cue : undefined}
      controls={answered && (
        <button type="button" className="py-2 text-sm font-semibold text-brand-700 underline"
          aria-pressed={showHighlight} onClick={() => setShowHighlight(!showHighlight)}>
          {showHighlight ? 'Hide highlight' : 'Show highlight'}
        </button>
      )} />
  )
}

export default function QuestionDiagram({ question, answered = false }) {
  if (!question.visual) return null
  return <QuestionFigure key={question.id} visual={question.visual} answered={answered} />
}
