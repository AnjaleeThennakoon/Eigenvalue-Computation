import React, { useState, useCallback } from 'react'
import axios from 'axios'
import MatrixInput from './components/MatrixInput'
import VectorInput from './components/VectorInput'
import IterationTable from './components/IterationTable'
import ConvergenceChart from './components/ConvergenceChart'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
})

// ── helpers ──────────────────────────────────────────────────────
const makeMatrix = (n, fill = '') =>
  Array.from({ length: n }, () => Array(n).fill(fill))

const makeVector = (n, fill = '1') => Array(n).fill(fill)

const randomMatrix = n =>
  Array.from({ length: n }, () =>
    Array.from({ length: n }, () => (Math.floor(Math.random() * 19) - 9).toString())
  )

// ── main component ───────────────────────────────────────────────
export default function App() {
  const [size, setSize] = useState(3)
  const [customSize, setCustomSize] = useState('')
  const [showCustom, setShowCustom] = useState(false)

  const [matrix, setMatrix] = useState(makeMatrix(3, ''))
  const [vector, setVector] = useState(makeVector(3))
  const [maxIter, setMaxIter] = useState('100')
  const [tolerance, setTolerance] = useState('1e-6')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [result, setResult] = useState(null)
  const [showIterTable, setShowIterTable] = useState(true)

  // ── size change ──────────────────────────────────────────────
  const changeSize = useCallback(n => {
    setSize(n)
    setShowCustom(false)
    setMatrix(makeMatrix(n, ''))
    setVector(makeVector(n))
    setResult(null)
    setError(null)
  }, [])

  const applyCustomSize = () => {
    const n = parseInt(customSize, 10)
    if (isNaN(n) || n < 2 || n > 10) {
      setError('Custom size must be between 2 and 10.')
      return
    }
    setError(null)
    changeSize(n)
  }

  // ── clear ────────────────────────────────────────────────────
  const handleClear = () => {
    setMatrix(makeMatrix(size, ''))
    setVector(makeVector(size))
    setResult(null)
    setError(null)
    setMaxIter('100')
    setTolerance('1e-6')
  }

  // ── validate ─────────────────────────────────────────────────
  const validate = () => {
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (matrix[r][c] === '' || isNaN(Number(matrix[r][c]))) {
          return `Matrix cell (${r + 1},${c + 1}) is empty or invalid.`
        }
      }
    }
    for (let i = 0; i < size; i++) {
      if (vector[i] === '' || isNaN(Number(vector[i]))) {
        return `Initial vector component x₀[${i + 1}] is empty or invalid.`
      }
    }
    if (vector.every(v => Number(v) === 0)) return 'Initial vector cannot be all zeros.'
    const mi = parseInt(maxIter, 10)
    if (isNaN(mi) || mi < 1 || mi > 5000) return 'Max iterations must be 1–5000.'
    const tol = parseFloat(tolerance)
    if (isNaN(tol) || tol <= 0) return 'Tolerance must be a positive number.'
    return null
  }

  // ── compute ──────────────────────────────────────────────────
  const handleCompute = async () => {
    const err = validate()
    if (err) { setError(err); return }
    setError(null)
    setResult(null)
    setLoading(true)

    try {
      const payload = {
        matrix: matrix.map(row => row.map(Number)),
        initial_vector: vector.map(Number),
        max_iterations: parseInt(maxIter, 10),
        tolerance: parseFloat(tolerance),
      }
      const { data } = await api.post('/power-method', payload)
      setResult(data)
    } catch (e) {
      const msg = e.response?.data?.detail || e.message || 'Computation failed.'
      setError(typeof msg === 'string' ? msg : JSON.stringify(msg))
    } finally {
      setLoading(false)
    }
  }

  // ── ui ───────────────────────────────────────────────────────
  return (
    <div className="min-h-screen py-10 px-4">
      {/* ── Header ── */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-3 bg-white/15 backdrop-blur-sm
                        border border-white/30 rounded-2xl px-5 py-2 mb-4">
          <span className="text-2xl">∑</span>
          <span className="text-white/90 font-semibold text-sm tracking-wide">
            Numerical Methods
          </span>
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-3 drop-shadow-lg">
          Eigenvalue Computation
        </h1>
        <p className="text-white/80 text-lg font-medium">
          Power Method (Iterative) · Rayleigh Quotient
        </p>
      </div>

      {/* ── Main Card ── */}
      <div className="max-w-5xl mx-auto">
        <div className="card">

          {/* ── Size Selector ── */}
          <div className="section-card mb-6">
            <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">
              Matrix Size
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              {[2, 3, 4, 5].map(n => (
                <button
                  key={n}
                  id={`size-btn-${n}`}
                  className={`size-btn ${size === n && !showCustom ? 'active' : ''}`}
                  onClick={() => changeSize(n)}
                >
                  {n}×{n}
                </button>
              ))}
              <button
                id="size-btn-custom"
                className={`size-btn ${showCustom ? 'active' : ''}`}
                onClick={() => setShowCustom(v => !v)}
              >
                Custom
              </button>
              {showCustom && (
                <div className="flex items-center gap-2">
                  <input
                    id="custom-size-input"
                    type="number"
                    min={2}
                    max={10}
                    value={customSize}
                    onChange={e => setCustomSize(e.target.value)}
                    placeholder="n"
                    className="matrix-cell w-16"
                  />
                  <button className="btn-outline" onClick={applyCustomSize}>Apply</button>
                </div>
              )}
            </div>
          </div>

          {/* ── Matrix + Vector side by side ── */}
          <div className="grid md:grid-cols-3 gap-6 mb-6">
            <div className="md:col-span-2 section-card">
              <MatrixInput
                size={size}
                matrix={matrix}
                onChange={setMatrix}
                onRandomize={() => { setMatrix(randomMatrix(size)); setResult(null) }}
              />
            </div>
            <div className="section-card">
              <VectorInput
                size={size}
                vector={vector}
                onChange={setVector}
              />
            </div>
          </div>

          {/* ── Settings ── */}
          <div className="section-card mb-6">
            <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">
              Settings
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1" htmlFor="max-iter">
                  Max Iterations
                </label>
                <input
                  id="max-iter"
                  type="number"
                  value={maxIter}
                  onChange={e => setMaxIter(e.target.value)}
                  className="matrix-cell"
                  min={1}
                  max={5000}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1" htmlFor="tolerance">
                  Tolerance
                </label>
                <input
                  id="tolerance"
                  type="text"
                  value={tolerance}
                  onChange={e => setTolerance(e.target.value)}
                  className="matrix-cell"
                  placeholder="1e-6"
                />
              </div>
              <div className="flex items-end">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    id="show-iter-table"
                    type="checkbox"
                    checked={showIterTable}
                    onChange={e => setShowIterTable(e.target.checked)}
                    className="w-4 h-4 accent-indigo-600"
                  />
                  <span className="text-sm text-slate-600 font-medium">Show iteration table</span>
                </label>
              </div>
            </div>
          </div>

          {/* ── Error ── */}
          {error && (
            <div id="error-message" className="flex items-start gap-3 bg-red-50 border border-red-200
                         rounded-xl px-4 py-3 mb-6 animate-fade-in-up">
              <span className="text-red-500 text-lg">⚠️</span>
              <p className="text-red-700 text-sm font-medium">{error}</p>
            </div>
          )}

          {/* ── Action Buttons ── */}
          <div className="flex flex-wrap gap-3 mb-8">
            <button
              id="btn-compute"
              className="btn-primary animate-pulse-glow"
              onClick={handleCompute}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner" style={{ width: 20, height: 20, borderWidth: 3 }} />
                  Computing...
                </>
              ) : (
                <>⚡ Compute Eigenvalue</>
              )}
            </button>
            <button id="btn-clear" className="btn-secondary" onClick={handleClear} disabled={loading}>
              ✕ Clear
            </button>
          </div>

          {/* ── Loading Spinner (full overlay for chart area) ── */}
          {loading && (
            <div className="flex flex-col items-center justify-center py-12 animate-fade-in-up">
              <div className="spinner mb-4"></div>
              <p className="text-slate-500 font-medium">Running Power Method iterations…</p>
            </div>
          )}

          {/* ── Results ── */}
          {result && !loading && (
            <div className="space-y-6">
              {/* ── Eigenvalue Result Card ── */}
              <div className="animate-fade-in-up rounded-2xl overflow-hidden border border-indigo-100
                              bg-gradient-to-br from-indigo-50 to-purple-50">
                <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-3 flex items-center gap-3">
                  <span className="text-white font-bold text-sm uppercase tracking-widest">Result</span>
                  {result.converged ? (
                    <span className="bg-green-400 text-white text-xs px-2 py-0.5 rounded-full font-semibold">
                      ✓ Converged in {result.total_iterations} steps
                    </span>
                  ) : (
                    <span className="bg-amber-400 text-white text-xs px-2 py-0.5 rounded-full font-semibold">
                      ⚠ Did not converge ({result.total_iterations} steps)
                    </span>
                  )}
                </div>
                <div className="px-6 py-5">
                  {/* Eigenvalue */}
                  <div className="mb-5">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
                      Dominant Eigenvalue (λ)
                    </p>
                    <div className="flex items-center gap-3">
                      <span className="text-3xl font-extrabold mono text-indigo-700 tracking-tight">
                        λ =
                      </span>
                      <span id="result-eigenvalue" className="eigenvalue-badge text-xl">
                        {result.eigenvalue}
                      </span>
                    </div>
                  </div>

                  {/* Eigenvector */}
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
                      Corresponding Eigenvector (normalized, L2)
                    </p>
                    <div className="flex flex-wrap gap-2 items-center">
                      <span className="text-slate-400 text-2xl font-light">[</span>
                      {result.eigenvector.map((v, i) => (
                        <span key={i} id={`result-eigvec-${i}`} className="eigenvector-item">
                          {Number(v).toFixed(6)}
                        </span>
                      ))}
                      <span className="text-slate-400 text-2xl font-light">]</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* ── Algorithm Info ── */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-fade-in-up">
                {[
                  { label: 'Method', value: 'Power Iteration', icon: '⚙️' },
                  { label: 'Eigenvalue approx.', value: 'Rayleigh Quotient', icon: '∑' },
                  { label: 'Normalization', value: '∞-norm → L2 final', icon: '📐' },
                ].map(card => (
                  <div key={card.label} className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                    <div className="text-xl mb-1">{card.icon}</div>
                    <p className="text-xs text-slate-400 font-medium">{card.label}</p>
                    <p className="text-sm font-semibold text-slate-700 mono">{card.value}</p>
                  </div>
                ))}
              </div>

              {/* ── Iteration Table ── */}
              {showIterTable && (
                <div className="section-card">
                  <IterationTable
                    iterations={result.iterations}
                    totalIterations={result.total_iterations}
                    converged={result.converged}
                  />
                </div>
              )}

              {/* ── Convergence Chart ── */}
              <div className="section-card">
                <ConvergenceChart iterations={result.iterations} />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <p className="text-center text-white/50 text-xs mt-6 pb-4">
          Eigenvalue Computation · Power Method · Built with React + FastAPI
        </p>
      </div>
    </div>
  )
}
