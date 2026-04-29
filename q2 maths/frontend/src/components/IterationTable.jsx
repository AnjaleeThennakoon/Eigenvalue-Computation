import React, { useState } from 'react'

export default function IterationTable({ iterations, totalIterations, converged }) {
  const [showAll, setShowAll] = useState(false)
  const displayRows = showAll ? iterations : iterations.slice(0, 10)

  if (!iterations || iterations.length === 0) return null

  return (
    <div className="animate-fade-in-up">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-slate-600 uppercase tracking-wide flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-blue-500 inline-block"></span>
          Iteration Log
          <span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded-full font-mono">
            {totalIterations} steps
          </span>
          {converged && (
            <span className="bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full">
              ✓ Converged
            </span>
          )}
        </h3>
        {iterations.length > 10 && (
          <button
            onClick={() => setShowAll(!showAll)}
            className="text-xs text-blue-600 hover:text-blue-800 font-medium"
          >
            {showAll ? 'Show less' : `Show all ${iterations.length}`}
          </button>
        )}
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="iter-table">
          <thead>
            <tr>
              <th>Iter #</th>
              <th>Eigenvector (normalized)</th>
              <th>λ (Eigenvalue)</th>
              <th>Error |Δλ|</th>
            </tr>
          </thead>
          <tbody>
            {displayRows.map((step, idx) => {
              const isLast = idx === iterations.length - 1 && converged
              return (
                <tr key={step.iteration} className={isLast ? 'converged-row' : ''}>
                  <td className="font-semibold text-slate-500">{step.iteration}</td>
                  <td>
                    <div className="flex flex-wrap gap-1">
                      {step.vector.map((v, i) => (
                        <span
                          key={i}
                          className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded text-xs mono"
                        >
                          {Number(v).toFixed(6)}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="font-bold text-slate-800 mono">
                    {Number(step.eigenvalue).toFixed(8)}
                  </td>
                  <td>
                    <span
                      className={`mono text-xs ${
                        step.error < 0.001 ? 'text-green-600' : 'text-amber-600'
                      }`}
                    >
                      {step.error >= 999999
                        ? '—'
                        : Number(step.error).toExponential(3)}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {!showAll && iterations.length > 10 && (
        <p className="text-xs text-slate-400 mt-2 text-center">
          Showing first 10 of {iterations.length} iterations
        </p>
      )}
    </div>
  )
}
