import ChapterLanding from '../components/layout/ChapterLanding.jsx'

const topics = [
  {
    id: 'electro.properties',
    to: '/electrostatics/properties',
    title: 'Properties of Charge',
    blurb: "Two kinds of charge, quantization (q = ne), conservation, and the three ways to charge a body.",
  },
  {
    id: 'electro.coulomb',
    to: '/electrostatics/coulomb',
    title: "Coulomb's Law",
    blurb: "F = k q₁q₂/r² — the inverse-square law in vacuum and inside a dielectric, plus superposition.",
  },
  {
    id: 'electro.equilibrium',
    to: '/electrostatics/equilibrium',
    title: 'Charge in Equilibrium',
    blurb: "Three-charge problems on a line — where to place a charge so the forces cancel, and when the equilibrium is stable.",
  },
  {
    id: 'electro.shm',
    to: '/electrostatics/shm',
    title: 'Charges Performing SHM',
    blurb: "Nudge a charge off its equilibrium and it oscillates — the F = −kx recipe, ring-axis SHM, and the charged pendulum.",
  },
  {
    id: 'electro.field',
    to: '/electrostatics/field',
    title: 'Electric Field',
    blurb: "E = F/q₀, field of a point charge, superposition, field lines, and the standard results for line / sheet / ring / dipole.",
  },
  {
    id: 'electro.dipole',
    to: '/electrostatics/dipole',
    title: 'Electric Dipole',
    blurb: "p = q·2a, axial & equatorial fields, torque τ = pE sinθ, energy U = −pE cosθ, and angular SHM in a uniform field.",
  },
  {
    id: 'electro.work-energy',
    to: '/electrostatics/work-energy',
    title: 'Work & Kinetic Energy',
    blurb: "Work done by/against the electric field, KE gained by an accelerated charge, and the path-independence of electrostatic work.",
  },
  {
    id: 'electro.potential',
    to: '/electrostatics/potential',
    title: 'Electric Potential',
    blurb: "V = kq/r, scalar superposition, PE of charge systems, equipotentials, E = −dV/dr, and the shell/sphere potential graphs.",
  },
  {
    id: 'electro.flux',
    to: '/electrostatics/flux',
    title: 'Electric Flux',
    blurb: "Φ = E·A·cos θ, the area-vector convention, flux through closed surfaces, and a one-line peek at Gauss's law.",
  },
  {
    id: 'electro.gauss',
    to: '/electrostatics/gauss',
    title: "Gauss's Law",
    blurb: "Φ = q_enc/ε₀ — flux ignores shape and position, cubes and hemispheres, and when Gauss's law is actually useful.",
  },
  {
    id: 'electro.gaussian-surfaces',
    to: '/electrostatics/gaussian-surfaces',
    title: 'Choosing the Gaussian Surface',
    blurb: "The problem-solving playbook: symmetry → surface, the six standard derivations, and the E–r graphs NEET loves.",
  },
  {
    id: 'electro.pyq',
    to: '/electrostatics/pyq',
    title: 'NEET PYQs',
    blurb: "Mixed previous-year questions covering every sub-topic in Electrostatics.",
  },
]

export default function ChapterElectrostatics() {
  return (
    <ChapterLanding
      title="Electrostatics"
      blurb="Static charges, the forces they exert, and the fields they fill space with. From the tiny e = 1.6×10⁻¹⁹ C to the inverse-square Coulomb law and the idea of an electric field, this chapter is the bedrock of every electricity question in NEET — and a NEET favourite."
      accent="fuchsia"
      topics={topics}
    />
  )
}
