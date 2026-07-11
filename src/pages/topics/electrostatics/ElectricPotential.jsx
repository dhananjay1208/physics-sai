import TopicPage, { Section } from '../../../components/layout/TopicPage.jsx'
import { Link } from 'react-router-dom'
import Callout from '../../../components/ui/Callout.jsx'
import { F, FBlock } from '../../../components/ui/Formula.jsx'
import MCQQuiz from '../../../components/practice/MCQQuiz.jsx'
import ScoreBoard from '../../../components/practice/ScoreBoard.jsx'
import { potentialMCQs } from '../../../data/electrostatics/concept-mcqs.js'

export default function ElectricPotential() {
  return (
    <TopicPage
      chapterTo="/electrostatics"
      chapterTitle="Electrostatics"
      title="Electric Potential"
      subtitle="The 'electrical altitude' of every point in space — a scalar map that makes energy problems one-line calculations."
    >
      <Section title="1️⃣ Intuition">
        <Callout kind="analogy">
          Think of potential as an <b>altitude map</b> for charges. Positive charges roll "downhill" (from high V to low V); negative charges roll uphill. Equipotential surfaces are the <i>contour lines</i> on the map, and the electric field is the <i>steepness of the slope</i>, pointing straight downhill. Once you have the map, you never need to track forces along a path — height differences tell you everything about energy.
        </Callout>
      </Section>

      <Section title="2️⃣ Definition and the point-charge formula">
        <FBlock>{`V = \\frac{W}{q} \\quad\\text{(work per unit charge, brought from infinity)}`}</FBlock>
        <p className="text-sm leading-relaxed">
          Potential is a <b>scalar</b>, measured in volts (1 V = 1 J/C). For a point charge:
        </p>
        <FBlock>{`V = \\frac{kq}{r}`}</FBlock>
        <Callout kind="formula">
          Only <b>one</b> power of <F>r</F> (compare <F>{`E = kq/r^2`}</F>), and the <b>sign of <F>q</F> rides along</b>: a negative charge creates negative potential. No direction, no components — ever.
        </Callout>
      </Section>

      <Section title="3️⃣ Scalar superposition — the big win over E">
        <FBlock>{`V = k\\left(\\frac{q_1}{r_1} + \\frac{q_2}{r_2} + \\frac{q_3}{r_3} + \\dots\\right)`}</FBlock>
        <p className="text-sm leading-relaxed">
          Just add numbers (with signs). No angles, no vector components. This is why exam setters can put four charges on a square and still expect a 30-second answer.
        </p>
        <div className="card p-4 bg-slate-50 border-slate-200">
          <p className="font-semibold text-sm mb-2">The V = 0 vs E = 0 contrast — a NEET perennial</p>
          <ul className="list-disc pl-5 space-y-1 text-sm">
            <li><b>Midpoint of a dipole</b> (<F>+q</F> and <F>-q</F>): potentials cancel ⇒ <F>V = 0</F>, but both fields point the same way ⇒ <F>E \neq 0</F>.</li>
            <li><b>Midpoint of two equal like charges</b>: fields cancel ⇒ <F>E = 0</F>, but potentials add ⇒ <F>V \neq 0</F>.</li>
          </ul>
          <p className="text-sm mt-2"><F>V = 0</F> never implies <F>E = 0</F>, and vice versa. They test different things: V is a value, E is a slope.</p>
        </div>
      </Section>

      <Section title="4️⃣ Potential energy of a system of charges">
        <FBlock>{`U_{\\text{pair}} = \\frac{kq_1q_2}{r}`}</FBlock>
        <p className="text-sm leading-relaxed">
          Positive for like charges (you did work pushing them together), negative for unlike. For three or more charges, add <b>one term per pair</b>:
        </p>
        <FBlock>{`U = k\\left(\\frac{q_1q_2}{r_{12}} + \\frac{q_1q_3}{r_{13}} + \\frac{q_2q_3}{r_{23}}\\right)`}</FBlock>
        <p className="text-sm leading-relaxed">
          And energy conservation closes the loop: a charge moving through a potential difference converts <F>{`q\\,\\Delta V`}</F> into kinetic energy — <F>{`\\Delta KE = q\\Delta V`}</F>, the same shortcut used on the{' '}
          <Link to="/electrostatics/work-energy" className="text-fuchsia-700 font-semibold underline">Work &amp; Kinetic Energy</Link> page. For particles, remember the <b>electron-volt</b>: 1 eV = <F>{`1.6\\times10^{-19}`}</F> J.
        </p>
      </Section>

      <Section title="5️⃣ Potential of a dipole">
        <FBlock>{`V = \\frac{kp\\cos\\theta}{r^2}`}</FBlock>
        <ul className="list-disc pl-5 space-y-1 text-sm">
          <li>On the axis (<F>\theta = 0°</F>): <F>{`V = kp/r^2`}</F> (positive side +, negative side −).</li>
          <li>On the equatorial plane (<F>\theta = 90°</F>): <F>V = 0</F> — <i>everywhere</i> on that plane. Moving a charge anywhere along it costs zero work.</li>
          <li>Falls as <F>{`1/r^2`}</F> — faster than a point charge's <F>1/r</F> (the pair nearly cancels), but gentler than the dipole's field (<F>{`1/r^3`}</F>).</li>
        </ul>
      </Section>

      <Section title="6️⃣ Equipotential surfaces">
        <ul className="list-disc pl-5 space-y-1 text-sm">
          <li>The field <F>\vec{'{E}'}</F> is <b>perpendicular</b> to an equipotential surface at every point.</li>
          <li>Zero work to move a charge along one — that's the definition.</li>
          <li>Two equipotentials <b>never intersect</b> (a point can't have two altitudes).</li>
          <li>They crowd together where the field is <b>strong</b> — closely spaced contour lines mean a steep hill.</li>
          <li>Shapes: concentric spheres around a point charge, parallel planes in a uniform field, and flattened blobs around a dipole.</li>
        </ul>
      </Section>

      <Section title="7️⃣ Getting E from V">
        <FBlock>{`E = -\\frac{dV}{dr}`}</FBlock>
        <p className="text-sm leading-relaxed">
          The field is the negative <i>slope</i> of the potential — it points from high V to low V ("downhill"). In a uniform field, this becomes the workhorse formula <F>{`E = \\Delta V/d`}</F>. If V is given as a function of coordinates, take a partial derivative for each component:
        </p>
        <FBlock>{`E_x = -\\frac{\\partial V}{\\partial x}, \\quad E_y = -\\frac{\\partial V}{\\partial y}, \\quad E_z = -\\frac{\\partial V}{\\partial z}`}</FBlock>
        <Callout kind="tip">
          Graph pairing to memorise: where V ∝ <F>1/r</F> (point charge), E ∝ <F>{`1/r^2`}</F>. Where V is flat (constant), E = 0. A region of constant potential is a region of <b>zero field</b> — NEET has asked exactly this.
        </Callout>
      </Section>

      <Section title="8️⃣ Shell and solid sphere — the graphs NEET loves">
        <div className="card p-4 bg-slate-50 border-slate-200">
          <p className="font-semibold text-sm mb-1">Uniformly charged spherical shell (radius <F>R</F>)</p>
          <FBlock>{`V_{\\text{outside}} = \\frac{kQ}{r}, \\qquad V_{\\text{surface}} = \\frac{kQ}{R}, \\qquad V_{\\text{inside}} = \\frac{kQ}{R}\\ \\text{(constant!)}`}</FBlock>
          <p className="text-sm">Inside, E = 0, so V can't change — it stays <b>frozen at the surface value</b>. Constant, <i>not zero</i>.</p>
        </div>
        <div className="card p-4 bg-slate-50 border-slate-200 mt-3">
          <p className="font-semibold text-sm mb-1">Uniformly charged solid sphere</p>
          <FBlock>{`V_{\\text{inside}} = \\frac{kQ(3R^2 - r^2)}{2R^3}, \\qquad V_{\\text{centre}} = \\frac{3}{2}\\cdot\\frac{kQ}{R} = 1.5\\,V_{\\text{surface}}`}</FBlock>
          <p className="text-sm">E inside a solid sphere is <i>not</i> zero (see <Link to="/electrostatics/gaussian-surfaces" className="text-fuchsia-700 font-semibold underline">Choosing the Gaussian Surface</Link>), so V keeps climbing from the surface to a maximum at the centre.</p>
        </div>
      </Section>

      <Section title="9️⃣ Worked Examples">
        <div className="card p-4 bg-slate-50 border-slate-200">
          <p className="font-semibold text-sm mb-1">Example 1 — Four charges on a square</p>
          <p className="text-sm">Four charges of <F>{`+5\\,\\mu\\text{C}`}</F> sit at the corners of a square whose centre is 1 m from each corner. Find V at the centre.</p>
          <FBlock>{`V = 4\\times\\frac{kq}{r} = 4\\times\\frac{9\\times10^9\\times5\\times10^{-6}}{1} = 1.8\\times10^5\\ \\text{V}`}</FBlock>
          <p className="text-sm">Scalars: just multiply by 4. (The field at the centre is zero by symmetry — but V certainly isn't!)</p>
        </div>
        <div className="card p-4 bg-slate-50 border-slate-200 mt-3">
          <p className="font-semibold text-sm mb-1">Example 2 — Energy to assemble a triangle</p>
          <p className="text-sm">Three charges of <F>{`+1\\,\\mu\\text{C}`}</F> are assembled at the corners of an equilateral triangle of side 10 cm. Find the stored energy.</p>
          <FBlock>{`U = 3\\times\\frac{kq^2}{a} = 3\\times\\frac{9\\times10^9\\times10^{-12}}{0.1} = 0.27\\ \\text{J}`}</FBlock>
        </div>
        <div className="card p-4 bg-slate-50 border-slate-200 mt-3">
          <p className="font-semibold text-sm mb-1">Example 3 — E from a given V(x, y, z)</p>
          <p className="text-sm">In a region, <F>{`V = 6xy - y + 2yz`}</F> volt. Find <F>\vec{'{E}'}</F> at <F>(1, 1, 0)</F>.</p>
          <FBlock>{`E_x = -\\frac{\\partial V}{\\partial x} = -6y, \\quad E_y = -\\frac{\\partial V}{\\partial y} = -(6x - 1 + 2z), \\quad E_z = -\\frac{\\partial V}{\\partial z} = -2y`}</FBlock>
          <FBlock>{`\\vec{E}(1,1,0) = -(6\\,\\hat{i} + 5\\,\\hat{j} + 2\\,\\hat{k})\\ \\text{V/m}`}</FBlock>
        </div>
        <div className="card p-4 bg-slate-50 border-slate-200 mt-3">
          <p className="font-semibold text-sm mb-1">Example 4 — Proton through 100 V</p>
          <p className="text-sm">A proton (<F>{`m = 1.67\\times10^{-27}`}</F> kg) is accelerated from rest through 100 V. Find its speed.</p>
          <FBlock>{`v = \\sqrt{\\frac{2qV}{m}} = \\sqrt{\\frac{2\\times1.6\\times10^{-19}\\times100}{1.67\\times10^{-27}}} \\approx 1.4\\times10^5\\ \\text{m/s}`}</FBlock>
          <p className="text-sm">(And its KE is simply 100 eV — no calculation needed if the answer is wanted in electron-volts.)</p>
        </div>
      </Section>

      <Section title="🔟 Common Mistakes">
        <Callout kind="warning">
          <ul className="list-disc pl-5 space-y-1">
            <li>Sneaking <F>\cos\theta</F> factors into potential superposition — V is a <b>scalar</b>; only distances and signs matter.</li>
            <li>Concluding <F>E = 0</F> because <F>V = 0</F> (or vice versa) — the dipole midpoint and the like-charges midpoint disprove both directions.</li>
            <li>"E = 0 inside a shell, so V = 0 inside" — V is <b>constant</b> inside, equal to <F>kQ/R</F>, not zero.</li>
            <li>Writing <F>{`V = kq/r^2`}</F> — that's the field's power law. Potential has a single power of <F>r</F>.</li>
            <li>Dropping the minus sign of a negative charge when summing potentials.</li>
            <li>Forgetting the <F>3/2</F> factor: centre of a solid sphere is at <F>{`1.5\\times`}</F> the surface potential.</li>
          </ul>
        </Callout>
      </Section>

      <Section title="🎯 Concept MCQs">
        <ScoreBoard topicId="electro.potential" />
        <div className="mt-4">
          <MCQQuiz topicId="electro.potential" title="Electric Potential MCQs" questions={potentialMCQs} />
        </div>
      </Section>
    </TopicPage>
  )
}
