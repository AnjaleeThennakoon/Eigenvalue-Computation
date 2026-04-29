import React, { useEffect, useRef } from 'react'
import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'
import { Line } from 'react-chartjs-2'

ChartJS.register(LineElement, PointElement, LinearScale, CategoryScale, Tooltip, Legend, Filler)

export default function ConvergenceChart({ iterations }) {
  if (!iterations || iterations.length < 2) return null

  const labels = iterations.map(s => s.iteration)
  const eigenvalues = iterations.map(s => Number(s.eigenvalue))
  const errors = iterations
    .filter(s => s.error < 999999)
    .map(s => ({ x: s.iteration, y: Number(s.error) }))

  const data = {
    labels,
    datasets: [
      {
        label: 'Eigenvalue λ',
        data: eigenvalues,
        borderColor: '#5c7cfa',
        backgroundColor: 'rgba(92, 124, 250, 0.08)',
        borderWidth: 2.5,
        pointRadius: eigenvalues.length > 30 ? 0 : 4,
        pointHoverRadius: 6,
        fill: true,
        tension: 0.3,
        yAxisID: 'y',
      },
      {
        label: 'Error |Δλ|',
        data: errors.map(e => e.y),
        borderColor: '#f59e0b',
        backgroundColor: 'rgba(245, 158, 11, 0.08)',
        borderWidth: 2,
        borderDash: [4, 3],
        pointRadius: eigenvalues.length > 30 ? 0 : 3,
        fill: false,
        tension: 0.3,
        yAxisID: 'y1',
      },
    ],
  }

  const options = {
    responsive: true,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top',
        labels: {
          font: { family: 'Inter', size: 12 },
          usePointStyle: true,
          padding: 16,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.85)',
        titleFont: { family: 'Inter', weight: 'bold' },
        bodyFont: { family: 'JetBrains Mono', size: 12 },
        padding: 12,
        cornerRadius: 8,
        callbacks: {
          label: ctx => {
            if (ctx.datasetIndex === 0) return ` λ = ${ctx.parsed.y.toFixed(8)}`
            return ` |Δλ| = ${ctx.parsed.y.toExponential(3)}`
          },
        },
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: 'Iteration',
          font: { family: 'Inter', size: 12, weight: '600' },
          color: '#64748b',
        },
        grid: { color: '#f1f5f9' },
        ticks: { font: { family: 'JetBrains Mono', size: 11 }, color: '#94a3b8' },
      },
      y: {
        title: {
          display: true,
          text: 'Eigenvalue λ',
          font: { family: 'Inter', size: 12, weight: '600' },
          color: '#5c7cfa',
        },
        grid: { color: '#f1f5f9' },
        ticks: { font: { family: 'JetBrains Mono', size: 11 }, color: '#5c7cfa' },
      },
      y1: {
        position: 'right',
        title: {
          display: true,
          text: 'Error |Δλ|',
          font: { family: 'Inter', size: 12, weight: '600' },
          color: '#f59e0b',
        },
        grid: { drawOnChartArea: false },
        ticks: { font: { family: 'JetBrains Mono', size: 11 }, color: '#f59e0b' },
      },
    },
  }

  return (
    <div className="animate-fade-in-up">
      <h3 className="text-sm font-semibold text-slate-600 uppercase tracking-wide mb-3 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-indigo-500 inline-block"></span>
        Convergence Graph
      </h3>
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <Line data={data} options={options} id="convergence-chart" />
      </div>
    </div>
  )
}
