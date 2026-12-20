import React from 'react'
import { ShoppingCart, ClipboardList, Users, TrendingUp, ArrowUp } from 'lucide-react'
import { formatNumber, formatPKR } from '../utils/formatters'

function MiniSparkline({ id, points = [], stroke = '#2c8a3b' }) {
  const width = 120
  const height = 42
  const max = Math.max(...points, 1)
  const min = Math.min(...points, 0)
  const range = Math.max(max - min, 1)

  const coords = points.map((val, idx) => {
    const x = (idx / Math.max(points.length - 1, 1)) * width
    const y = height - 4 - ((val - min) / range) * (height - 10)
    return { x, y }
  })

  // Build smooth quadratic bezier path
  let linePath = ''
  if (coords.length > 0) {
    linePath = `M ${coords[0].x},${coords[0].y}`
    for (let i = 1; i < coords.length; i++) {
      const prev = coords[i - 1]
      const curr = coords[i]
      const cx = (prev.x + curr.x) / 2
      linePath += ` C ${cx},${prev.y} ${cx},${curr.y} ${curr.x},${curr.y}`
    }
  }

  const areaPath = `${linePath} L ${width},${height} L 0,${height} Z`

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="pointer-events-none h-11 w-[46%] overflow-visible"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`spark-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity="0.28" />
          <stop offset="100%" stopColor={stroke} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#spark-${id})`} />
      <path
        d={linePath}
        fill="none"
        stroke={stroke}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.72"
      />
    </svg>
  )
}

export default function KpiCards({ kpis }) {
  const cards = [
    {
      id: 'sales',
      title: kpis.totalSales.label,
      displayValue: formatPKR(kpis.totalSales.value),
      change: kpis.totalSales.change,
      sparkline: kpis.totalSales.sparkline,
      icon: ShoppingCart,
      iconBg: 'bg-[#1b7f30]',
      sparkColor: '#268337',
    },
    {
      id: 'orders',
      title: kpis.totalOrders.label,
      displayValue: formatNumber(kpis.totalOrders.value),
      change: kpis.totalOrders.change,
      sparkline: kpis.totalOrders.sparkline,
      icon: ClipboardList,
      iconBg: 'bg-[#16742b]',
      sparkColor: '#248136',
    },
    {
      id: 'customers',
      title: kpis.totalCustomers.label,
      displayValue: formatNumber(kpis.totalCustomers.value),
      change: kpis.totalCustomers.change,
      sparkline: kpis.totalCustomers.sparkline,
      icon: Users,
      iconBg: 'bg-[#0f5822]',
      sparkColor: '#1f7c33',
    },
    {
      id: 'profit',
      title: kpis.totalProfit.label,
      displayValue: formatPKR(kpis.totalProfit.value),
      change: kpis.totalProfit.change,
      sparkline: kpis.totalProfit.sparkline,
      icon: TrendingUp,
      iconBg: 'bg-[#0d4d1e]',
      sparkColor: '#207a32',
    },
  ]

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon
        return (
          <div
            key={card.id}
            className="kpi-card relative flex min-h-[108px] items-start overflow-hidden px-4 pt-4 pb-3"
          >
            {/* Circular Icon */}
            <div
              className={`mr-3.5 mt-1 flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-full text-white shadow-[0_8px_16px_-8px_rgba(13,77,30,0.6)] ${card.iconBg}`}
            >
              <Icon className="h-[22px] w-[22px]" strokeWidth={2.2} />
            </div>

            {/* Content */}
            <div className="relative z-10 min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium text-[#1f2937]">{card.title}</p>
              <p className="mt-0.5 truncate text-[22px] leading-tight font-extrabold tracking-tight text-[#111827] 2xl:text-[24px]">
                {card.displayValue}
              </p>
              <div className="mt-1.5 inline-flex items-center gap-0.5 text-[12px] font-semibold text-[#16742b]">
                <ArrowUp className="h-3.5 w-3.5" strokeWidth={2.5} />
                <span>{card.change}</span>
              </div>
            </div>

            {/* Bottom-right mini sparkline */}
            <div className="pointer-events-none absolute right-0 bottom-0 left-20 flex justify-end">
              <MiniSparkline id={card.id} points={card.sparkline} stroke={card.sparkColor} />
            </div>
          </div>
        )
      })}
    </section>
  )
}
