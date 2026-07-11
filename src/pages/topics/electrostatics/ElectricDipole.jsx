import TopicPage, { Section } from '../../../components/layout/TopicPage.jsx'
import { Link } from 'react-router-dom'
import Callout from '../../../components/ui/Callout.jsx'
import { F, FBlock } from '../../../components/ui/Formula.jsx'
import DipoleTorqueSim from '../../../components/sims/DipoleTorqueSim.jsx'
import MCQQuiz from '../../../components/practice/MCQQuiz.jsx'
import ScoreBoard from '../../../components/practice/ScoreBoard.jsx'
import { dipoleMCQs } from '../../../data/electrostatics/concept-mcqs.js'

export default function ElectricDipole() {
  return (
    <TopicPage
      chapterTo="/electrostatics"
      chapterTitle="Electrostatics"
      title="Electric Dipole"
      subtitle="Two equal-and-opposite charges glued a small distance apart — no net charge, yet it twists, stores energy, and fills space with its own field."
    >
      <Section title="1️⃣ Intuition">
        <Callout kind="analogy">
          A dipole in an electric field is a <b>compass needle</b> in Earth's magnetic field. The needle feels no net pull toward the north pole — but it <i>twists</i> to line up with the field, overshoots, and wobbles about the aligned direction. Every dipole result (zero net force, torque <F>{`pE\\sin\\theta`}</F>, energy well at alignment, angular SHM) is exactly the compass story, translated to electricity.
        </Callout>
      </Section>

      <Section title="2️⃣ Dipole moment">
        <FBlock>{`\\vec{p} = q\\,(2\\vec{a})`}</FBlock>
        <p className="text-sm leading-relaxed">
          Charges <F>+q</F> and <F>-q</F> separated by <F>2a</F>. The dipole moment <F>\vec{'{p}'}</F> is a vector of magnitude <F>{`p = q\\cdot 2a`}</F> pointing <b>from <F>-q</F> to <F>+q</F></b>. SI unit: C·m.
        </p>
        <Callout kind="warning">
          Field <i>lines</i> run from + to −, but <F>\vec{'{p}'}</F> points from <b>− to +</b>. Exams love this reversal.
        </Callout>
        <p className="text-sm leading-relaxed">
          A "short" (ideal) dipole is one whose size <F>2a</F> is tiny compared with the distance <F>r</F> at which you observe it — the standard NEET results below all assume this.
        </p>
      </Section>

      <Section title="3️⃣ Field of a short dipole">
        <div className="card p-4 bg-slate-50 border-slate-200">
          <p className="font-semibold text-sm mb-1">On the axis (end-on)</p>
          <FBlock>{`E_{\\text{axial}} = \\frac{2kp}{r^3} \\quad (\\text{parallel to } \\vec{p})`}</FBlock>
        </div>
        <div className="card p-4 bg-slate-50 border-slate-200 mt-3">
          <p className="font-semibold text-sm mb-1">On the equatorial line (broadside)</p>
          <FBlock>{`E_{\\text{eq}} = \\frac{kp}{r^3} \\quad (\\text{antiparallel to } \\vec{p})`}</FBlock>
        </div>
        <div className="card p-4 bg-slate-50 border-slate-200 mt-3">
          <p className="font-semibold text-sm mb-1">At a general point (angle <F>\theta</F> from the axis)</p>
          <FBlock>{`E = \\frac{kp}{r^3}\\sqrt{1 + 3\\cos^2\\theta}`}</FBlock>
          <p className="text-sm">Check it: <F>\theta = 0°</F> gives <F>{`2kp/r^3`}</F> ✓ and <F>\theta = 90°</F> gives <F>{`kp/r^3`}</F> ✓.</p>
        </div>
        <Callout kind="formula">
          Two things to burn in: the axial field is <b>twice</b> the equatorial field at the same distance, and <b>both fall as <F>{`1/r^3`}</F></b> — faster than a point charge's <F>{`1/r^2`}</F>, because from far away the + and − nearly cancel.
        </Callout>
      </Section>

      <Section title="4️⃣ Torque and potential energy in a uniform field">
        <FBlock>{`\\vec{\\tau} = \\vec{p}\\times\\vec{E}, \\qquad \\tau = pE\\sin\\theta`}</FBlock>
        <FBlock>{`U = -\\vec{p}\\cdot\\vec{E} = -pE\\cos\\theta, \\qquad W_{1\\to2} = pE(\\cos\\theta_1 - \\cos\\theta_2)`}</FBlock>
        <div className="card p-4 bg-slate-50 border-slate-200">
          <p className="font-semibold text-sm mb-2">The three key orientations</p>
          <ul className="list-disc pl-5 space-y-1 text-sm">
            <li><F>\theta = 0°</F> — <b>stable equilibrium</b>: <F>\tau = 0</F>, <F>U = -pE</F> (minimum). The compass needle at rest.</li>
            <li><F>\theta = 90°</F> — <b>maximum torque</b> <F>\tau = pE</F>, and <F>U = 0</F>.</li>
            <li><F>\theta = 180°</F> — <b>unstable equilibrium</b>: <F>\tau = 0</F> again, but <F>U = +pE</F> (maximum). The tiniest nudge flips it.</li>
          </ul>
          <p className="text-sm mt-2">Work to flip from stable to unstable: <F>{`W = U_f - U_i = pE - (-pE) = 2pE`}</F>.</p>
        </div>
      </Section>

      <Section title="5️⃣ Uniform vs non-uniform field">
        <div className="card p-4 bg-slate-50 border-slate-200">
          <p className="font-semibold text-sm mb-1">Uniform field</p>
          <p className="text-sm">The two ends feel <b>equal and opposite</b> forces: net force = <b>zero</b>, at every orientation. But the pair forms a couple ⇒ torque <F>{`pE\\sin\\theta`}</F> (zero only at 0° and 180°).</p>
        </div>
        <div className="card p-4 bg-slate-50 border-slate-200 mt-3">
          <p className="font-semibold text-sm mb-1">Non-uniform field</p>
          <p className="text-sm">The end sitting in the stronger field wins: net force <F>{`F \\approx p\\,\\dfrac{dE}{dx}`}</F> <i>plus</i> (in general) a torque. This is why a charged comb attracts neutral paper bits — it polarises them, then pulls on the induced dipole non-uniformly.</p>
        </div>
        <Callout kind="tip">
          NEET one-liner: uniform field → <b>torque only</b>; non-uniform field → <b>torque and force</b>. ("No net force" never means "nothing happens"!)
        </Callout>
      </Section>

      <Section title="6️⃣ Angular SHM of a dipole">
        <p className="text-sm leading-relaxed">
          Displace the dipole a small angle from alignment. The restoring torque is <F>{`\\tau = -pE\\sin\\theta \\approx -pE\\,\\theta`}</F> — linear in <F>\theta</F>, so it's the rotational version of <F>{`F = -kx`}</F>:
        </p>
        <FBlock>{`\\omega = \\sqrt{\\frac{pE}{I}}, \\qquad T = 2\\pi\\sqrt{\\frac{I}{pE}}`}</FBlock>
        <p className="text-sm leading-relaxed">
          where <F>I</F> is the moment of inertia about the pivot. This is the rotational cousin of the problems on the{' '}
          <Link to="/electrostatics/shm" className="text-fuchsia-700 font-semibold underline">Charges Performing SHM</Link> page — same recipe, angular edition.
        </p>
      </Section>

      <Section title="7️⃣ Worked Examples">
        <div className="card p-4 bg-slate-50 border-slate-200">
          <p className="font-semibold text-sm mb-1">Example 1 — Torque at 30°</p>
          <p className="text-sm">A dipole with <F>{`p = 4\\times10^{-9}`}</F> C·m sits at <F>30°</F> to a field <F>{`E = 5\\times10^4`}</F> N/C. Find the torque.</p>
          <FBlock>{`\\tau = pE\\sin30° = 4\\times10^{-9}\\times5\\times10^4\\times\\tfrac{1}{2} = 1\\times10^{-4}\\ \\text{N·m}`}</FBlock>
        </div>
        <div className="card p-4 bg-slate-50 border-slate-200 mt-3">
          <p className="font-semibold text-sm mb-1">Example 2 — Work to rotate: 90° vs 180°</p>
          <p className="text-sm">For <F>{`p = 2\\times10^{-7}`}</F> C·m and <F>{`E = 10^5`}</F> N/C (so <F>pE = 0.02</F> J), starting from alignment:</p>
          <FBlock>{`W_{0\\to90°} = pE = 0.02\\ \\text{J}, \\qquad W_{0\\to180°} = 2pE = 0.04\\ \\text{J}`}</FBlock>
          <p className="text-sm">The second quarter-turn is "uphill" just as much as the first — the full flip costs double.</p>
        </div>
        <div className="card p-4 bg-slate-50 border-slate-200 mt-3">
          <p className="font-semibold text-sm mb-1">Example 3 — Axial vs equatorial</p>
          <p className="text-sm">For <F>{`p = 1.0\\times10^{-7}`}</F> C·m at <F>r = 10</F> cm:</p>
          <FBlock>{`E_{\\text{eq}} = \\frac{kp}{r^3} = \\frac{9\\times10^9\\times10^{-7}}{10^{-3}} = 9\\times10^5\\ \\text{N/C}, \\qquad E_{\\text{axial}} = 2E_{\\text{eq}} = 1.8\\times10^6\\ \\text{N/C}`}</FBlock>
          <p className="text-sm">(The equatorial value matches Example 3 on the Electric Field page — same dipole, now with its axial partner.)</p>
        </div>
        <div className="card p-4 bg-slate-50 border-slate-200 mt-3">
          <p className="font-semibold text-sm mb-1">Example 4 — Period of angular SHM</p>
          <p className="text-sm">The same dipole (<F>pE = 0.02</F> J) has moment of inertia <F>{`I = 2\\times10^{-6}`}</F> kg·m². Find <F>T</F> for small oscillations.</p>
          <FBlock>{`T = 2\\pi\\sqrt{\\frac{I}{pE}} = 2\\pi\\sqrt{\\frac{2\\times10^{-6}}{0.02}} = 2\\pi\\times10^{-2} \\approx 0.06\\ \\text{s}`}</FBlock>
        </div>
      </Section>

      <Section title="8️⃣ Common Mistakes">
        <Callout kind="warning">
          <ul className="list-disc pl-5 space-y-1">
            <li>Pointing <F>\vec{'{p}'}</F> from + to − — it goes from <b>− to +</b>.</li>
            <li>Putting "maximum torque" and "maximum energy" at the same angle — torque peaks at <F>90°</F>, energy peaks at <F>180°</F>.</li>
            <li>Charging only <F>pE</F> for the full flip from alignment — it's <F>2pE</F>.</li>
            <li>Drawing the equatorial field parallel to <F>\vec{'{p}'}</F> — it's <b>antiparallel</b> (and half the axial value).</li>
            <li>Treating the dipole field like a point charge's — it falls as <F>{`1/r^3`}</F>, so doubling <F>r</F> cuts <F>E</F> by 8, not 4.</li>
            <li>Concluding "uniform field ⇒ dipole does nothing" — the net force is zero but the torque still swings it.</li>
          </ul>
        </Callout>
      </Section>

      <Section title="🎮 Try it — twist a dipole and let go">
        <DipoleTorqueSim />
      </Section>

      <Section title="🎯 Concept MCQs">
        <ScoreBoard topicId="electro.dipole" />
        <div className="mt-4">
          <MCQQuiz topicId="electro.dipole" title="Electric Dipole MCQs" questions={dipoleMCQs} />
        </div>
      </Section>
    </TopicPage>
  )
}
