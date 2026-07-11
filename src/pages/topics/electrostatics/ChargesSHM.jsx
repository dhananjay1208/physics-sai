import TopicPage, { Section } from '../../../components/layout/TopicPage.jsx'
import { Link } from 'react-router-dom'
import Callout from '../../../components/ui/Callout.jsx'
import { F, FBlock } from '../../../components/ui/Formula.jsx'
import RingSHMSim from '../../../components/sims/RingSHMSim.jsx'
import MCQQuiz from '../../../components/practice/MCQQuiz.jsx'
import ScoreBoard from '../../../components/practice/ScoreBoard.jsx'
import { shmMCQs } from '../../../data/electrostatics/concept-mcqs.js'

export default function ChargesSHM() {
  return (
    <TopicPage
      chapterTo="/electrostatics"
      chapterTitle="Electrostatics"
      title="Charges Performing SHM"
      subtitle="Nudge a charge off its equilibrium point and — if the push back is proportional to the nudge — it oscillates. One recipe cracks every such problem."
    >
      <Section title="1️⃣ Intuition">
        <Callout kind="analogy">
          A marble at the bottom of a bowl, nudged sideways, rolls back, overshoots, rolls back again — it oscillates. Any charge sitting at an equilibrium point where a small displacement produces a <b>restoring</b> push is a marble in an invisible electric bowl. NEET dresses this up with rings, pendulums and pairs of charges, but underneath, <i>every single problem is the same three moves</i>.
        </Callout>
      </Section>

      <Section title="2️⃣ The universal recipe">
        <p className="text-sm leading-relaxed">
          <b>Move 1:</b> find the equilibrium position. <b>Move 2:</b> displace the charge by a small <F>x</F> and write the net force. <b>Move 3:</b> expand to first order in <F>x</F> — if it comes out as
        </p>
        <FBlock>{`F = -k_{\\text{eff}}\\,x`}</FBlock>
        <p className="text-sm leading-relaxed">then the motion is SHM with</p>
        <FBlock>{`\\omega = \\sqrt{\\frac{k_{\\text{eff}}}{m}}, \\qquad T = 2\\pi\\sqrt{\\frac{m}{k_{\\text{eff}}}}`}</FBlock>
        <Callout kind="tip">
          NEET never asks you to solve a differential equation — it only asks you to <b>identify</b> <F>{`k_{\\text{eff}}`}</F> and plug it into <F>{`T = 2\\pi\\sqrt{m/k_{\\text{eff}}}`}</F>. Comparing with a spring: <F>{`k_{\\text{eff}}`}</F> plays exactly the role of the spring constant.
        </Callout>
      </Section>

      <Section title="3️⃣ Case 1 — charge between two like charges">
        <p className="text-sm leading-relaxed">
          Two charges <F>+Q</F> are fixed at <F>x = \pm a</F> (so their separation is <F>2a</F>). A test charge at the midpoint is in equilibrium. What happens when it's nudged depends on <i>its sign</i> and the <i>direction</i> of the nudge:
        </p>
        <div className="card p-4 bg-slate-50 border-slate-200">
          <p className="font-semibold text-sm mb-1">Charge <F>+q</F> displaced ALONG the line</p>
          <p className="text-sm">The nearer <F>+Q</F> pushes harder — the push is back toward the centre. Expanding the two Coulomb forces for <F>{`x \\ll a`}</F>:</p>
          <FBlock>{`F = -\\frac{4kQq}{a^3}\\,x \\quad\\Rightarrow\\quad \\omega = \\sqrt{\\frac{4kQq}{ma^3}}`}</FBlock>
          <p className="text-sm">Stable along the line — but unstable perpendicular to it.</p>
        </div>
        <div className="card p-4 bg-slate-50 border-slate-200 mt-3">
          <p className="font-semibold text-sm mb-1">Charge <F>-q</F> displaced PERPENDICULAR to the line</p>
          <p className="text-sm">Both <F>+Q</F> charges pull it back toward the line; the sideways components add:</p>
          <FBlock>{`F = -\\frac{2kQq}{a^3}\\,y \\quad\\Rightarrow\\quad \\omega = \\sqrt{\\frac{2kQq}{ma^3}}`}</FBlock>
          <p className="text-sm">Stable perpendicular — but unstable along the line. (Notice: the negative charge's stable direction is exactly where the positive charge's unstable one is!)</p>
        </div>
        <Callout kind="warning">
          If the problem gives the <b>separation</b> <F>d</F> between the fixed charges, then <F>a = d/2</F> — and <F>{`a^3 = d^3/8`}</F>. Forgetting to cube the half is the single most common mistake in this topic.
        </Callout>
      </Section>

      <Section title="4️⃣ Case 2 — charge on the axis of a charged ring">
        <p className="text-sm leading-relaxed">
          A ring of radius <F>R</F> carries charge <F>+Q</F>. On its axis the field is
        </p>
        <FBlock>{`E_{\\text{axis}} = \\frac{kQx}{(R^2 + x^2)^{3/2}}`}</FBlock>
        <p className="text-sm leading-relaxed">
          For <F>{`x \\ll R`}</F> the denominator is essentially <F>{`R^3`}</F>, so <F>{`E \\approx kQx/R^3`}</F> — <i>linear in x</i>. A charge <F>-q</F> (mass <F>m</F>) on the axis therefore feels <F>{`F = -\\dfrac{kQq}{R^3}x`}</F>:
        </p>
        <FBlock>{`\\omega = \\sqrt{\\frac{kQq}{mR^3}}, \\qquad T = 2\\pi\\sqrt{\\frac{mR^3}{kQq}}`}</FBlock>
        <Callout kind="formula">
          The sign pairing matters: a <b>negative</b> charge near a <b>positive</b> ring (or vice versa) is pulled back — SHM. A like-signed charge is pushed away from the centre — no restoring force, no oscillation.
        </Callout>
      </Section>

      <Section title="5️⃣ Case 3 — charged pendulum in a uniform field">
        <p className="text-sm leading-relaxed">
          A pendulum with a charged bob in a uniform <F>E</F> behaves as if gravity changed. Two set-ups appear in exams:
        </p>
        <div className="card p-4 bg-slate-50 border-slate-200">
          <p className="font-semibold text-sm mb-1">Field vertical</p>
          <FBlock>{`g_{\\text{eff}} = g \\pm \\frac{qE}{m}, \\qquad T = 2\\pi\\sqrt{\\frac{L}{g_{\\text{eff}}}}`}</FBlock>
          <p className="text-sm">
            Use <b>+</b> when the electric force is downward (e.g. positive charge, downward field) — the pendulum swings <i>faster</i>. Use <b>−</b> when the force is upward — it swings <i>slower</i> (and if <F>qE = mg</F>, it doesn't swing at all!).
          </p>
        </div>
        <div className="card p-4 bg-slate-50 border-slate-200 mt-3">
          <p className="font-semibold text-sm mb-1">Field horizontal</p>
          <FBlock>{`g_{\\text{eff}} = \\sqrt{g^2 + \\left(\\frac{qE}{m}\\right)^2}, \\qquad \\tan\\theta_{\\text{eq}} = \\frac{qE}{mg}`}</FBlock>
          <p className="text-sm">
            The string tilts to a new equilibrium angle and the bob oscillates about the <i>tilted</i> line. Since <F>{`g_{\\text{eff}} > g`}</F> always, the period <b>decreases</b> for either sign of charge. Never add <F>qE/m</F> to <F>g</F> as a scalar here — they're perpendicular; use Pythagoras.
          </p>
        </div>
      </Section>

      <Section title="6️⃣ A dipole also does SHM — angular SHM">
        <div className="card p-4 bg-slate-50 border-slate-200">
          <p className="text-sm">
            Twist a dipole away from alignment in a uniform field and the torque swings it back — angular SHM with
          </p>
          <FBlock>{`\\omega = \\sqrt{\\frac{pE}{I}}, \\qquad T = 2\\pi\\sqrt{\\frac{I}{pE}}`}</FBlock>
          <p className="text-sm">
            The full story (torque, energy, and this derivation) lives on the <Link to="/electrostatics/dipole" className="text-fuchsia-700 font-semibold underline">Electric Dipole</Link> page.
          </p>
        </div>
      </Section>

      <Section title="7️⃣ Worked Examples">
        <div className="card p-4 bg-slate-50 border-slate-200">
          <p className="font-semibold text-sm mb-1">Example 1 — Ring axis, numbers in</p>
          <p className="text-sm">A ring of radius <F>R = 10</F> cm carries <F>{`Q = +10\\,\\mu\\text{C}`}</F>. A charge <F>{`-1\\,\\mu\\text{C}`}</F> of mass <F>0.9</F> g oscillates on its axis. Find <F>T</F>.</p>
          <FBlock>{`kQq = 9\\times10^9 \\times 10^{-5} \\times 10^{-6} = 0.09, \\quad mR^3 = 9\\times10^{-4}\\times10^{-3} = 9\\times10^{-7}`}</FBlock>
          <FBlock>{`T = 2\\pi\\sqrt{\\frac{9\\times10^{-7}}{0.09}} = 2\\pi\\times3.16\\times10^{-3} \\approx 0.02\\ \\text{s}`}</FBlock>
        </div>
        <div className="card p-4 bg-slate-50 border-slate-200 mt-3">
          <p className="font-semibold text-sm mb-1">Example 2 — Pendulum with a vertical field</p>
          <p className="text-sm">A pendulum of period <F>T</F> has a positively charged bob. A downward field is switched on such that <F>qE = 3mg</F>. Find the new period.</p>
          <FBlock>{`g_{\\text{eff}} = g + \\frac{qE}{m} = g + 3g = 4g \\quad\\Rightarrow\\quad T' = 2\\pi\\sqrt{\\frac{L}{4g}} = \\frac{T}{2}`}</FBlock>
        </div>
        <div className="card p-4 bg-slate-50 border-slate-200 mt-3">
          <p className="font-semibold text-sm mb-1">Example 3 — Two charges, watch the d/2 trap</p>
          <p className="text-sm">Charges <F>+Q</F> are fixed a distance <F>d</F> apart. A charge <F>-q</F> (mass <F>m</F>) at the midpoint is displaced slightly perpendicular to the line. Find <F>T</F>.</p>
          <FBlock>{`k_{\\text{eff}} = \\frac{2kQq}{(d/2)^3} = \\frac{16kQq}{d^3} \\quad\\Rightarrow\\quad T = 2\\pi\\sqrt{\\frac{md^3}{16kQq}} = \\frac{\\pi}{2}\\sqrt{\\frac{md^3}{kQq}}`}</FBlock>
        </div>
      </Section>

      <Section title="8️⃣ Common Mistakes">
        <Callout kind="warning">
          <ul className="list-disc pl-5 space-y-1">
            <li>Using the full separation <F>d</F> where the half-distance <F>a = d/2</F> belongs — remember it gets <b>cubed</b>.</li>
            <li>Assigning SHM to the wrong direction: <F>+q</F> between two <F>+Q</F> oscillates <i>along</i> the line; <F>-q</F> oscillates <i>perpendicular</i> to it.</li>
            <li>Applying <F>{`T = 2\\pi\\sqrt{mR^3/kQq}`}</F> for large amplitudes — the ring formula needs <F>{`x \\ll R`}</F>. Large-amplitude motion is oscillatory but <b>not</b> SHM.</li>
            <li>Adding a horizontal <F>qE/m</F> to <F>g</F> as a scalar — perpendicular vectors combine by Pythagoras.</li>
            <li>Expecting a like-signed charge on a ring's axis to oscillate — it is repelled; there's no restoring force.</li>
          </ul>
        </Callout>
      </Section>

      <Section title="🎮 Try it — release a charge on the ring's axis">
        <RingSHMSim />
      </Section>

      <Section title="🎯 Concept MCQs">
        <ScoreBoard topicId="electro.shm" />
        <div className="mt-4">
          <MCQQuiz topicId="electro.shm" title="Charges Performing SHM MCQs" questions={shmMCQs} />
        </div>
      </Section>
    </TopicPage>
  )
}
