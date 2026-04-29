import React from 'react'

export default function VectorInput({ size, vector, onChange }) {
  const handleChange = (i, value) => {
    const updated = [...vector]
    updated[i] = value
    onChange(updated)
  }

  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-600 uppercase tracking-wide mb-3">
        Initial Vector x₀
      </h3>
      <div className="flex items-center gap-2">
        {/* Left bracket */}
        <div className="flex flex-col justify-between self-stretch">
          <span className="text-3xl text-slate-400 leading-none">⎡</span>
          {Array.from({ length: size - 2 }).map((_, i) => (
            <span key={i} className="text-3xl text-slate-400 leading-none">⎢</span>
          ))}
          <span className="text-3xl text-slate-400 leading-none">⎣</span>
        </div>

        <div className="flex flex-col gap-2 flex-1">
          {vector.map((val, i) => (
            <input
              key={i}
              id={`vector-${i}`}
              type="number"
              className="matrix-cell"
              value={val}
              onChange={e => handleChange(i, e.target.value)}
              placeholder="1"
              step="any"
            />
          ))}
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
