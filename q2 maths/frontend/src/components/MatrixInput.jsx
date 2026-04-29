import React from 'react'

export default function MatrixInput({ size, matrix, onChange, onRandomize }) {
  const handleChange = (row, col, value) => {
    const updated = matrix.map(r => [...r])
    updated[row][col] = value
    onChange(updated)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-slate-600 uppercase tracking-wide">
          Matrix A ({size}×{size})
        </h3>
        <button
          type="button"
          className="btn-outline"
          onClick={onRandomize}
          id="btn-random-matrix"
        >
          🎲 Random Matrix
        </button>
      </div>

      {/* Matrix bracket wrapper */}
      <div className="flex items-center gap-2">
        {/* Left bracket */}
        <div className="flex flex-col justify-between self-stretch">
          <span className="text-3xl text-slate-400 leading-none">⎡</span>
          {Array.from({ length: size - 2 }).map((_, i) => (
            <span key={i} className="text-3xl text-slate-400 leading-none">⎢</span>
          ))}
          <span className="text-3xl text-slate-400 leading-none">⎣</span>
        </div>

        {/* Grid */}
        <div
          className="flex-1 grid gap-2"
          style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}
        >
          {matrix.map((row, r) =>
            row.map((val, c) => (
              <input
                key={`${r}-${c}`}
                id={`matrix-${r}-${c}`}
                type="number"
                className="matrix-cell"
                value={val}
                onChange={e => handleChange(r, c, e.target.value)}
                placeholder="0"
                step="any"
              />
            ))
          )}
        </div>

        {/* Right bracket */}
        <div className="flex flex-col justify-between self-stretch">
          <span className="text-3xl text-slate-400 leading-none">⎤</span>
          {Array.from({ length: size - 2 }).map((_, i) => (
            <span key={i} className="text-3xl text-slate-400 leading-none">⎥</span>
          ))}
          <span className="text-3xl text-slate-400 leading-none">⎦</span>
        </div>
      </div>
    </div>
  )
}
