import { useEffect, useRef, useState } from 'react'
import Slider from '../ui/Slider.jsx'
import { useAnimationFrame } from '../../hooks/useAnimationFrame.js'

const K = 9e9
const QSMALL = 1e-6 // |q| of the oscillating charge (it's negative)
const M = 1e-3 // kg

export default function RingSHMSim() {
  const [Q, setQ] = useState(5) // ring charge, µC
  const [Rcm, setRcm] = useState(20) // ring radius, cm
  const [x0f, setX0f] = useState(0.2) // release amplitude, ×R
  const [running, setRunning] = useState(false)
  const canvasRef = useRef(null)
  const xRef = useRef(0)
  const vRef = useRef(0)
  const tRef = useRef(0)
  const lastCrossRef = useRef(null)
  const TmeasRef = useRef(null)
  const [, forceTick] = useState(0)

  const R = Rcm / 100
  const kQq = K * Q * 1e-6 * QSMALL
  const Tpred = 2 * Math.PI * Math.sqrt((M * R * R * R) / kQq)
  // slow-motion factor: one predicted period plays out over ~4 wall-clock seconds
  const simRate = Tpred / 4

  const draw = () => {
    const c = canvasRef.current
    if (!c) return
    const ctx = c.getContext('2d')
    const W = c.width, H = c.height
    ctx.clearRect(0, 0, W, H)
    const cx = 150, cy = 150
    const xHalfSpan = 0.75 * R // metres shown on each side
    const pxPerM = 180 / xHalfSpan

    // axis line
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1.5
    ctx.setLineDash([6, 5])
    ctx.beginPath(); ctx.moveTo(40, cy); ctx.lineTo(W - 30, cy); ctx.stroke()
    ctx.setLineDash([])

    // turning-point markers
    const x0 = x0f * R
    ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 1.5
    for (const s of [-1, 1]) {
      const px = cx + s * x0 * pxPerM
      ctx.beginPath(); ctx.moveTo(px, cy - 14); ctx.lineTo(px, cy + 14); ctx.stroke()
    }
    ctx.fillStyle = '#f59e0b'; ctx.font = 'bold 10px Inter'
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.fillText('−x₀', cx - x0 * pxPerM, cy + 26)
    ctx.fillText('+x₀', cx + x0 * pxPerM, cy + 26)

    // ring (drawn as an ellipse seen edge-on, centred at the origin)
    const ry = 90
    ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 6
    ctx.beginPath(); ctx.ellipse(cx, cy, 16, ry, 0, 0, 2 * Math.PI); ctx.stroke()
    ctx.fillStyle = '#dc2626'; ctx.font = 'bold 12px Inter'
    ctx.fillText(`+${Q}µC ring`, cx, cy - ry - 14)
    ctx.font = 'bold 10px Inter'
    ctx.fillText(`R = ${Rcm} cm`, cx, cy + ry + 14)

    // the oscillating negative charge
    const px = cx + xRef.current * pxPerM
    ctx.fillStyle = '#2563eb'
    ctx.beginPath(); ctx.arc(px, cy, 11, 0, 2 * Math.PI); ctx.fill()
    ctx.fillStyle = '#fff'; ctx.font = 'bold 13px Inter'
    ctx.fillText('−', px, cy + 1)
    ctx.textAlign = 'start'; ctx.textBaseline = 'alphabetic'
  }

  const reset = () => {
    setRunning(false)
    xRef.current = x0f * R
    vRef.current = 0
    tRef.current = 0
    lastCrossRef.current = null
    TmeasRef.current = null
    draw()
    forceTick((t) => t + 1)
  }

  // re-initialise when parameters change
  useEffect(() => {
    xRef.current = x0f * R
    vRef.current = 0
    tRef.current = 0
    lastCrossRef.current = null
    TmeasRef.current = null
    draw()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [Q, Rcm, x0f])

  useAnimationFrame((dt) => {
    const hWall = Math.min(dt, 0.04)
    // sub-step for stability
    const steps = 8
    const h = (hWall * simRate) / steps
    for (let i = 0; i < steps; i++) {
      const x = xRef.current
      const denom = Math.pow(R * R + x * x, 1.5)
      const a = (-(kQq / M) * x) / denom
      const vPrev = vRef.current
      vRef.current += a * h
      xRef.current += vRef.current * h
      tRef.current += h
      // period = time between upward zero-crossings of v... measure via x sign flips of v
      if (vPrev <= 0 && vRef.current > 0 && Math.abs(x) > 0) {
        if (lastCrossRef.current != null) TmeasRef.current = tRef.current - lastCrossRef.current
        lastCrossRef.current = tRef.current
      }
    }
    draw()
    forceTick((t) => t + 1)
  }, running)

  return (
    <div className="card p-4">
      <canvas ref={canvasRef} width={580} height={300} className="w-full bg-slate-50 rounded-xl" />
      <div className="grid sm:grid-cols-3 gap-4 mt-4">
        <Slider label="Ring charge Q" value={Q} min={1} max={10} step={1} unit=" µC" onChange={setQ} />
        <Slider label="Ring radius R" value={Rcm} min={10} max={50} step={5} unit=" cm" onChange={setRcm} />
        <Slider label="Release point x₀" value={x0f} min={0.05} max={0.6} step={0.05} unit=" ×R" onChange={setX0f} />
      </div>
      <div className="flex gap-2 mt-3">
        <button onClick={() => setRunning((r) => !r)} className="btn btn-primary">
          {running ? 'Pause' : 'Release!'}
        </button>
        <button onClick={reset} className="btn btn-ghost">Reset</button>
      </div>
      <div className="grid grid-cols-2 gap-2 mt-4 text-center text-xs">
        <div className="bg-violet-50 rounded-lg p-2">
          <div className="text-violet-700">SHM prediction T = 2π√(mR³/kQq)</div>
          <div className="font-bold">{(Tpred * 1000).toFixed(1)} ms</div>
        </div>
        <div className="bg-emerald-50 rounded-lg p-2">
          <div className="text-emerald-700">Measured period (exact force)</div>
          <div className="font-bold">
            {TmeasRef.current ? `${(TmeasRef.current * 1000).toFixed(1)} ms` : 'let it swing…'}
          </div>
        </div>
      </div>
      <p className="text-xs text-slate-500 mt-3">
        The − charge is attracted back to the ring's centre from either side — a restoring force, so it oscillates
        (shown in slow motion). Release it close to the centre (x₀ ≲ 0.2R) and the measured period matches the SHM
        formula. Drag x₀ out to 0.6R and watch the measured period drift away from the prediction — the force is
        only linear near the centre. That's the meaning of "SHM for x ≪ R".
      </p>
    </div>
  )
}
