import { useEffect, useRef, useState } from 'react'
import Slider from '../ui/Slider.jsx'

const K = 9e9
const R = 0.2 // m — radius of the charged sphere/shell
const PX_PER_R = 46

export default function GaussianSurfaceSim() {
  const [mode, setMode] = useState('shell') // 'shell' | 'solid'
  const [rF, setRF] = useState(1.5) // Gaussian radius in units of R
  const [Q, setQ] = useState(5) // µC
  const canvasRef = useRef(null)

  const Qc = Q * 1e-6
  const Efield = (rm) => {
    if (rm <= 0) return 0
    if (mode === 'shell') return rm < R ? 0 : (K * Qc) / (rm * rm)
    return rm < R ? (K * Qc * rm) / (R * R * R) : (K * Qc) / (rm * rm)
  }
  const r = rF * R
  const Er = Efield(r)
  const Emax = (K * Qc) / (R * R)
  const qEnc = mode === 'shell' ? (rF < 1 ? 0 : Q) : rF < 1 ? Q * rF * rF * rF : Q
  const regime =
    rF < 1
      ? mode === 'shell'
        ? 'inside shell — E = 0'
        : 'inside solid sphere — E ∝ r'
      : 'outside — E ∝ 1/r²'

  useEffect(() => {
    const c = canvasRef.current
    if (!c) return
    const ctx = c.getContext('2d')
    const W = c.width, H = c.height
    ctx.clearRect(0, 0, W, H)

    // ---- left: cross-section ----
    const cx = 140, cy = 150
    const Rpx = PX_PER_R
    if (mode === 'solid') {
      const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, Rpx)
      grad.addColorStop(0, '#f0abfc')
      grad.addColorStop(1, '#c026d3')
      ctx.fillStyle = grad
      ctx.beginPath(); ctx.arc(cx, cy, Rpx, 0, 2 * Math.PI); ctx.fill()
    } else {
      ctx.strokeStyle = '#c026d3'; ctx.lineWidth = 6
      ctx.beginPath(); ctx.arc(cx, cy, Rpx, 0, 2 * Math.PI); ctx.stroke()
    }
    ctx.fillStyle = '#0f172a'; ctx.font = 'bold 11px Inter'
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.fillText(mode === 'shell' ? 'shell' : 'solid', cx, cy + Rpx + 14)
    ctx.fillText(`+${Q}µC`, cx, mode === 'shell' ? cy : cy - Rpx - 12)

    // Gaussian surface (dashed green) + field arrows on it
    const rPx = rF * PX_PER_R
    ctx.strokeStyle = '#16a34a'; ctx.lineWidth = 1.5
    ctx.setLineDash([5, 4])
    ctx.beginPath(); ctx.arc(cx, cy, rPx, 0, 2 * Math.PI); ctx.stroke()
    ctx.setLineDash([])
    const arrowLen = Emax > 0 ? (Er / Emax) * 24 : 0
    if (arrowLen > 0.5) {
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4
        const x0 = cx + rPx * Math.cos(ang)
        const y0 = cy + rPx * Math.sin(ang)
        const x1 = cx + (rPx + arrowLen) * Math.cos(ang)
        const y1 = cy + (rPx + arrowLen) * Math.sin(ang)
        ctx.strokeStyle = '#16a34a'; ctx.lineWidth = 2
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke()
        ctx.beginPath()
        ctx.moveTo(x1, y1)
        ctx.lineTo(x1 - 6 * Math.cos(ang - 0.4), y1 - 6 * Math.sin(ang - 0.4))
        ctx.lineTo(x1 - 6 * Math.cos(ang + 0.4), y1 - 6 * Math.sin(ang + 0.4))
        ctx.closePath(); ctx.fillStyle = '#16a34a'; ctx.fill()
      }
    }
    ctx.fillStyle = '#16a34a'; ctx.font = 'bold 11px Inter'
    ctx.fillText(`r = ${rF.toFixed(2)} R`, cx, cy - rPx - 8)

    // ---- right: E vs r graph ----
    const gx0 = 320, gx1 = 560, gy0 = 260, gy1 = 45
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1
    ctx.beginPath(); ctx.moveTo(gx0, gy1 - 5); ctx.lineTo(gx0, gy0); ctx.lineTo(gx1, gy0); ctx.stroke()
    ctx.fillStyle = '#64748b'; ctx.font = '10px Inter'
    ctx.fillText('E', gx0 - 10, gy1)
    ctx.fillText('r', gx1 + 8, gy0)
    // r = R marker
    const xAtR = gx0 + ((gx1 - gx0) * 1) / 3
    ctx.strokeStyle = '#e2e8f0'
    ctx.beginPath(); ctx.moveTo(xAtR, gy0); ctx.lineTo(xAtR, gy1); ctx.stroke()
    ctx.fillStyle = '#64748b'
    ctx.fillText('R', xAtR, gy0 + 10)
    ctx.fillText('2R', gx0 + ((gx1 - gx0) * 2) / 3, gy0 + 10)
    ctx.fillText('3R', gx1, gy0 + 10)
    // curve
    ctx.strokeStyle = '#c026d3'; ctx.lineWidth = 2.5
    ctx.beginPath()
    const N = 150
    for (let i = 0; i <= N; i++) {
      const rr = (3 * R * i) / N
      const px = gx0 + ((gx1 - gx0) * i) / N
      const py = gy0 - (Efield(rr) / (Emax * 1.06)) * (gy0 - gy1)
      if (i === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.stroke()
    // current point
    const pxNow = gx0 + ((gx1 - gx0) * Math.min(rF, 3)) / 3
    const pyNow = gy0 - (Er / (Emax * 1.06)) * (gy0 - gy1)
    ctx.strokeStyle = '#16a34a'; ctx.setLineDash([4, 3])
    ctx.beginPath(); ctx.moveTo(pxNow, gy0); ctx.lineTo(pxNow, pyNow); ctx.stroke()
    ctx.setLineDash([])
    ctx.fillStyle = '#16a34a'
    ctx.beginPath(); ctx.arc(pxNow, pyNow, 5, 0, 2 * Math.PI); ctx.fill()
    ctx.textAlign = 'start'; ctx.textBaseline = 'alphabetic'
  }, [mode, rF, Q])

  return (
    <div className="card p-4">
      <div className="flex gap-2 mb-3">
        <button
          onClick={() => setMode('shell')}
          className={mode === 'shell' ? 'btn btn-primary' : 'btn btn-ghost'}
        >
          Hollow shell
        </button>
        <button
          onClick={() => setMode('solid')}
          className={mode === 'solid' ? 'btn btn-primary' : 'btn btn-ghost'}
        >
          Solid sphere
        </button>
      </div>
      <canvas ref={canvasRef} width={580} height={300} className="w-full bg-slate-50 rounded-xl" />
      <div className="grid sm:grid-cols-2 gap-4 mt-4">
        <Slider label="Gaussian radius r" value={rF} min={0.1} max={3} step={0.05} unit=" ×R" onChange={setRF} />
        <Slider label="Charge Q" value={Q} min={1} max={10} step={1} unit=" µC" onChange={setQ} />
      </div>
      <div className="grid grid-cols-3 gap-2 mt-4 text-center text-xs">
        <div className="bg-fuchsia-50 rounded-lg p-2">
          <div className="text-fuchsia-700">Enclosed charge</div>
          <div className="font-bold">{qEnc.toFixed(2)} µC</div>
        </div>
        <div className="bg-violet-50 rounded-lg p-2">
          <div className="text-violet-700">E on the surface</div>
          <div className="font-bold">{Er === 0 ? '0' : Er.toExponential(2)} N/C</div>
        </div>
        <div className="bg-emerald-50 rounded-lg p-2">
          <div className="text-emerald-700">Regime</div>
          <div className="font-bold">{regime}</div>
        </div>
      </div>
      <p className="text-xs text-slate-500 mt-3">
        Slide the dashed <b>Gaussian sphere</b> through the charge distribution and watch E respond to the <b>enclosed</b> charge only.
        Shell: E = 0 inside, then a jump to kQ/r². Solid sphere: E climbs linearly (q_enc grows as r³) to a peak at the surface, then falls as 1/r².
        The right-hand graph is exactly the E–r figure NEET asks you to identify.
      </p>
    </div>
  )
}
