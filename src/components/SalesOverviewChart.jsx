import React, { useState } from 'react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceDot,
} from 'recharts'
import { ChevronDown } from 'lucide-react'
import { DATE_FILTERS } from '../data/mockDashboardData'
import { formatPKR } from '../utils/formatters'

function SignalBarsIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <rect x="2" y="11" width="3.5" height="7" rx="1.4" fill="#167c2c" />
      <rect x="7.8" y="7" width="3.5" height="11" rx="1.4" fill="#167c2c" />
      <rect x="13.6" y="3" width="3.5" height="15" rx="1.4" fill="#126323" />
    </svg>
  )
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null
  return (
    <div className="rounded-xl border border-[#e6ede8] bg-white px-4 py-2 text-center shadow-[0_10px_24px_-8px_rgba(10,66,26,0.2)]">
      <p className="text-[14px] font-bold text-[#111827]">{formatPKR(payload[0].value)}</p>
      <p className="text-[11px] font-medium text-[#6b7280]">{label}</p>
    </div>
  )
}

function formatYAxisTick(value) {
  if (value === 0) return '0k'
  return `${Math.round(value / 1000)}k`
}

export default function SalesOverviewChart({
  data,
  selectedRange,
  onSelectRange,
  onOpenCustomRange,
  yDomain,
  yTicks,
  defaultHighlight,
}) {
  const [hoveredLabel, setHoveredLabel] = useState(null)

  const highlightedPoint =
    data.find((pt) => pt.label === (hoveredLabel ?? defaultHighlight)) ?? data[data.length - 1]

  return (
    <div className="dashboard-card flex h-full flex-col p-5">
      {/* Header row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <SignalBarsIcon />
          <h2 className="text-[16.5px] font-bold tracking-tight text-[#111827]">Sales Overview</h2>
        </div>

        {/* Date Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {DATE_FILTERS.map((filter) => {
            const isActive = selectedRange === filter.id
            return (
              <button
                key={filter.id}
                type="button"
                onClick={() => {
                  if (filter.id === 'custom') {
                    onOpenCustomRange?.()
                  } else {
                    onSelectRange(filter.id)
                  }
                }}
                className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition ${
                  isActive
                    ? 'bg-[#d8f1dc] text-[#0f5a23]'
                    : 'bg-[#f4f7f5] text-[#374151] hover:bg-[#e8f0ea]'
                }`}
              >
                <span>{filter.label}</span>
                {filter.hasDropdown && <ChevronDown className="h-3.5 w-3.5 opacity-80" />}
              </button>
            )
          })}
        </div>
      </div>

      {/* Chart Container */}
      <div className="relative mt-5 h-[250px] w-full flex-1 sm:h-[268px]">
        {/* Persistent highlight badge matching the reference screenshot when not actively hovering */}
        {!hoveredLabel && highlightedPoint && (
          <div className="pointer-events-none absolute top-2 right-[16%] z-10 hidden rounded-xl border border-[#e6ede8] bg-white px-4 py-2 text-center shadow-[0_10px_24px_-8px_rgba(10,66,26,0.18)] sm:block">
            <p className="text-[14px] font-bold text-[#111827]">
              {formatPKR(highlightedPoint.value)}
            </p>
            <p className="text-[11px] font-medium text-[#6b7280]">{highlightedPoint.label}</p>
          </div>
        )}

        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 18, right: 16, left: -12, bottom: 2 }}
            onMouseMove={(state) => {
              if (state?.activeLabel) {
                setHoveredLabel(state.activeLabel)
              }
            }}
            onMouseLeave={() => setHoveredLabel(null)}
          >
            <defs>
              <linearGradient id="salesOverviewFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1e8a36" stopOpacity={0.3} />
                <stop offset="65%" stopColor="#3fa655" stopOpacity={0.12} />
                <stop offset="100%" stopColor="#ffffff" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid
              vertical={false}
              stroke="#edf2ee"
              strokeDasharray="0"
            />
            <XAxis
              dataKey="label"
              axisLine={{ stroke: '#e6ede8' }}
              tickLine={false}
              tick={{ fill: '#374151', fontSize: 12, fontWeight: 500 }}
              dy={8}
            />
            <YAxis
              domain={yDomain}
              ticks={yTicks}
              axisLine={false}
              tickLine={false}
              tickFormatter={formatYAxisTick}
              tick={{ fill: '#374151', fontSize: 12, fontWeight: 500 }}
            />
            <Tooltip
              content={<CustomTooltip />}
              cursor={{ stroke: '#1b7a2f', strokeWidth: 1, strokeDasharray: '4 4', opacity: 0.45 }}
            />
            <Area
              type="monotone"
              dataKey="value"
              stroke="#147528"
              strokeWidth={2.6}
              fill="url(#salesOverviewFill)"
              dot={{
                r: 5,
                fill: '#147528',
                stroke: '#ffffff',
                strokeWidth: 2,
              }}
              activeDot={{
                r: 7,
                fill: '#147528',
                stroke: '#d8f1dc',
                strokeWidth: 4,
              }}
            />
            {!hoveredLabel && highlightedPoint && (
              <ReferenceDot
                x={highlightedPoint.label}
                y={highlightedPoint.value}
                r={7}
                fill="#147528"
                stroke="#d8f1dc"
                strokeWidth={4}
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
