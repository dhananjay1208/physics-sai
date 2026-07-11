import TopicPage, { Section } from '../../../components/layout/TopicPage.jsx'
import { Link } from 'react-router-dom'
import Callout from '../../../components/ui/Callout.jsx'
import { F, FBlock } from '../../../components/ui/Formula.jsx'
import MCQQuiz from '../../../components/practice/MCQQuiz.jsx'
import ScoreBoard from '../../../components/practice/ScoreBoard.jsx'
import { gaussMCQs } from '../../../data/electrostatics/concept-mcqs.js'

export default function GaussLaw() {
  return (
    <TopicPage
      chapterTo="/electrostatics"
      chapterTitle="Electrostatics"
      title="Gauss's Law"
      subtitle="The total flux out of ANY closed surface counts one thing only: the charge trapped inside. Shape, size, position — none of it matters."
    >
      <Section title="1️⃣ Intuition">
        <Callout kind="analogy">
          Put a glowing <b>bulb inside a paper bag</b>. The total light escaping through the bag depends on one thing: the bulb's wattage. Crumple the bag, inflate it, move the bulb into a corner — the total escaping light never changes. Gauss's law says electric flux works the same way: the "wattage" is <F>{`q_{\\text{enc}}/\\varepsilon_0`}</F>, and the bag is any closed surface you can imagine.
        </Callout>
      </Section>

      <Section title="2️⃣ The statement">
        <FBlock>{`\\oint \\vec{E}\\cdot d\\vec{A} = \\frac{q_{\\text{enc}}}{\\varepsilon_0}`}</FBlock>
        <div className="card p-4 bg-slate-50 border-slate-200">
          <p className="font-semibold text-sm mb-2">Three facts, endlessly examined</p>
          <ul className="list-disc pl-5 space-y-1 text-sm">
            <li>The flux is <b>independent of the surface's shape and size</b> — sphere, cube or potato, same total.</li>
            <li>It is <b>independent of where inside</b> the charge sits — centre or corner, same total (only the <i>distribution over faces</i> changes).</li>
            <li>Charges <b>outside</b> contribute <b>zero net flux</b> — every line in is matched by a line out.</li>
          </ul>
        </div>
        <Callout kind="formula">
          Subtle point worth a mark: the <F>\vec{'{E}'}</F> inside the integral is the field due to <b>ALL charges</b>, inside and outside. Only the right-hand side is picky about who's enclosed.
        </Callout>
      </Section>

      <Section title="3️⃣ The standard flux zoo">
        <div className="card p-4 bg-slate-50 border-slate-200">
          <p className="font-semibold text-sm mb-1">Charge at the centre of a cube</p>
          <FBlock>{`\\Phi_{\\text{cube}} = \\frac{Q}{\\varepsilon_0}, \\qquad \\Phi_{\\text{per face}} = \\frac{Q}{6\\varepsilon_0}`}</FBlock>
          <p className="text-sm">Symmetry splits the total evenly across 6 faces.</p>
        </div>
        <div className="card p-4 bg-slate-50 border-slate-200 mt-3">
          <p className="font-semibold text-sm mb-1">Charge at a corner of a cube — the 8-cube trick</p>
          <FBlock>{`\\Phi_{\\text{cube}} = \\frac{Q}{8\\varepsilon_0}`}</FBlock>
          <p className="text-sm">
            Imagine 8 cubes stacked around the corner; the charge is at the centre of that super-cube, so each little cube takes 1/8. Bonus results: the 3 faces <i>touching</i> the charge get <b>zero</b> flux (the field skims along them), so each of the 3 far faces gets <F>{`Q/(24\\varepsilon_0)`}</F>.
          </p>
        </div>
        <div className="card p-4 bg-slate-50 border-slate-200 mt-3">
          <p className="font-semibold text-sm mb-1">Hemisphere in a uniform field (flat face ⊥ E)</p>
          <FBlock>{`\\Phi_{\\text{flat}} = -\\pi R^2 E, \\qquad \\Phi_{\\text{curved}} = +\\pi R^2 E, \\qquad \\Phi_{\\text{total}} = 0`}</FBlock>
          <p className="text-sm">No enclosed charge ⇒ total zero; whatever enters the disc must exit the dome.</p>
        </div>
        <div className="card p-4 bg-slate-50 border-slate-200 mt-3">
          <p className="font-semibold text-sm mb-1">Closed cylinder with its axis along a uniform field</p>
          <FBlock>{`\\Phi_{\\text{caps}} = -\\pi R^2E \\ \\text{and} \\ +\\pi R^2E, \\qquad \\Phi_{\\text{curved}} = 0, \\qquad \\Phi_{\\text{total}} = 0`}</FBlock>
        </div>
      </Section>

      <Section title="4️⃣ Gauss ⇄ Coulomb">
        <p className="text-sm leading-relaxed">
          Wrap a point charge <F>q</F> in a concentric Gaussian sphere of radius <F>r</F>. By symmetry E is the same everywhere on it and points radially, so the integral collapses:
        </p>
        <FBlock>{`E \\cdot 4\\pi r^2 = \\frac{q}{\\varepsilon_0} \\quad\\Rightarrow\\quad E = \\frac{q}{4\\pi\\varepsilon_0 r^2} = \\frac{kq}{r^2}`}</FBlock>
        <p className="text-sm leading-relaxed">
          Coulomb's law drops out. Gauss's law and Coulomb's law are the same physics in two costumes — the inverse-square law <i>is</i> what makes flux surface-independent.
        </p>
      </Section>

      <Section title="5️⃣ Valid always, useful sometimes">
        <Callout kind="tip">
          Gauss's law is <b>true for every closed surface</b> around any charges whatsoever. But it <i>computes</i> E for you only when symmetry lets you pull E out of the integral — spherical, cylindrical, or planar symmetry. For a dipole or a finite rod, the law still holds, but the integral is a mess: valid, yet useless for finding E.
        </Callout>
        <p className="text-sm leading-relaxed">
          Picking the surface that makes the integral trivial is a skill of its own — the next page,{' '}
          <Link to="/electrostatics/gaussian-surfaces" className="text-fuchsia-700 font-semibold underline">Choosing the Gaussian Surface</Link>, is the full playbook (with all six standard derivations).
        </p>
      </Section>

      <Section title="6️⃣ Worked Examples">
        <div className="card p-4 bg-slate-50 border-slate-200">
          <p className="font-semibold text-sm mb-1">Example 1 — Flux through one face</p>
          <p className="text-sm">A charge of <F>{`6\\,\\mu\\text{C}`}</F> sits at the centre of a cube. Find the flux through one face.</p>
          <FBlock>{`\\Phi_{\\text{face}} = \\frac{Q}{6\\varepsilon_0} = \\frac{6\\times10^{-6}}{6\\times8.85\\times10^{-12}} \\approx 1.13\\times10^5\\ \\text{N·m}^2/\\text{C}`}</FBlock>
        </div>
        <div className="card p-4 bg-slate-50 border-slate-200 mt-3">
          <p className="font-semibold text-sm mb-1">Example 2 — A dipole inside a sphere</p>
          <p className="text-sm">A closed sphere encloses an entire dipole (<F>+q</F> and <F>-q</F>). Total flux?</p>
          <FBlock>{`q_{\\text{enc}} = +q - q = 0 \\quad\\Rightarrow\\quad \\Phi = 0`}</FBlock>
          <p className="text-sm">Yet E on the surface is NOT zero — the flux just cancels patch by patch.</p>
        </div>
        <div className="card p-4 bg-slate-50 border-slate-200 mt-3">
          <p className="font-semibold text-sm mb-1">Example 3 — Doubling the Gaussian sphere</p>
          <p className="text-sm">A Gaussian sphere around a point charge has its radius doubled. What happens to (a) the flux, (b) E on the surface?</p>
          <p className="text-sm">(a) Flux: <b>unchanged</b> — same enclosed charge. (b) E: <F>{`kq/r^2`}</F> drops to <b>one quarter</b>. Flux is a running total; E is a local reading. They answer different questions.</p>
        </div>
      </Section>

      <Section title="7️⃣ Common Mistakes">
        <Callout kind="warning">
          <ul className="list-disc pl-5 space-y-1">
            <li>"Zero flux ⇒ zero field" — false. A box in a uniform field has zero net flux with a strong field on every face.</li>
            <li>Forgetting that E on the Gaussian surface feels <b>outside</b> charges too — only the <i>net flux</i> ignores them.</li>
            <li>Thinking a bigger surface catches more flux — enclosed charge is all that counts.</li>
            <li>Using the <F>{`Q/6\\varepsilon_0`}</F> per-face split when the charge is <i>off-centre</i> — the total stays <F>Q/\varepsilon_0</F> but the per-face split needs symmetry.</li>
            <li>Trying to "solve" for E from Gauss's law without symmetry — valid law, useless integral.</li>
          </ul>
        </Callout>
      </Section>

      <Section title="🎯 Concept MCQs">
        <ScoreBoard topicId="electro.gauss" />
        <div className="mt-4">
          <MCQQuiz topicId="electro.gauss" title="Gauss's Law MCQs" questions={gaussMCQs} />
        </div>
      </Section>
    </TopicPage>
  )
}
