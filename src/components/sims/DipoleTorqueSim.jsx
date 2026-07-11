import { useEffect, useRef, useState } from 'react'
import Slider from '../ui/Slider.jsx'
import { useAnimationFrame } from '../../hooks/useAnimationFrame.js'

// display-scale constants chosen so the swing is watchable (a few seconds per cycle)
const P = 2e-7 // C·m
const I = 5e-3 // kg·m²

export default function DipoleTorqueSim() {
  const [E4, setE4] = useState(5) // field in units of 10⁴ N/C
  const [theta0, setTheta0] = useState(60) // release angle, degrees
  const [running, setRunning] = useState(false)
  const canvasRef = useRef(null)
  const thetaRef = useRef((theta0 * Math.PI) / 180)
  const omegaRef = useRef(0)
  const [, forceTick] = useState(0) // refresh readouts while animating

  const E = E4 * 1e4
  const pE = P * E
  const Tsmall = 2 * Math.PI * Math.sqrt(I / pE)

  const draw = () => {
    const c = canvasRef.current
    if (!c) return
    const ctx = c.getContext('2d')
    const W = c.width, H = c.height
    ctx.clearRect(0, 0, W, H)
    const cx = W / 2, cy = H / 2
    const th = thetaRef.current

    // uniform field arrows (left to right)
    ctx.strokeStyle = '#cbd5e1'; ctx.fillStyle = '#cbd5e1'; ctx.lineWidth = 2
    for (let j = 0; j < 5; j++) {
      const y = 40 + j * 55
      ctx.beginPath(); ctx.moveTo(30, y); ctx.lineTo(110, y); ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(110, y); ctx.lineTo(101, y - 5); ctx.lineTo(101, y + 5)
      ctx.closePath(); ctx.fill()
      ctx.beginPath(); ctx.moveTo(470, y); ctx.lineTo(550, y); ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(550, y); ctx.lineTo(541, y - 5); ctx.lineTo(541, y + 5)
      ctx.closePath(); ctx.fill()
    }
    ctx.fillStyle = '#94a3b8'; ctx.font = 'bold 12px Inter'
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.fillText('E →', 70, 22)

    // dipole rod: p points from −q to +q, at angle th above +x
    const L = 70
    const xp = cx + L * Math.cos(th), yp = cy - L * Math.sin(th)
    const xm = cx - L * Math.cos(th), ym = cy + L * Math.sin(th)
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 5
    ctx.beginPath(); ctx.moveTo(xm, ym); ctx.lineTo(xp, yp); ctx.stroke()
    // pivot
    ctx.fillStyle = '#0f172a'
    ctx.beginPath(); ctx.arc(cx, cy, 4, 0, 2 * Math.PI); ctx.fill()
    // charges
    ctx.fillStyle = '#dc2626'
    ctx.beginPath(); ctx.arc(xp, yp, 14, 0, 2 * Math.PI); ctx.fill()
    ctx.fillStyle = '#2563eb'
    ctx.beginPath(); ctx.arc(xm, ym, 14, 0, 2 * Math.PI); ctx.fill()
    ctx.fillStyle = '#fff'; ctx.font = 'bold 15px Inter'
    ctx.fillText('+', xp, yp + 1)
    ctx.fillText('−', xm, ym + 1)

    // angle arc between p and E
    ctx.strokeStyle = '#c026d3'; ctx.lineWidth = 1.5
    ctx.beginPath(); ctx.arc(cx, cy, 26, 0, -th, th > 0); ctx.stroke()
    ctx.fillStyle = '#c026d3'; ctx.font = 'bold 12px Inter'
    const midAng = th / 2
    ctx.fillText('θ', cx + 38 * Math.cos(midAng), cy - 38 * Math.sin(midAng))

    // torque indicator (restoring, toward θ = 0)
    const tau = pE * Math.sin(th)
    if (Math.abs(Math.sin(th)) > 0.05) {
      const dir = Math.sin(th) > 0 ? 1 : -1 // torque rotates p toward the field
      ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 3
      const r0 = 46
      const a0 = -th + dir * 0.15
      const a1 = -th + dir * 0.85
      ctx.beginPath(); ctx.arc(cx, cy, r0, a0, a1, dir < 0); ctx.stroke()
      const ex = cx + r0 * Math.cos(a1), ey = cy + r0 * Math.sin(a1)
      const tang = a1 + (dir > 0 ? Math.PI / 2 : -Math.PI / 2)
      ctx.fillStyle = '#f59e0b'
      ctx.beginPath()
      ctx.moveTo(ex + 8 * Math.cos(tang), ey + 8 * Math.sin(tang))
      ctx.lineTo(ex + 6 * Math.cos(tang + 2.5), ey + 6 * Math.sin(tang + 2.5))
      ctx.lineTo(ex + 6 * Math.cos(tang - 2.5), ey + 6 * Math.sin(tang - 2.5))
      ctx.closePath(); ctx.fill()
      ctx.font = 'bold 11px Inter'
      ctx.fillText('τ', cx + (r0 + 12) * Math.cos(-th + dir * 0.5), cy + (r0 + 12) * Math.sin(-th + dir * 0.5))
    }
    ctx.textAlign = 'start'; ctx.textBaseline = 'alphabetic'
  }

  // reset when parameters change
  useEffect(() => {
    thetaRef.current = (theta0 * Math.PI) / 180
    omegaRef.current = 0
    draw()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [E4, theta0])

  useAnimationFrame((dt) => {
    const h = Math.min(dt, 0.04)
    // semi-implicit Euler for θ̈ = −(pE/I)·sinθ
    omegaRef.current += -((pE / I) * Math.sin(thetaRef.current)) * h
    thetaRef.current += omegaRef.current * h
    draw()
    forceTick((t) => t + 1)
  }, running)

  const reset = () => {
    setRunning(false)
    thetaRef.current = (theta0 * Math.PI) / 180
    omegaRef.current = 0
    draw()
    forceTick((t) => t + 1)
  }

  const thNow = thetaRef.current
  const thDeg = ((thNow * 180) / Math.PI) % 360
  const tauNow = pE * Math.sin(thNow)
  const Unow = -pE * Math.cos(thNow)

  return (
    <div className="card p-4">
      <canvas ref={canvasRef} width={580} height={300} className="w-full bg-slate-50 rounded-xl" />
      <div className="grid sm:grid-cols-2 gap-4 mt-4">
        <Slider label="Field strength E" value={E4} min={1} max={10} step={1} unit=" ×10⁴ N/C" onChange={setE4} />
        <Slider label="Release angle θ₀" value={theta0} min={10} max={170} step={5} unit="°" onChange={setTheta0} />
      </div>
      <div className="flex gap-2 mt-3">
        <button onClick={() => setRunning((r) => !r)} className="btn btn-primary">
          {running ? 'Pause' : 'Release!'}
        </button>
        <button onClick={reset} className="btn btn-ghost">Reset</button>
      </div>
      <div className="grid grid-cols-4 gap-2 mt-4 text-center text-xs">
        <div className="bg-fuchsia-50 rounded-lg p-2">
          <div className="text-fuchsia-700">Angle θ</div>
          <div className="font-bold">{thDeg.toFixed(0)}°</div>
        </div>
        <div className="bg-amber-50 rounded-lg p-2">
          <div className="text-amber-700">Torque pE·sinθ</div>
          <div className="font-bold">{tauNow.toExponential(2)} N·m</div>
        </div>
        <div className="bg-violet-50 rounded-lg p-2">
          <div className="text-violet-700">Energy −pE·cosθ</div>
          <div className="font-bold">{Unow.toExponential(2)} J</div>
        </div>
        <div className="bg-sky-50 rounded-lg p-2">
          <div className="text-sky-700">T (small θ)</div>
          <div className="font-bold">{Tsmall.toFixed(2)} s</div>
        </div>
      </div>
      <p className="text-xs text-slate-500 mt-3">
        The torque always twists <b>p toward E</b> — so the dipole overshoots, swings back, and oscillates like a compass needle.
        For small θ₀ (≲ 20°) the swing time matches T = 2π√(I/pE); crank θ₀ up and watch it run slower — SHM is a small-angle story.
        Note the net <b>force</b> is zero the whole time: the field is uniform, only the torque acts.
      </p>
    </div>
  )
}
