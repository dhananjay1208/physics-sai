import TopicPage, { Section } from '../../../components/layout/TopicPage.jsx'
import { Link } from 'react-router-dom'
import Callout from '../../../components/ui/Callout.jsx'
import { F, FBlock } from '../../../components/ui/Formula.jsx'
import GaussianSurfaceSim from '../../../components/sims/GaussianSurfaceSim.jsx'
import MCQQuiz from '../../../components/practice/MCQQuiz.jsx'
import ScoreBoard from '../../../components/practice/ScoreBoard.jsx'
import { gaussianSurfaceMCQs } from '../../../data/electrostatics/concept-mcqs.js'

export default function GaussianSurfaces() {
  return (
    <TopicPage
      chapterTo="/electrostatics"
      chapterTitle="Electrostatics"
      title="Choosing the Gaussian Surface"
      subtitle="The problem-solving playbook: match the surface to the symmetry, and Gauss's law hands you the field in three lines."
    >
      <Section title="1️⃣ Intuition">
        <Callout kind="analogy">
          To measure rainfall you put out a <b>straight-sided bucket</b>, not a crumpled bag — because then "water collected = rate × area" is trivial. Choosing a Gaussian surface is the same game: pick a surface on which E is <i>constant and perpendicular</i> (or exactly parallel, giving zero flux), and the scary integral collapses into simple multiplication. The whole topic is really just "pick the right bucket."
        </Callout>
      </Section>

      <Section title="2️⃣ The decision table + the 4-step recipe">
        <div className="card p-4 bg-slate-50 border-slate-200 overflow-x-auto">
          <table className="text-sm w-full">
            <thead>
              <tr className="text-left border-b border-slate-300">
                <th className="pr-4 pb-2">Symmetry of the charge</th>
                <th className="pr-4 pb-2">Gaussian surface</th>
                <th className="pb-2">Flux collapses to</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-slate-200">
                <td className="pr-4 py-2">Spherical (point charge, shell, solid sphere)</td>
                <td className="pr-4 py-2">Concentric <b>sphere</b>, radius r</td>
                <td className="py-2"><F>{`E\\cdot4\\pi r^2`}</F></td>
              </tr>
              <tr className="border-b border-slate-200">
                <td className="pr-4 py-2">Cylindrical (infinite line / long wire)</td>
                <td className="pr-4 py-2">Coaxial <b>cylinder</b>, radius r, length L</td>
                <td className="py-2"><F>{`E\\cdot2\\pi r L`}</F></td>
              </tr>
              <tr>
                <td className="pr-4 py-2">Planar (infinite sheet, conductor surface)</td>
                <td className="pr-4 py-2">Small <b>pillbox</b> through the surface</td>
                <td className="py-2"><F>{`E\\cdot A`}</F> per live cap</td>
              </tr>
            </tbody>
          </table>
        </div>
        <Callout kind="tip">
          The 4-step recipe: <b>①</b> spot the symmetry → <b>②</b> draw the matching surface <i>through the point where you want E</i> → <b>③</b> write Φ = E × (area where E is perpendicular; parallel parts give zero) → <b>④</b> set it equal to <F>{`q_{\\text{enc}}/\\varepsilon_0`}</F> and solve for E. Every derivation below is these four steps.
        </Callout>
      </Section>

      <Section title="3️⃣ Derivation 1 — spherical shell (and point charge)">
        <p className="text-sm leading-relaxed"><b>Outside</b> (<F>r &gt; R</F>): the concentric Gaussian sphere encloses all of <F>Q</F>:</p>
        <FBlock>{`E\\cdot4\\pi r^2 = \\frac{Q}{\\varepsilon_0} \\quad\\Rightarrow\\quad E = \\frac{kQ}{r^2}`}</FBlock>
        <p className="text-sm leading-relaxed">
          — identical to a point charge at the centre. <b>Inside</b> (<F>r &lt; R</F>): the Gaussian sphere encloses <i>nothing</i>:
        </p>
        <FBlock>{`q_{\\text{enc}} = 0 \\quad\\Rightarrow\\quad E = 0 \\ \\text{everywhere inside}`}</FBlock>
        <p className="text-sm leading-relaxed">The E–r graph: flat zero, a jump to <F>{`kQ/R^2`}</F> at the surface, then a <F>{`1/r^2`}</F> fall.</p>
      </Section>

      <Section title="4️⃣ Derivation 2 — uniformly charged solid sphere">
        <p className="text-sm leading-relaxed">
          <b>Outside</b>: same as before, <F>{`E = kQ/r^2`}</F>. <b>Inside</b> (<F>r &lt; R</F>) is where it gets interesting — the Gaussian sphere encloses only the charge within radius <F>r</F>:
        </p>
        <FBlock>{`q_{\\text{enc}} = Q\\,\\frac{r^3}{R^3} \\quad\\Rightarrow\\quad E\\cdot4\\pi r^2 = \\frac{Qr^3}{\\varepsilon_0 R^3} \\quad\\Rightarrow\\quad E = \\frac{kQr}{R^3}`}</FBlock>
        <Callout kind="formula">
          Inside a solid sphere, <b>E grows linearly with r</b> (<F>{`E \\propto r`}</F>), peaks at the surface (<F>{`kQ/R^2`}</F>), then falls as <F>{`1/r^2`}</F>. Also handy: <F>{`E = \\rho r/(3\\varepsilon_0)`}</F> in terms of the charge density.
        </Callout>
        <div className="card p-4 bg-slate-50 border-slate-200">
          <p className="font-semibold text-sm mb-1">The two E–r graphs (a NEET picture-question staple)</p>
          <ul className="list-disc pl-5 space-y-1 text-sm">
            <li><b>Shell</b>: zero → jump at <F>r = R</F> → <F>{`1/r^2`}</F> decay.</li>
            <li><b>Solid sphere</b>: straight line from the origin → peak at <F>r = R</F> → <F>{`1/r^2`}</F> decay.</li>
          </ul>
          <p className="text-sm mt-1">The sim below draws both, live, as you slide the Gaussian sphere.</p>
        </div>
      </Section>

      <Section title="5️⃣ Derivation 3 — infinite line charge">
        <p className="text-sm leading-relaxed">
          Line with density <F>\lambda</F> (C/m). Coaxial cylinder of radius <F>r</F>, length <F>L</F>: E is radial, so the flat caps get zero flux and the curved wall gets all of it:
        </p>
        <FBlock>{`E\\cdot2\\pi rL = \\frac{\\lambda L}{\\varepsilon_0} \\quad\\Rightarrow\\quad E = \\frac{\\lambda}{2\\pi\\varepsilon_0 r} = \\frac{2k\\lambda}{r}`}</FBlock>
        <p className="text-sm leading-relaxed">Falls as <F>1/r</F> — gentler than a point charge. Remember the ladder: point <F>{`1/r^2`}</F>, line <F>1/r</F>, sheet constant.</p>
      </Section>

      <Section title="6️⃣ Derivation 4 — infinite sheet vs conductor's surface">
        <div className="card p-4 bg-slate-50 border-slate-200">
          <p className="font-semibold text-sm mb-1">Thin infinite sheet (density <F>\sigma</F>)</p>
          <p className="text-sm">Pillbox pokes through the sheet; field exits through <b>both</b> caps:</p>
          <FBlock>{`2EA = \\frac{\\sigma A}{\\varepsilon_0} \\quad\\Rightarrow\\quad E = \\frac{\\sigma}{2\\varepsilon_0}\\ \\ \\text{(independent of distance!)}`}</FBlock>
        </div>
        <div className="card p-4 bg-slate-50 border-slate-200 mt-3">
          <p className="font-semibold text-sm mb-1">Just outside a charged conductor</p>
          <p className="text-sm">Same pillbox — but the inner cap now sits <i>inside the metal</i>, where E = 0. Only ONE cap is live:</p>
          <FBlock>{`EA = \\frac{\\sigma A}{\\varepsilon_0} \\quad\\Rightarrow\\quad E = \\frac{\\sigma}{\\varepsilon_0}`}</FBlock>
        </div>
        <Callout kind="formula">
          The eternal confusion, settled: sheet ⇒ <F>{`\\sigma/2\\varepsilon_0`}</F> (two live caps), conductor surface ⇒ <F>{`\\sigma/\\varepsilon_0`}</F> (one live cap). Same law — different bookkeeping. If a question says "conducting", the 2 disappears.
        </Callout>
      </Section>

      <Section title="7️⃣ Worked Examples">
        <div className="card p-4 bg-slate-50 border-slate-200">
          <p className="font-semibold text-sm mb-1">Example 1 — Inside a solid sphere</p>
          <p className="text-sm">A solid sphere of radius <F>R = 20</F> cm carries <F>{`Q = 8\\,\\mu\\text{C}`}</F> uniformly. Find E at <F>r = 10</F> cm.</p>
          <FBlock>{`E = \\frac{kQr}{R^3} = \\frac{9\\times10^9\\times8\\times10^{-6}\\times0.1}{(0.2)^3} = 9\\times10^5\\ \\text{N/C}`}</FBlock>
        </div>
        <div className="card p-4 bg-slate-50 border-slate-200 mt-3">
          <p className="font-semibold text-sm mb-1">Example 2 — Line charge from its field</p>
          <p className="text-sm">The field 2 cm from a long straight wire is <F>{`9\\times10^4`}</F> N/C. Find <F>\lambda</F>.</p>
          <FBlock>{`\\lambda = \\frac{E\\,r}{2k} = \\frac{9\\times10^4\\times0.02}{2\\times9\\times10^9} = 1\\times10^{-7}\\ \\text{C/m} = 0.1\\ \\mu\\text{C/m}`}</FBlock>
        </div>
        <div className="card p-4 bg-slate-50 border-slate-200 mt-3">
          <p className="font-semibold text-sm mb-1">Example 3 — Inside vs outside ratio</p>
          <p className="text-sm">For a uniformly charged solid sphere, compare E at <F>r = R/2</F> and <F>r = 2R</F>.</p>
          <FBlock>{`E(R/2) = \\frac{kQ}{2R^2}, \\qquad E(2R) = \\frac{kQ}{4R^2} \\quad\\Rightarrow\\quad E(R/2) : E(2R) = 2 : 1`}</FBlock>
          <p className="text-sm">The interior point wins! Linear growth inside beats inverse-square decay outside here.</p>
        </div>
      </Section>

      <Section title="8️⃣ Traps to avoid">
        <Callout kind="warning">
          <ul className="list-disc pl-5 space-y-1">
            <li>Wrapping a sphere around a <b>finite</b> rod — no symmetry, E varies over the surface, the integral won't collapse. Gauss stays valid but tells you nothing simple.</li>
            <li>Using the full <F>Q</F> inside a solid sphere — enclosed charge is <F>{`Q\\,r^3/R^3`}</F>.</li>
            <li>Swapping <F>{`\\sigma/2\\varepsilon_0`}</F> (sheet) and <F>{`\\sigma/\\varepsilon_0`}</F> (conductor).</li>
            <li>"E = 0 inside a shell, so V = 0 too" — V stays constant at <F>kQ/R</F> inside; see <Link to="/electrostatics/potential" className="text-fuchsia-700 font-semibold underline">Electric Potential</Link>.</li>
            <li>Drawing the solid-sphere E–r graph starting from a nonzero value at r = 0 — it starts at <b>zero</b> at the centre and rises linearly.</li>
            <li>Forgetting the surface must pass <b>through the point</b> where you want E.</li>
          </ul>
        </Callout>
      </Section>

      <Section title="🎮 Try it — slide a Gaussian sphere through the charge">
        <GaussianSurfaceSim />
      </Section>

      <Section title="🎯 Concept MCQs">
        <ScoreBoard topicId="electro.gaussian-surfaces" />
        <div className="mt-4">
          <MCQQuiz topicId="electro.gaussian-surfaces" title="Choosing the Gaussian Surface MCQs" questions={gaussianSurfaceMCQs} />
        </div>
      </Section>
    </TopicPage>
  )
}
